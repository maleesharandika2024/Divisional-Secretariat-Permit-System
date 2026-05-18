import { createAdmin, findAdminByEmail, getAdmins } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

const removePassword = (admin) => {
  const safe = { ...admin };
  delete safe.password;
  return safe;
};

export async function GET() {
  try {
    const admins = await getAdmins();
    return Response.json({ admins: (admins || []).map(removePassword) }, { status: 200 });
  } catch (err) {
    return Response.json({ error: 'Failed to fetch admins', details: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, name, nic, phone, department, designation, password } = body;
    if (!email || !name || !password) {
      return Response.json({ error: 'email, name and password are required' }, { status: 400 });
    }

    const existing = await findAdminByEmail(email);
    if (existing) {
      return Response.json({ error: 'An admin account with this email already exists' }, { status: 409 });
    }

    const admin = await createAdmin({
      email,
      name,
      nic,
      phone,
      department,
      designation,
      password: hashPassword(password),
      status: 'active',
    });

    return Response.json({ admin: removePassword(admin) }, { status: 201 });
  } catch (err) {
    return Response.json({ error: 'Failed to create admin', details: err.message }, { status: 500 });
  }
}
