import { getApplicationsByUserId, createApplication, getApplications, updateApplication } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (userId) {
      const applications = await getApplicationsByUserId(userId);
      return Response.json({ data: applications }, { status: 200 });
    } else {
      // Admin: get all applications
      const applications = await getApplications();
      return Response.json({ data: applications }, { status: 200 });
    }
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch applications', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, permitType, location, description, documents } = body;

    if (!userId || !permitType || !location) {
      return Response.json(
        { error: 'userId, permitType, and location are required' },
        { status: 400 }
      );
    }

    const application = await createApplication({
      userId,
      permitType,
      location,
      description: description || '',
      documents: documents || [],
    });

    return Response.json(
      { message: 'Application created successfully', application },
      { status: 201 }
    );
  } catch (error) {
    return Response.json(
      { error: 'Failed to create application', details: error.message },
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

    const application = await updateApplication(id, { status });
    if (!application) {
      return Response.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    return Response.json(
      { message: 'Application status updated successfully', application },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { error: 'Failed to update application status', details: error.message },
      { status: 500 }
    );
  }
}
