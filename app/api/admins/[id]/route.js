import { deleteAdmin, updateAdmin } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

const getRouteId = async (params) => {
  const resolvedParams = typeof params?.then === 'function' ? await params : params;
  return resolvedParams?.id;
};

const removePassword = (admin) => {
  const safe = { ...admin };
  delete safe.password;
  return safe;
};

export async function PUT(request, { params }) {
  try {
    const id = await getRouteId(params);
    const updates = { ...(await request.json()) };
    delete updates.role;
    if (updates.password) updates.password = hashPassword(updates.password);

    const admin = await updateAdmin(id, updates);
    if (!admin) return Response.json({ error: 'Admin not found' }, { status: 404 });
    return Response.json({ admin: removePassword(admin) }, { status: 200 });
  } catch (err) {
    return Response.json({ error: 'Failed to update admin', details: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const id = await getRouteId(params);
    const removed = await deleteAdmin(id);
    if (!removed) return Response.json({ error: 'Admin not found' }, { status: 404 });
    return Response.json({ message: 'Deleted' }, { status: 200 });
  } catch (err) {
    return Response.json({ error: 'Failed to delete admin', details: err.message }, { status: 500 });
  }
}
