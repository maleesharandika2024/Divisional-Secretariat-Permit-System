import { getPermits, createPermit, updatePermit, deletePermit } from '@/lib/db';

export async function GET(request) {
  try {
    const permits = await getPermits();
    return Response.json({ permits }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch permits', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, description } = body;

    if (!name || !description) {
      return Response.json(
        { error: 'name and description are required' },
        { status: 400 }
      );
    }

    const permit = await createPermit({ name, description });
    return Response.json(
      { message: 'Permit created successfully', permit },
      { status: 201 }
    );
  } catch (error) {
    return Response.json(
      { error: 'Failed to create permit', details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const { id, name, description } = body;

    if (!id) {
      return Response.json(
        { error: 'id is required' },
        { status: 400 }
      );
    }

    const updates = {};
    if (name) updates.name = name;
    if (description) updates.description = description;

    const permit = await updatePermit(id, updates);
    if (!permit) {
      return Response.json(
        { error: 'Permit not found' },
        { status: 404 }
      );
    }

    return Response.json(
      { message: 'Permit updated successfully', permit },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { error: 'Failed to update permit', details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return Response.json(
        { error: 'id is required' },
        { status: 400 }
      );
    }

    const success = await deletePermit(parseInt(id));
    if (!success) {
      return Response.json(
        { error: 'Permit not found' },
        { status: 404 }
      );
    }

    return Response.json(
      { message: 'Permit deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { error: 'Failed to delete permit', details: error.message },
      { status: 500 }
    );
  }
}
