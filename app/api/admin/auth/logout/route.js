import { destroyAdminSession } from '@/lib/auth';

export async function POST(request) {
  try {
    const cookie = request.headers.get('cookie') || '';
    const match = cookie.match(/(?:^|; )admin_token=([^;]+)/);
    const token = match ? decodeURIComponent(match[1]) : null;
    if (token) await destroyAdminSession(token);

    const res = Response.json({ message: 'Logged out' }, { status: 200 });
    res.headers.set('Set-Cookie', 'admin_token=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');
    return res;
  } catch (error) {
    return Response.json({ error: 'Logout failed', details: error.message }, { status: 500 });
  }
}
