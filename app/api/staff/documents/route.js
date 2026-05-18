import {
  addApplicationHistory,
  createNotification,
  createPayment,
  getApplications,
  getPaymentsByApplicationId,
  getPermitById,
  getSystemSettings,
  updateApplication,
} from '@/lib/db';
import { getStaffFromRequest } from '@/lib/auth';

async function getApplicationPaymentAmount(application) {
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
    const staff = await getStaffFromRequest(request);
    if (!staff) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const all = await getApplications();
    const needing = (all || []).filter(a => Array.isArray(a.documents) && !a.documents_verified);
    return Response.json({ data: needing }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to fetch documents', details: error.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const staff = await getStaffFromRequest(request);
    if (!staff) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { applicationId, action, notes, conditions } = body;
    if (!applicationId || !action) return Response.json({ error: 'applicationId and action are required' }, { status: 400 });

    if (action === 'verify') {
      const app = await updateApplication(applicationId, { documents_verified: true, status: 'DOCUMENTS_VERIFIED' });
      if (!app) return Response.json({ error: 'Application not found' }, { status: 404 });
      await addApplicationHistory(applicationId, 'DOCUMENTS_VERIFIED', staff.id, notes || 'Documents verified');
      return Response.json({ message: 'Documents verified', application: app }, { status: 200 });
    }

    if (action === 'review') {
      const app = await updateApplication(applicationId, { documents_verified: false, status: 'IN_REVIEW' });
      if (!app) return Response.json({ error: 'Application not found' }, { status: 404 });
      await addApplicationHistory(applicationId, 'IN_REVIEW', staff.id, notes || 'Application moved to document verification');
      return Response.json({ message: 'Application moved to review', application: app }, { status: 200 });
    }

    if (action === 'approve') {
      // mark application approved and generate a permit number
      const existingApplications = await getApplications();
      const existingApp = (existingApplications || []).find(application => (
        application.id?.toString() === applicationId?.toString()
      ));
      const permitNo = `PRM-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;
      const permitConditions = String(conditions || '').trim() || null;
      const app = await updateApplication(applicationId, {
        documents_verified: true,
        status: 'APPROVED',
        approved_at: new Date().toISOString(),
        permit_no: permitNo,
        conditions: permitConditions,
      });
      if (!app) return Response.json({ error: 'Application not found' }, { status: 404 });
      await addApplicationHistory(applicationId, 'APPROVED', staff.id, notes || 'Application approved');
      const userId =
        app?.userId ||
        app?.user_id ||
        app?.applicantId ||
        app?.applicant_id ||
        existingApp?.userId ||
        existingApp?.user_id ||
        existingApp?.applicantId ||
        existingApp?.applicant_id;
      if (userId) {
        try {
          await createNotification({
            userId,
            title: 'Application Approved',
            message: 'Application approved and payment of the prescribed fee is requested.',
            type: 'approval',
            is_read: false,
          });
        } catch (notificationError) {
          console.error('Failed to create approval notification', notificationError);
        }

        try {
          const existingPayments = await getPaymentsByApplicationId(applicationId);
          if (!existingPayments.length) {
            await createPayment({
              applicationId,
              userId,
              amount: await getApplicationPaymentAmount(app || existingApp),
              paymentMethod: 'Cash Deposit',
              transactionId: `PENDING-${String(applicationId).slice(0, 8)}`,
              status: 'Pending',
              paidAt: null,
            });
          }
        } catch (paymentError) {
          console.error('Failed to create approval payment request', paymentError);
        }
      }
      return Response.json({ message: 'Application approved', application: app }, { status: 200 });
    }

    if (action === 'reject') {
      const app = await updateApplication(applicationId, {
        documents_verified: false,
        status: 'PENDING',
        rejection_reason: notes || 'Documents rejected',
        conditions: null,
        approved_at: null,
        permit_no: null,
      });
      if (!app) return Response.json({ error: 'Application not found' }, { status: 404 });
      await addApplicationHistory(applicationId, 'PENDING', staff.id, notes || 'Documents rejected and returned to pending applications');
      return Response.json({ message: 'Documents rejected and returned to pending applications', application: app }, { status: 200 });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: 'Failed to update documents', details: error.message }, { status: 500 });
  }
}
