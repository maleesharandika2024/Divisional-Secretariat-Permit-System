import { createUser, findUserByEmail, findUserByNic } from '@/lib/db';
import { hashPassword, validateEmail, validateNIC, validatePhone } from '@/lib/auth';

export async function POST(request) {
  try {
    const body = await request.json();
    const { fullName, nic, email, phone, password, confirmPassword } = body;
    const normalizedEmail = String(email || '').trim().toLowerCase();
    const normalizedNic = String(nic || '').trim();
    const normalizedPhone = String(phone || '').trim();

    // Validation
    if (!fullName || !normalizedNic || !normalizedEmail || !normalizedPhone || !password) {
      return Response.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    if (!validateEmail(normalizedEmail)) {
      return Response.json(
        { error: 'Invalid email format' },
        { status: 400 }
      );
    }

    if (!validateNIC(normalizedNic)) {
      return Response.json(
        { error: 'Invalid NIC format. Use 12 digits or 9 digits followed by V/X.' },
        { status: 400 }
      );
    }

    if (!validatePhone(normalizedPhone)) {
      return Response.json(
        { error: 'Invalid phone number. Use a Sri Lankan number such as 0771234567 or +94771234567.' },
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
    const existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser) {
      return Response.json(
        { error: 'Email already registered' },
        { status: 400 }
      );
    }

    const existingNic = await findUserByNic(normalizedNic);
    if (existingNic) {
      return Response.json(
        { error: 'NIC already registered' },
        { status: 400 }
      );
    }

    // Create user
    const user = await createUser({
      fullName: String(fullName).trim(),
      nic: normalizedNic,
      email: normalizedEmail,
      phone: normalizedPhone,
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
