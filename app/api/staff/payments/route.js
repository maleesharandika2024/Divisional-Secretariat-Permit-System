import { getApplications, getPaymentsByApplicationId, updatePayment, getPayments, getUsers } from '@/lib/db';
import { getStaffFromRequest } from '@/lib/auth';

export async function GET(request) {
  try {
    const staff = await getStaffFromRequest(request);
    if (!staff) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const applicationId = searchParams.get('applicationId');

    let payments;
    if (applicationId) {
      payments = await getPaymentsByApplicationId(applicationId);
    } else {
      payments = await getPayments();
    }
    const [applications, users] = await Promise.all([getApplications(), getUsers()]);
    const applicationMap = new Map(applications.map((app) => [String(app.id), app]));
    const userMap = new Map(users.map((user) => [String(user.id), user]));
    const enriched = payments.map((payment) => {
      const app = applicationMap.get(String(payment.application_id || payment.applicationId || ''));
      const user = userMap.get(String(payment.user_id || payment.userId || app?.user_id || app?.userId || ''));
      return {
        ...payment,
        application: app || null,
        applicantName: user?.full_name || user?.fullName || user?.name || user?.email || 'Unknown',
        applicantNic: user?.nic || 'N/A',
        permitType: app?.permit_type || app?.permitType || app?.permitName || 'Permit Application',
      };
    });

    return Response.json({ payments: enriched }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to fetch payments', details: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const staff = await getStaffFromRequest(request);
    if (!staff) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { id, updates } = body;

    if (!id || !updates) {
      return Response.json({ error: 'id and updates are required' }, { status: 400 });
    }

    const payment = await updatePayment(id, updates);
    if (!payment) {
      return Response.json({ error: 'Payment not found or update failed' }, { status: 404 });
    }

    return Response.json({ message: 'Payment updated', payment }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to update payment', details: error.message }, { status: 500 });
  }
}
