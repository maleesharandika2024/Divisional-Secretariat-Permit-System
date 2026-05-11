import { destroyStaffSession } from '@/lib/auth';

export async function POST(request) {
  try {
    const cookie = request.headers.get('cookie') || '';
    const match = cookie.match(/(?:^|; )staff_token=([^;]+)/);
    const token = match ? decodeURIComponent(match[1]) : null;
    if (token) await destroyStaffSession(token);

    const res = Response.json({ message: 'Logged out' }, { status: 200 });
    res.headers.set('Set-Cookie', 'staff_token=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
    return res;
  } catch (error) {
    return Response.json({ error: 'Logout failed', details: error.message }, { status: 500 });
  }
}
