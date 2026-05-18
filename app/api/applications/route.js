import { getApplicationsByUserId, createApplication, getApplications, updateApplication, findUserById } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');

    if (userId) {
      const applications = await getApplicationsByUserId(userId);
      return Response.json({ data: applications }, { status: 200 });
    } else {
      // Admin / staff: get all applications and include applicant details
      const applications = await getApplications();
      const filteredApplications = status
        ? applications.filter((app) => String(app.status || '').toUpperCase() === status.toUpperCase())
        : applications;
      // enrich with applicant name and nic when available
      const enriched = await Promise.all(filteredApplications.map(async (app) => {
        try {
          const uid = app.userId || app.user_id;
          if (!uid) return app;
          const user = await findUserById(uid);
          return {
            ...app,
            applicantName: user ? (user.fullName || user.name || user.email) : null,
            applicantNic: user ? (user.nic || null) : null,
          };
        } catch {
          return app;
        }
      }));
      return Response.json({ data: enriched }, { status: 200 });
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
    const { userId, permitType, permitId, location, description, documents, fee } = body;

    if (!userId || !permitType || !location) {
      return Response.json(
        { error: 'userId, permitType, and location are required' },
        { status: 400 }
      );
    }

    const application = await createApplication({
      userId,
      permitType,
      permitId,
      location,
      description: description || '',
      documents: documents || [],
      fee: fee || 0,
    });

    return Response.json(
      { message: 'Application created successfully', data: application },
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
      { message: 'Application status updated successfully', data: application },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { error: 'Failed to update application status', details: error.message },
      { status: 500 }
    );
  }
}
