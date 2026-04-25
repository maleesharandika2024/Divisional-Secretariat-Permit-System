import { getApplicationById, updateApplication } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return Response.json(
        { error: 'Application ID is required' },
        { status: 400 }
      );
    }

    const application = getApplicationById(id);
    if (!application) {
      return Response.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    return Response.json({ application }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch application', details: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();

    if (!id) {
      return Response.json(
        { error: 'Application ID is required' },
        { status: 400 }
      );
    }

    const application = updateApplication(id, body);
    if (!application) {
      return Response.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    return Response.json(
      { message: 'Application updated successfully', application },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { error: 'Failed to update application', details: error.message },
      { status: 500 }
    );
  }
}
