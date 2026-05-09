import { createUser, findUserByEmail } from '@/lib/db';
import { hashPassword, validateEmail, validateNIC } from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const { fullName, nic, email, phone, password, confirmPassword } = body;

    // Validation
    if (!fullName || !nic || !email || !password) {
      return Response.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (!validateEmail(email)) {
      return Response.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    if (!validateNIC(nic)) {
      return Response.json(
        { error: 'Invalid NIC format' },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return Response.json(
        { error: 'Passwords do not match' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return Response.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return Response.json(
        { error: 'Email already registered' },
        { status: 400 }
      );
    }

    // Create user
    const user = await createUser({
      fullName,
      nic,
      email,
      phone,
      password: hashPassword(password),
      verified: false,
      role: 'citizen',
      status: 'ACTIVE',
    });

    // Remove password from response
    const userWithoutPassword = { ...user };
    delete userWithoutPassword.password;

    return Response.json(
      {
        message: 'Registration successful',
        user: userWithoutPassword,
      },
      { status: 201 }
    );
  } catch (error) {
    return Response.json(
      { error: 'Registration failed', details: error.message },
      { status: 500 }
    );
  }
}
