import { getPermits, createPermit, updatePermit, deletePermit } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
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
    const { name, description, category, required_documents, requiredDocuments, fee, is_active } = body;

    if (!name || !description) {
      return Response.json(
        { error: 'name and description are required' },
        { status: 400 }
      );
    }

    const permit = await createPermit({
      name,
      description,
      category,
      required_documents: required_documents || requiredDocuments || [],
      fee,
      is_active,
    });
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
    const { id, name, description, category, required_documents, requiredDocuments, fee, is_active } = body;

    if (!id) {
      return Response.json(
        { error: 'id is required' },
        { status: 400 }
      );
    }

    const updates = {};
    if (name) updates.name = name;
    if (description) updates.description = description;
    if (category !== undefined) updates.category = category;
    if (required_documents !== undefined) updates.required_documents = required_documents;
    if (requiredDocuments !== undefined) updates.required_documents = requiredDocuments;
    if (fee !== undefined) updates.fee = fee;
    if (is_active !== undefined) updates.is_active = is_active;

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

    const success = await deletePermit(id);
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
