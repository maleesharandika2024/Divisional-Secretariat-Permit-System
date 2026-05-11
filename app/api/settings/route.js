import { getSystemSettings, updateSystemSettings } from '@/lib/db';

export async function GET() {
  try {
    const settings = await getSystemSettings();
    return Response.json({ settings }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: 'Failed to load settings', details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const current = await getSystemSettings();
    const next = { ...current, ...body };

    if (!next.supportEmail || !next.phoneNumber) {
      return Response.json(
        { error: 'Support email and phone number are required' },
        { status: 400 }
      );
    }

    const settings = await updateSystemSettings(next);
    return Response.json({ settings }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: 'Failed to save settings', details: error.message },
      { status: 500 }
    );
  }
}
