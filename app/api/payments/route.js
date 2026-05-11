import { createPayment, getApplicationsByUserId, getPaymentsByUserId } from '@/lib/db';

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
    const enriched = payments.map((payment) => {
      const app = applicationMap.get(String(payment.application_id || payment.applicationId || ''));
      return {
        ...payment,
        permit_type: app?.permit_type || app?.permitType || app?.permitName || 'Permit Payment',
        application: app || null,
      };
    });

    return Response.json({ payments: enriched }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to fetch payments', details: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { applicationId, application_id, userId, user_id, amount } = body;

    if (!(applicationId || application_id) || !(userId || user_id) || !amount) {
      return Response.json({ error: 'applicationId, userId and amount are required' }, { status: 400 });
    }

    const payment = await createPayment({
      applicationId: applicationId || application_id,
      userId: userId || user_id,
      amount,
      paymentMethod: body.paymentMethod || body.payment_method || 'Cash Deposit',
      transactionId: body.transactionId || body.transaction_id || null,
      receiptUrl: body.receiptUrl || body.receipt_url || null,
      receiptName: body.receiptName || body.receipt_name || null,
      receiptType: body.receiptType || body.receipt_type || null,
      status: body.status || 'PENDING',
      paidAt: body.paidAt || body.paid_at || new Date().toISOString(),
    });

    return Response.json({ message: 'Payment saved', payment }, { status: 201 });
  } catch (error) {
    return Response.json({ error: 'Failed to save payment', details: error.message }, { status: 500 });
  }
}
