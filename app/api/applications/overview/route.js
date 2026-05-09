import { getApplications } from '@/lib/db';

function parseDate(d) {
  if (!d) return null;
  // support both createdAt and created_at
  const s = d.createdAt || d.created_at || d;
  const t = typeof s === 'string' ? s : (s && s.toString());
  const dt = new Date(t);
  return isNaN(dt.getTime()) ? null : dt;
}

export async function GET() {
  try {
    const applications = await getApplications();

    const total = applications.length;

    const byStatus = {};
    const byPermitType = {};

    const now = new Date();
    const ms30 = 1000 * 60 * 60 * 24 * 30;
    let recent30Days = 0;

    for (const a of applications) {
      const status = (a.status || (a.status !== undefined && a.status) || 'unknown').toString();
      const st = status.toUpperCase();
      byStatus[st] = (byStatus[st] || 0) + 1;

      const pt = (a.permitType || a.permit_type || a.permitId || a.permit_id || 'unknown').toString();
      byPermitType[pt] = (byPermitType[pt] || 0) + 1;

      const dt = parseDate(a);
      if (dt && (now - dt) <= ms30) recent30Days++;
    }

    return Response.json(
      {
        data: {
          total,
          byStatus,
          byPermitType,
          recent30Days,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    return Response.json({ error: 'Failed to compute applications overview', details: error.message }, { status: 500 });
  }
}
