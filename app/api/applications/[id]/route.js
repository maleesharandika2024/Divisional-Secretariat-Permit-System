import {
  findUserById,
  getApplicationById,
  getPaymentsByApplicationId,
  updateApplication,
  updatePayment,
} from '@/lib/db';

const getRouteId = async (params) => {
  const resolvedParams = typeof params?.then === 'function' ? await params : params;
  return resolvedParams?.id;
};

const enrichApplication = async (application) => {
  if (!application) return null;

  const userId = application.userId || application.user_id;
  if (!userId) return application;

  try {
    const user = await findUserById(userId);
    if (!user) return application;

    return {
      ...application,
      applicantName: user.fullName || user.full_name || user.name || user.email || null,
      applicantNic: user.nic || user.nicNumber || user.nic_number || null,
    };
  } catch {
    return application;
  }
};

export async function GET(request, { params }) {
  try {
    const id = await getRouteId(params);

    if (!id) {
      return Response.json(
        { error: 'Application ID is required' },
        { status: 400 }
      );
    }

    const application = await getApplicationById(id);
    if (!application) {
      return Response.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    return Response.json({ data: await enrichApplication(application) }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch application', details: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request, { params }) {
  try {
    const id = await getRouteId(params);
    const body = await request.json();

    if (!id) {
      return Response.json(
        { error: 'Application ID is required' },
        { status: 400 }
      );
    }

    const application = await updateApplication(id, body);
    if (!application) {
      return Response.json(
        { error: 'Application not found' },
        { status: 404 }
      );
    }

    if (body.fee !== undefined && body.fee !== null && body.fee !== '') {
      const amount = Number(body.fee);
      if (Number.isFinite(amount)) {
        const payments = await getPaymentsByApplicationId(id);
        await Promise.all(
          payments.map((payment) => updatePayment(payment.id, { amount }))
        );
      }
    }

    return Response.json(
      { message: 'Application updated successfully', data: application },
      { status: 200 }
    );
  } catch (error) {
    return Response.json(
      { error: 'Failed to update application', details: error.message },
      { status: 500 }
    );
  }
}
