import { getStaff, createStaff, findStaffByEmail } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

const removePassword = (staffMember) => {
  const safe = { ...staffMember };
  delete safe.password;
  return safe;
};

export async function GET() {
  try {
    const staff = await getStaff();
    const safe = (staff || []).map(removePassword);
    return Response.json({ staff: safe }, { status: 200 });
  } catch (err) {
    return Response.json({ error: 'Failed to fetch staff', details: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, name, nic, phone, role, department, designation, password } = body;
    if (!email || !name || !password) {
      return Response.json({ error: 'email, name and password are required' }, { status: 400 });
    }
    if (String(role || '').toLowerCase() === 'admin') {
      return Response.json({ error: 'Use /api/admins to create administrator accounts' }, { status: 400 });
    }

    const existing = await findStaffByEmail(email);
    if (existing) {
      return Response.json({ error: 'An account with this email already exists' }, { status: 409 });
    }

    const hashed = hashPassword(password);
    const created = await createStaff({ email, name, nic, phone, role, department, designation, password: hashed });
    const safe = removePassword(created);
    return Response.json({ staff: safe }, { status: 201 });
  } catch (err) {
    return Response.json({ error: 'Failed to create staff', details: err.message }, { status: 500 });
  }
}
