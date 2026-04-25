import { findUserByEmail, updateUser } from '@/lib/db';

export async function POST(request) {
  try {
    const { email } = await request.json();
    if (!email) return Response.json({ error: 'Email required' }, { status: 400 });

    const user = findUserByEmail(email);
    if (!user) return Response.json({ error: 'User not found' }, { status: 404 });

    const updated = updateUser(user.id, { role: 'STAFF' });
    const { password, ...rest } = updated;
    return Response.json({ success: true, user: rest }, { status: 200 });
  } catch (err) {
    console.error('Promote user error', err);
    return Response.json({ error: 'Failed' }, { status: 500 });
  }
}
