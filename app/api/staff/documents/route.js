import { getApplications, updateApplication, addApplicationHistory, createNotification } from '@/lib/db';
import { getStaffFromRequest } from '@/lib/auth';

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
    const { applicationId, action, notes } = body;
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
      const app = await updateApplication(applicationId, { documents_verified: true, status: 'APPROVED', approved_at: new Date().toISOString(), permit_no: permitNo });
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
      }
      return Response.json({ message: 'Application approved', application: app }, { status: 200 });
    }

    if (action === 'reject') {
      const app = await updateApplication(applicationId, {
        documents_verified: false,
        status: 'PENDING',
        rejection_reason: notes || 'Documents rejected',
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
