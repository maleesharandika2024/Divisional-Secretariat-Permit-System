import { getApplications, updateApplication, addApplicationHistory } from '@/lib/db';
import { getStaffFromRequest } from '@/lib/auth';

export async function GET(request) {
  try {
    const staff = await getStaffFromRequest(request);
    if (!staff) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const all = await getApplications();
    const scheduled = (all || []).filter(a => a.status && a.status.startsWith('INSPECTION'));
    return Response.json({ data: scheduled }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to fetch inspections', details: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const staff = await getStaffFromRequest(request);
    if (!staff) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { applicationId, inspectorId, scheduledAt } = body;
    if (!applicationId || !inspectorId || !scheduledAt) return Response.json({ error: 'applicationId, inspectorId and scheduledAt required' }, { status: 400 });

    const app = await updateApplication(applicationId, { inspection_assigned_to: inspectorId, inspection_scheduled_at: scheduledAt, status: 'INSPECTION_SCHEDULED' });
    await addApplicationHistory(applicationId, 'INSPECTION_SCHEDULED', staff.id, `Inspection scheduled: ${scheduledAt}`);
    return Response.json({ message: 'Inspection scheduled', application: app }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to schedule inspection', details: error.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const staff = await getStaffFromRequest(request);
    if (!staff) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { applicationId, result, notes } = body;
    if (!applicationId || !result) return Response.json({ error: 'applicationId and result required' }, { status: 400 });

    const status = result === 'pass' ? 'INSPECTION_PASSED' : 'INSPECTION_FAILED';
    const app = await updateApplication(applicationId, { inspection_result: result, status });
    await addApplicationHistory(applicationId, status, staff.id, notes || 'Inspection completed');
    return Response.json({ message: 'Inspection updated', application: app }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to update inspection', details: error.message }, { status: 500 });
  }
}
