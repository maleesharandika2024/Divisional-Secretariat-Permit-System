import { updateStaff, deleteStaff } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

const getRouteId = async (params) => {
  const resolvedParams = typeof params?.then === 'function' ? await params : params;
  return resolvedParams?.id;
};

export async function PUT(request, { params }) {
  try {
    const id = await getRouteId(params);
    const body = await request.json();
    const updates = { ...body };
    if (updates.password) updates.password = hashPassword(updates.password);
    const updated = await updateStaff(id, updates);
    if (!updated) return Response.json({ error: 'Staff not found' }, { status: 404 });
    const safe = { ...updated };
    delete safe.password;
    return Response.json({ staff: safe }, { status: 200 });
  } catch (err) {
    return Response.json({ error: 'Failed to update staff', details: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const id = await getRouteId(params);
    const removed = await deleteStaff(id);
    if (!removed) return Response.json({ error: 'Staff not found' }, { status: 404 });
    return Response.json({ message: 'Deleted' }, { status: 200 });
  } catch (err) {
    return Response.json({ error: 'Failed to delete staff', details: err.message }, { status: 500 });
  }
}
