import { getUsers, updateUserStatus } from '@/lib/db';

export async function GET(request) {
  try {
    const users = await getUsers();
    return Response.json({ users }, { status: 200 });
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

    if (!id || !status) {
      return Response.json(
        { error: 'id and status are required' },
        { status: 400 }
      );
    }

    const updatedUser = await updateUserStatus(id, status);
    if (!updatedUser) {
      return Response.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return Response.json(
      { message: 'User status updated successfully', user: updatedUser },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { error: 'Failed to update user status', details: error.message },
      { status: 500 }
    );
  }
}