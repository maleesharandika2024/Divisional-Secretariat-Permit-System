import { getApplicationById } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  try {
    // `params` can be a Promise in some Next.js dev builds — resolve safely
    let routeParams = params;
    if ((!routeParams || !routeParams.id) && typeof params?.then === 'function') {
      try {
        routeParams = await params;
      } catch (e) {
        routeParams = params;
      }
    }
    const idResolved = routeParams && (routeParams.id || routeParams?.id);
    console.log('permits download called, params resolved:', idResolved);
    const application = await getApplicationById(idResolved);
    console.log('found application:', application);

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    // Accept several casing variations for backward compatibility
    const status = String(application.status || '').toUpperCase();
    if (status !== 'APPROVED' && status !== 'APPROVED') {
      return NextResponse.json({ error: 'Permit not approved yet' }, { status: 400 });
    }

    // Simple HTML permit (server-side). If `format=pdf` is requested the HTML will
    // auto-trigger `window.print()` so the browser can save it as PDF.
    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format');

    const permitHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Permit Document</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        </style>
      </head>
      <body>
        <h1>${application.permitType || 'Permit'} - ${application.id}</h1>
        <p><strong>Permit ID:</strong> ${application.id}</p>
        <p><strong>Type:</strong> ${application.permitType || application.type || 'N/A'}</p>
        <p><strong>Location:</strong> ${application.location || 'N/A'}</p>
        <p><strong>Description:</strong> ${application.description || ''}</p>
        ${format === 'pdf' ? `<script>window.onload = function(){ setTimeout(()=>{ window.print(); }, 250); };</script>` : ''}
      </body>
      </html>
    `;

    // Return inline HTML so browsers open it directly; include permit number if available
    const fileName = application.permit_no || application.permitNo || `permit-${application.id}`;
    return new NextResponse(permitHTML, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `inline; filename="${fileName}.html"`,
      },
    });
  } catch (error) {
    console.error('Download permit error:', error && error.stack ? error.stack : error);
    return NextResponse.json({ error: error && error.message ? error.message : 'Failed to generate permit' }, { status: 500 });
  }
}