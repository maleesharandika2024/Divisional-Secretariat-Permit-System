import { updateStaff, deleteStaff } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

export async function PUT(request, { params }) {
  try {
    const id = params.id;
    const body = await request.json();
    const updates = { ...body };
    if (updates.password) updates.password = hashPassword(updates.password);
    const updated = await updateStaff(id, updates);
    if (!updated) return Response.json({ error: 'Staff not found' }, { status: 404 });
    const { password, ...safe } = updated;
    return Response.json({ staff: safe }, { status: 200 });
  } catch (err) {
    return Response.json({ error: 'Failed to update staff', details: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const id = params.id;
    const removed = await deleteStaff(id);
    if (!removed) return Response.json({ error: 'Staff not found' }, { status: 404 });
    return Response.json({ message: 'Deleted' }, { status: 200 });
  } catch (err) {
    return Response.json({ error: 'Failed to delete staff', details: err.message }, { status: 500 });
  }
}
