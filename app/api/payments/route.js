import {
  createPayment,
  getApplicationsByUserId,
  getPaymentsByApplicationId,
  getPaymentsByUserId,
  getPermitById,
  getSystemSettings,
  updatePayment,
} from '@/lib/db';

async function getPaymentAmount(application) {
  const settings = await getSystemSettings();
  const permitId = application?.permit_id || application?.permitId;
  const permit = permitId ? await getPermitById(permitId) : null;
  return Number(
    application?.fee ||
    application?.amount ||
    permit?.fee ||
    settings?.applicationFee ||
    0
  );
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return Response.json({ error: 'userId is required' }, { status: 400 });
    }

    const [payments, applications] = await Promise.all([
      getPaymentsByUserId(userId),
      getApplicationsByUserId(userId),
    ]);
    const applicationMap = new Map(applications.map((app) => [String(app.id), app]));
    const paidApplicationIds = new Set(
      payments.map((payment) => String(payment.application_id || payment.applicationId || ''))
    );
    const enriched = payments.map((payment) => {
      const app = applicationMap.get(String(payment.application_id || payment.applicationId || ''));
      const appFee = Number(app?.fee || 0);
      const paymentAmount = Number(payment.amount || 0);
      return {
        ...payment,
        amount: appFee > 0 ? appFee : paymentAmount,
        permit_type: app?.permit_type || app?.permitType || app?.permitName || 'Permit Payment',
        application: app || null,
      };
    });
    const pendingApprovedPayments = await Promise.all(
      applications
        .filter((app) => String(app.status || '').toUpperCase() === 'APPROVED')
        .filter((app) => !paidApplicationIds.has(String(app.id)))
        .map(async (app) => ({
          id: `pending-${app.id}`,
          application_id: app.id,
          user_id: userId,
          amount: await getPaymentAmount(app),
          payment_method: 'Cash Deposit',
          transaction_id: `PENDING-${String(app.id).slice(0, 8)}`,
          status: 'Pending',
          created_at: app.approved_at || app.updated_at || app.created_at || null,
          permit_type: app.permit_type || app.permitType || app.permitName || 'Permit Payment',
          application: app,
        }))
    );

    return Response.json({ payments: [...pendingApprovedPayments, ...enriched] }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to fetch payments', details: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { applicationId, application_id, userId, user_id, amount } = body;

    if (!(applicationId || application_id) || !(userId || user_id) || amount === undefined || amount === null || amount === '') {
      return Response.json({ error: 'applicationId, userId and amount are required' }, { status: 400 });
    }

    const resolvedApplicationId = applicationId || application_id;
    const resolvedUserId = userId || user_id;
    const existingPayments = await getPaymentsByApplicationId(resolvedApplicationId);
    const pendingPayment = existingPayments.find((payment) => {
      const status = String(payment.status || '').toUpperCase();
      return status === 'PENDING' || status === 'PENDING_VERIFICATION';
    });
    const paymentData = {
      applicationId: resolvedApplicationId,
      userId: resolvedUserId,
      amount,
      paymentMethod: body.paymentMethod || body.payment_method || 'Cash Deposit',
      transactionId: body.transactionId || body.transaction_id || null,
      receiptUrl: body.receiptUrl || body.receipt_url || null,
      receiptData: body.receiptData || body.receipt_data || body.receiptUrl || body.receipt_url || null,
      receiptName: body.receiptName || body.receipt_name || null,
      receiptType: body.receiptType || body.receipt_type || null,
      status: body.status || 'Pending',
      paidAt: Object.prototype.hasOwnProperty.call(body, 'paidAt')
        ? body.paidAt
        : Object.prototype.hasOwnProperty.call(body, 'paid_at')
          ? body.paid_at
          : new Date().toISOString(),
    };

    const payment = pendingPayment
      ? await updatePayment(pendingPayment.id, paymentData)
      : await createPayment(paymentData);

    return Response.json({ message: 'Payment saved', payment }, { status: pendingPayment ? 200 : 201 });
  } catch (error) {
    return Response.json({ error: 'Failed to save payment', details: error.message }, { status: 500 });
  }
}
