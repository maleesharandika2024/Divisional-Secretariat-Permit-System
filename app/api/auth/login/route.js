import { findUserByEmail } from '@/lib/db';
import { verifyPassword } from '@/lib/auth';

const isRegisteredUser = (user) => {
  const role = String(user?.role || '').trim().toLowerCase();
  const hasRegistrationName = Boolean(user?.fullName || user?.full_name || user?.name);
  const hasRegistrationNic = Boolean(user?.nic || user?.nicNumber || user?.nic_number);

  return Boolean(user?.email && user?.password && hasRegistrationName && hasRegistrationNic) &&
    role !== 'admin' &&
    role !== 'staff';
};

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return Response.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(email);

    if (!user) {
      return Response.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    if (!isRegisteredUser(user)) {
      return Response.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    if (!verifyPassword(password, user.password)) {
      return Response.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    if (user.status && String(user.status).toUpperCase() !== 'ACTIVE') {
      return Response.json(
        { error: 'Account is inactive' },
        { status: 403 }
      );
    }

    // Remove password from response
    const userWithoutPassword = { ...user };
    delete userWithoutPassword.password;

    // In a real app, you'd create a session/token here
    return Response.json(
      {
        message: 'Login successful',
        user: userWithoutPassword,
      },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { error: 'Login failed', details: error.message },
      { status: 500 }
    );
  }
}
