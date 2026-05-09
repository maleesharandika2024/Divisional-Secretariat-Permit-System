import { getApplications, getApplicationsByStatus, assignApplication, reviewApplication, findUserById } from '@/lib/db';
import { getStaffFromRequest } from '@/lib/auth';

export async function GET(request) {
  try {
    const staff = await getStaffFromRequest(request);
    if (!staff) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const enrich = async (rows) => {
      const out = [];
      for (const r of (rows || [])) {
        let user = null;
        try { user = await findUserById(r.userId || r.user_id); } catch (e) { user = null; }
        out.push({
          ...r,
          applicantName: user ? (user.fullName || user.name || '') : (r.applicantName || r.user_full_name || r.fullName || ''),
          applicantNic: user ? (user.nic || '') : (r.applicantNic || r.nic || r.user_nic || ''),
        });
      }
      return out;
    };

    if (status) {
      const apps = await getApplicationsByStatus(status.toUpperCase());
      const enriched = await enrich(apps);
      return Response.json({ data: enriched }, { status: 200 });
    }

    const apps = await getApplications();
    const enriched = await enrich(apps);
    return Response.json({ data: enriched }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to fetch applications', details: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const staff = await getStaffFromRequest(request);
    if (!staff) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { action } = body;

    if (!action) {
      return Response.json({ error: 'action is required' }, { status: 400 });
    }

    if (action === 'assign') {
      const { applicationId, staffId } = body;
      if (!applicationId || !staffId) {
        return Response.json({ error: 'applicationId and staffId are required' }, { status: 400 });
      }
      const assigned = await assignApplication(applicationId, staffId);
      return Response.json({ message: 'Application assigned', application: assigned }, { status: 200 });
    }

    if (action === 'review') {
      const { applicationId, staffId, status, rejectionReason } = body;
      if (!applicationId || !staffId || !status) {
        return Response.json({ error: 'applicationId, staffId and status are required' }, { status: 400 });
      }
      const reviewed = await reviewApplication(applicationId, staffId, status.toUpperCase(), rejectionReason || null);
      return Response.json({ message: 'Application reviewed', application: reviewed }, { status: 200 });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: 'Failed to process action', details: error.message }, { status: 500 });
  }
}
