import { getApplicationById, getPaymentsByApplicationId } from '@/lib/db';
import { NextResponse } from 'next/server';

const defaultPermitConditions = [
  'This permit is valid only for the approved holder, location, activity, and period.',
  'The permit holder must follow all Divisional Secretariat instructions and applicable laws.',
  'This permit must be presented for inspection when requested by an authorized officer.',
];

function hasVerifiedReceipt(payments) {
  return (payments || []).some((payment) => {
    const status = String(payment.status || '').toUpperCase();
    return status === 'VERIFIED' || status === 'COMPLETED';
  });
}

function escapeHtml(value) {
  return String(value || '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function parseConditions(value) {
  const text = String(value || '').trim() || defaultPermitConditions.join('\n');
  return text
    .split(/\r?\n|;/)
    .map((item) => item.replace(/^[-*\d.)\s]+/, '').trim())
    .filter(Boolean);
}

export async function GET(request, { params }) {
  try {
    const routeParams = typeof params?.then === 'function' ? await params : params;
    const idResolved = routeParams?.id;
    const application = await getApplicationById(idResolved);

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    const status = String(application.status || '').toUpperCase();
    if (status !== 'APPROVED') {
      return NextResponse.json({ error: 'Permit not approved yet' }, { status: 400 });
    }

    const payments = await getPaymentsByApplicationId(idResolved);
    if (!hasVerifiedReceipt(payments)) {
      return NextResponse.json({ error: 'Payment receipt is not verified yet' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format');
    const permitType = application.permit_type || application.permitType || 'Permit';
    const permitNumber = application.permit_no || application.permitNo || `permit-${application.id}`;
    const conditionItems = parseConditions(application.conditions);

    const permitHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Permit Document</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 28px; color: #111827; }
          h1 { color: #0b3bc1; margin: 0 0 8px; text-align: center; }
          .subtitle { text-align: center; margin: 0 0 18px; color: #4b5563; font-weight: 700; }
          .meta { border: 1px solid #dbe4f2; border-radius: 8px; padding: 16px; margin: 18px 0; }
          .meta p { margin: 8px 0; }
          .conditions { background: #fffaf0; border: 1px solid #ffc66d; border-left: 5px solid #ff8a00; border-radius: 8px; padding: 16px; page-break-inside: avoid; }
          .conditions h2 { margin-top: 0; }
          li { margin-bottom: 8px; line-height: 1.45; }
        </style>
      </head>
      <body>
        <h1>Official Permit</h1>
        <p class="subtitle">${escapeHtml(permitType)} - ${escapeHtml(permitNumber)}</p>
        <div class="meta">
          <p><strong>Permit ID:</strong> ${escapeHtml(application.id)}</p>
          <p><strong>Type:</strong> ${escapeHtml(permitType)}</p>
          <p><strong>Location:</strong> ${escapeHtml(application.location || 'N/A')}</p>
        </div>
        <section class="conditions">
          <h2>Permit Conditions</h2>
          <ol>
            ${conditionItems.map((condition) => `<li>${escapeHtml(condition)}</li>`).join('')}
          </ol>
        </section>
        ${format === 'pdf' ? `<script>window.onload = function(){ setTimeout(()=>{ window.print(); }, 250); };</script>` : ''}
      </body>
      </html>
    `;

    return new NextResponse(permitHTML, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `inline; filename="${permitNumber}.html"`,
      },
    });
  } catch (error) {
    console.error('Download permit error:', error && error.stack ? error.stack : error);
    return NextResponse.json({ error: error && error.message ? error.message : 'Failed to generate permit' }, { status: 500 });
  }
}
