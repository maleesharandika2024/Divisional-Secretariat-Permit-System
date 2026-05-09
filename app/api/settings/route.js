import fs from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'data');
const settingsFile = path.join(dataDir, 'system-settings.json');

const defaultSettings = {
  systemName: 'Divisional Secretariat Permit System',
  supportEmail: 'support@permits.gov.lk',
  phoneNumber: '+94 11 2 123456',
  timezone: 'Asia/Colombo',
  language: 'English',
  dateFormat: 'DD/MM/YYYY',
  autoBackupEnabled: true,
  backupFrequency: 'Daily',
  notificationsEnabled: true,
  emailNotifications: true,
  smsNotifications: false,
  applicationFee: 5000,
  inspectionFee: 2000,
  renewalFee: 3000,
  lateFee: 1000,
};

const readSettings = () => {
  try {
    if (!fs.existsSync(settingsFile)) return defaultSettings;
    const raw = fs.readFileSync(settingsFile, 'utf8');
    return { ...defaultSettings, ...JSON.parse(raw || '{}') };
  } catch {
    return defaultSettings;
  }
};

const writeSettings = (settings) => {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(settingsFile, JSON.stringify(settings, null, 2));
};

export async function GET() {
  return Response.json({ settings: readSettings() }, { status: 200 });
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const current = readSettings();
    const next = { ...current, ...body };

    if (!next.supportEmail || !next.phoneNumber) {
      return Response.json(
        { error: 'Support email and phone number are required' },
        { status: 400 }
      );
    }

    writeSettings(next);
    return Response.json({ settings: next }, { status: 200 });
  } catch (error) {
    return Response.json(
      { error: 'Failed to save settings', details: error.message },
      { status: 500 }
    );
  }
}
