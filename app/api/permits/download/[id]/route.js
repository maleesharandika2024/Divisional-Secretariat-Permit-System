import { getApplicationById } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const application = await getApplicationById(id);

    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 });
    }

    if (application.status !== 'Approved') {
      return NextResponse.json({ error: 'Permit not approved yet' }, { status: 400 });
    }

    // Generate a simple HTML permit document
    const permitHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Permit Document</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            line-height: 1.6;
          }
          .header {
            text-align: center;
            border-bottom: 2px solid #1f447d;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 24px;
            font-weight: bold;
            color: #1f447d;
            margin-bottom: 10px;
          }
          .title {
            font-size: 28px;
            font-weight: bold;
            color: #333;
            margin-bottom: 20px;
          }
          .permit-info {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
          }
          .info-row {
            display: flex;
            margin-bottom: 10px;
          }
          .label {
            font-weight: bold;
            width: 150px;
            color: #555;
          }
          .value {
            flex: 1;
            color: #333;
          }
          .status {
            background: #28a745;
            color: white;
            padding: 5px 15px;
            border-radius: 20px;
            display: inline-block;
            font-weight: bold;
          }
          .footer {
            margin-top: 50px;
            text-align: center;
            font-size: 12px;
            color: #666;
            border-top: 1px solid #ddd;
            padding-top: 20px;
          }
          .signature {
            margin-top: 40px;
            text-align: right;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">Divisional Secretariat Permit System</div>
          <div class="title">OFFICIAL PERMIT DOCUMENT</div>
        </div>

        <div class="permit-info">
          <div class="info-row">
            <span class="label">Permit ID:</span>
            <span class="value">${application.id}</span>
          </div>
          <div class="info-row">
            <span class="label">Permit Type:</span>
            <span class="value">${application.permitType}</span>
          </div>
          <div class="info-row">
            <span class="label">Location:</span>
            <span class="value">${application.location}</span>
          </div>
          <div class="info-row">
            <span class="label">Description:</span>
            <span class="value">${application.description}</span>
          </div>
          <div class="info-row">
            <span class="label">Status:</span>
            <span class="value"><span class="status">APPROVED</span></span>
          </div>
          <div class="info-row">
            <span class="label">Issue Date:</span>
            <span class="value">${new Date(application.createdAt).toLocaleDateString()}</span>
          </div>
          <div class="info-row">
            <span class="label">Valid Until:</span>
            <span class="value">${new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toLocaleDateString()}</span>
          </div>
        </div>

        <div class="signature">
          <p>Authorized Signature</p>
          <br><br>
          _______________________________<br>
          Divisional Secretary
        </div>

        <div class="footer">
          <p>This permit is issued under the authority of the Divisional Secretariat.</p>
          <p>Valid for one year from the date of issue. Subject to terms and conditions.</p>
        </div>
      </body>
      </html>
    `;

    // Return HTML as downloadable file
    const response = new NextResponse(permitHTML, {
      status: 200,
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `attachment; filename="permit-${application.id}.html"`,
      },
    });

    return response;
  } catch (error) {
    console.error('Download permit error:', error);
    return NextResponse.json({ error: 'Failed to generate permit' }, { status: 500 });
  }
}