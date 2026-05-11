import { randomBytes } from 'crypto';
import { createUser, findUserByEmail } from '@/lib/db';
import { NextResponse } from 'next/server';

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKENINFO_URL = 'https://oauth2.googleapis.com/tokeninfo';

const toSafeUser = (user) => {
  const safeUser = { ...user };
  delete safeUser.password;
  return safeUser;
};

export async function GET(request) {
  const clientId = process.env.GOOGLE_CLIENT_ID;

  if (!clientId) {
    return Response.json(
      { error: 'GOOGLE_CLIENT_ID is not configured' },
      { status: 500 }
    );
  }

  const origin = new URL(request.url).origin;
  const state = randomBytes(24).toString('hex');
  const redirectUri = `${origin}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    prompt: 'select_account',
    state,
  });

  const response = NextResponse.redirect(`${GOOGLE_AUTH_URL}?${params.toString()}`);
  response.cookies.set('google_oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 10 * 60,
    path: '/',
  });

  return response;
}

export async function POST(request) {
  const clientId = process.env.GOOGLE_CLIENT_ID || process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  if (!clientId) {
    return Response.json(
      { error: 'GOOGLE_CLIENT_ID is not configured' },
      { status: 500 }
    );
  }

  try {
    const { token } = await request.json();

    if (!token) {
      return Response.json({ error: 'Google token is required' }, { status: 400 });
    }

    const profileResponse = await fetch(
      `${GOOGLE_TOKENINFO_URL}?id_token=${encodeURIComponent(token)}`
    );

    if (!profileResponse.ok) {
      return Response.json({ error: 'Invalid Google token' }, { status: 401 });
    }

    const profile = await profileResponse.json();

    if (profile.aud !== clientId) {
      return Response.json({ error: 'Google token audience mismatch' }, { status: 401 });
    }

    if (!profile.email) {
      return Response.json(
        { error: 'Your Google account did not provide an email address' },
        { status: 400 }
      );
    }

    let user = await findUserByEmail(profile.email);

    if (!user) {
      user = await createUser({
        fullName: profile.name || profile.email,
        name: profile.name || profile.email,
        email: profile.email,
        password: `google-oauth-${randomBytes(24).toString('hex')}`,
        verified: profile.email_verified === 'true' || profile.email_verified === true,
        status: 'ACTIVE',
        role: 'citizen',
      });
    }

    if (user.status && String(user.status).toUpperCase() !== 'ACTIVE') {
      return Response.json({ error: 'Account is inactive' }, { status: 403 });
    }

    return Response.json({ user: toSafeUser(user) });
  } catch (error) {
    console.error('Google login error', error);
    return Response.json({ error: 'Google login failed. Please try again.' }, { status: 500 });
  }
}
