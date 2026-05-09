import { getApplications, getApplicationsByStatus } from '@/lib/db';
import { getStaffFromRequest } from '@/lib/auth';

export async function GET(request) {
  try {
    // Use helper that extracts the staff token from the request and resolves the staff
    const staff = await getStaffFromRequest(request);
    if (!staff) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const all = await getApplications();
    const pending = await getApplicationsByStatus('PENDING');
    const approved = await getApplicationsByStatus('APPROVED');
    const rejected = await getApplicationsByStatus('REJECTED');

    const recent = Array.isArray(all) ? all.slice(0, 5) : [];

    // remove sensitive fields before returning
    const { password: _, ...staffSafe } = staff || {};

    return Response.json(
      {
        staff: staffSafe || { name: staff?.name || staff?.username || 'Officer' },
        stats: {
          total: Array.isArray(all) ? all.length : 0,
          pending: Array.isArray(pending) ? pending.length : 0,
          approved: Array.isArray(approved) ? approved.length : 0,
          rejected: Array.isArray(rejected) ? rejected.length : 0,
        },
        recent,
      },
      { status: 200 }
    );
  } catch (error) {
    return Response.json({ error: 'Failed to fetch dashboard data', details: error.message }, { status: 500 });
  }
}
