import { createUser, findUserByEmail } from '@/lib/db';
import { randomBytes } from 'crypto';
import { NextResponse } from 'next/server';

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';

const toSafeUser = (user) => {
  const safeUser = { ...user };
  delete safeUser.password;
  return safeUser;
};

const scriptResponse = (html, status = 200) => {
  return new Response(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
};

const errorPage = (message) => scriptResponse(`
  <!doctype html>
  <html>
    <head><title>Google Sign In</title></head>
    <body>
      <script>
        alert(${JSON.stringify(message)});
        window.location.href = '/user-login';
      </script>
    </body>
  </html>
`, 400);

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const savedState = request.cookies.get('google_oauth_state')?.value;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret || clientSecret === 'your_google_client_secret_here') {
    return errorPage('Google sign in is not configured.');
  }

  if (!code || !state || !savedState || state !== savedState) {
    return errorPage('Google sign in could not be verified. Please try again.');
  }

  try {
    const origin = url.origin;
    const redirectUri = `${origin}/api/auth/google/callback`;
    const tokenResponse = await fetch(GOOGLE_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenResponse.ok) {
      const tokenError = await tokenResponse.text();
      console.error('Google token exchange failed', tokenError);
      throw new Error('Failed to exchange Google authorization code');
    }

    const tokenData = await tokenResponse.json();
    const userInfoResponse = await fetch(GOOGLE_USERINFO_URL, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userInfoResponse.ok) {
      throw new Error('Failed to load Google profile');
    }

    const profile = await userInfoResponse.json();

    if (!profile.email) {
      return errorPage('Your Google account did not provide an email address.');
    }

    let user = await findUserByEmail(profile.email);

    if (!user) {
      user = await createUser({
        fullName: profile.name || profile.email,
        name: profile.name || profile.email,
        email: profile.email,
        password: `google-oauth-${randomBytes(24).toString('hex')}`,
        verified: Boolean(profile.email_verified),
        status: 'ACTIVE',
        role: 'citizen',
      });
    }

    if (user.status && String(user.status).toUpperCase() !== 'ACTIVE') {
      return errorPage('Account is inactive.');
    }

    const response = scriptResponse(`
      <!doctype html>
      <html>
        <head><title>Google Sign In</title></head>
        <body>
          <script>
            localStorage.setItem('user', ${JSON.stringify(JSON.stringify(toSafeUser(user)))});
            window.location.href = '/User/select-permit';
          </script>
        </body>
      </html>
    `);

    response.headers.append(
      'Set-Cookie',
      `google_oauth_state=; Path=/; Max-Age=0; SameSite=Lax${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`
    );

    return response;
  } catch (error) {
    console.error('Google OAuth callback error', error);
    const response = errorPage('Google sign in failed. Please try again.');
    const nextResponse = new NextResponse(response.body, {
      status: response.status,
      headers: response.headers,
    });
    nextResponse.cookies.delete('google_oauth_state');
    return nextResponse;
  }
}
