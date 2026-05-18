import { getUsers, findUserById, updateUser, updateUserStatus, deleteUser } from '@/lib/db';

const getUserRole = (user) => String(user?.role || '').trim().toLowerCase();

const isRegisteredUser = (user) => {
  const role = getUserRole(user);
  const hasRegistrationName = Boolean(user?.fullName || user?.full_name || user?.name);
  const hasRegistrationNic = Boolean(user?.nic || user?.nicNumber || user?.nic_number);

  return Boolean(user?.email && user?.password && hasRegistrationName && hasRegistrationNic) &&
    role !== 'admin' &&
    role !== 'staff';
};

const sanitizeUser = (user) => {
  const safeUser = { ...user };
  delete safeUser.password;
  return safeUser;
};

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      try {
        const user = await findUserById(id);
        if (!user || !isRegisteredUser(user)) {
          return Response.json({ error: 'User not found' }, { status: 404 });
        }
        return Response.json({ user: sanitizeUser(user) }, { status: 200 });
      } catch (err) {
        return Response.json(
          { error: 'Failed to fetch user details', details: err.message },
          { status: 500 }
        );
      }
    }

    const users = await getUsers();
    return Response.json({ users: users.filter(isRegisteredUser).map(sanitizeUser) }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch users', details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { id, status } = body;

    if (!id) {
      return Response.json(
        { error: 'id is required' },
        { status: 400 }
      );
    }

    const existingUser = await findUserById(id);
    if (!existingUser || !isRegisteredUser(existingUser)) {
      return Response.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const updates = {};
    if (status !== undefined) updates.status = status;
    if (body.fullName !== undefined) updates.fullName = body.fullName;
    if (body.full_name !== undefined) updates.full_name = body.full_name;
    if (body.phone !== undefined) updates.phone = body.phone;
    if (body.address !== undefined) updates.address = body.address;
    if (body.dob !== undefined) updates.dob = body.dob;
    if (body.dateOfBirth !== undefined) updates.dateOfBirth = body.dateOfBirth;
    if (body.avatar !== undefined) updates.avatar = body.avatar;

    if (Object.keys(updates).length === 0) {
      return Response.json(
        { error: 'No supported fields were provided' },
        { status: 400 }
      );
    }

    const updatedUser = Object.keys(updates).length === 1 && status !== undefined
      ? await updateUserStatus(id, status)
      : await updateUser(id, updates);
    if (!updatedUser) {
      return Response.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return Response.json(
      { message: 'User status updated successfully', user: sanitizeUser(updatedUser) },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { error: 'Failed to update user status', details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();
    const { id } = body;
    if (!id) {
      return Response.json({ error: 'id is required' }, { status: 400 });
    }
    const existingUser = await findUserById(id);
    if (!existingUser || !isRegisteredUser(existingUser)) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }

    const removed = await deleteUser(id);
    if (!removed) {
      return Response.json({ error: 'User not found' }, { status: 404 });
    }
    return Response.json({ message: 'User deleted', user: sanitizeUser(removed) }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to delete user', details: error.message }, { status: 500 });
  }
}

export async function POST() {
  return Response.json(
    { error: 'Users must be created through the registration page' },
    { status: 405 }
  );
}
