-- Run these statements against your Neon (Postgres) database to create the
-- tables used by the application.  You can execute them from psql, a GUI,
-- or the Neon dashboard SQL editor.

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (citizens)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  full_name TEXT,
  nic TEXT UNIQUE,
  phone TEXT,
  address TEXT,
  dob TEXT,
  avatar TEXT,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'citizen',
  status TEXT DEFAULT 'active',
  verified BOOLEAN DEFAULT false,
  otp TEXT,
  otp_expiry BIGINT,
  reset_token TEXT,
  reset_token_expiry BIGINT,
  last_contact TIMESTAMP,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS otp TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS otp_expiry BIGINT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expiry BIGINT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS address TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS dob TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar TEXT;

-- Staff/Admin users table
CREATE TABLE IF NOT EXISTS staff (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  nic TEXT UNIQUE,
  phone TEXT,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'staff',
  department TEXT,
  designation TEXT,
  avatar TEXT,
  status TEXT DEFAULT 'active',
  otp TEXT,
  otp_expiry BIGINT,
  reset_token TEXT,
  reset_token_expiry BIGINT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE staff ADD COLUMN IF NOT EXISTS otp TEXT;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS otp_expiry BIGINT;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS reset_token TEXT;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS reset_token_expiry BIGINT;
ALTER TABLE staff ADD COLUMN IF NOT EXISTS avatar TEXT;

-- Admin users table
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  nic TEXT UNIQUE,
  phone TEXT,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'admin',
  department TEXT DEFAULT 'Administration',
  designation TEXT DEFAULT 'System Administrator',
  avatar TEXT,
  status TEXT DEFAULT 'active',
  otp TEXT,
  otp_expiry BIGINT,
  reset_token TEXT,
  reset_token_expiry BIGINT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE admins ADD COLUMN IF NOT EXISTS nic TEXT UNIQUE;
ALTER TABLE admins ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE admins ADD COLUMN IF NOT EXISTS department TEXT DEFAULT 'Administration';
ALTER TABLE admins ADD COLUMN IF NOT EXISTS designation TEXT DEFAULT 'System Administrator';
ALTER TABLE admins ADD COLUMN IF NOT EXISTS avatar TEXT;
ALTER TABLE admins ADD COLUMN IF NOT EXISTS otp TEXT;
ALTER TABLE admins ADD COLUMN IF NOT EXISTS otp_expiry BIGINT;
ALTER TABLE admins ADD COLUMN IF NOT EXISTS reset_token TEXT;
ALTER TABLE admins ADD COLUMN IF NOT EXISTS reset_token_expiry BIGINT;

-- Permits table
CREATE TABLE IF NOT EXISTS permits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  category TEXT,
  required_documents JSONB,
  fee DECIMAL(10,2) DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

-- Applications table
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  staff_id UUID REFERENCES staff(id) ON DELETE SET NULL,
  permit_type TEXT,
  permit_id UUID REFERENCES permits(id) ON DELETE SET NULL,
  location TEXT,
  description TEXT,
  documents JSONB,
  fee DECIMAL(10,2) DEFAULT 0,
  status TEXT DEFAULT 'PENDING',
  assigned_to UUID REFERENCES staff(id) ON DELETE SET NULL,
  assigned_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES staff(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  notes TEXT,
  conditions TEXT,
  processing_stats JSONB,
  documents_verified BOOLEAN DEFAULT false,
  approved_at TIMESTAMP WITH TIME ZONE,
  permit_no TEXT,
  inspection_assigned_to UUID REFERENCES staff(id) ON DELETE SET NULL,
  inspection_scheduled_at TIMESTAMP WITH TIME ZONE,
  inspection_result TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE applications ADD COLUMN IF NOT EXISTS documents_verified BOOLEAN DEFAULT false;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS fee DECIMAL(10,2) DEFAULT 0;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS conditions TEXT;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS processing_stats JSONB;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS permit_no TEXT;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS inspection_assigned_to UUID REFERENCES staff(id) ON DELETE SET NULL;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS inspection_scheduled_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE applications ADD COLUMN IF NOT EXISTS inspection_result TEXT;

-- Application status history
CREATE TABLE IF NOT EXISTS application_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_id UUID REFERENCES applications(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  changed_by UUID REFERENCES staff(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_id UUID REFERENCES applications(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  payment_method TEXT,
  transaction_id TEXT,
  receipt_url TEXT,
  receipt_data TEXT,
  receipt_name TEXT,
  receipt_type TEXT,
  status TEXT DEFAULT 'PENDING',
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE payments ADD COLUMN IF NOT EXISTS receipt_url TEXT;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS receipt_data TEXT;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS receipt_name TEXT;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS receipt_type TEXT;

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT,
  type TEXT DEFAULT 'info',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Contacts table
CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  message TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

-- Settings table
CREATE TABLE IF NOT EXISTS system_settings (
  id TEXT PRIMARY KEY DEFAULT 'global',
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Staff session table
CREATE TABLE IF NOT EXISTS staff_sessions (
  token TEXT PRIMARY KEY,
  staff_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin session table
CREATE TABLE IF NOT EXISTS admin_sessions (
  token TEXT PRIMARY KEY,
  admin_id TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_nic ON users(nic);
CREATE INDEX IF NOT EXISTS idx_staff_email ON staff(email);
CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email);
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_permit_type ON applications(permit_type);
CREATE INDEX IF NOT EXISTS idx_payments_application_id ON payments(application_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_application_history_application_id ON application_history(application_id);
CREATE INDEX IF NOT EXISTS idx_staff_sessions_staff_id ON staff_sessions(staff_id);
CREATE INDEX IF NOT EXISTS idx_admin_sessions_admin_id ON admin_sessions(admin_id);

-- Insert default permits
INSERT INTO permits (name, description, category, required_documents, fee) VALUES
  ('Tree Felling', 'Request permission for cutting down trees', 'environmental', '["ownership_proof", "survey_plan", "reason_for_cutting"]', 500.00),
  ('Animal Transport', 'Obtain legal clearance for transporting livestock', 'agriculture', '["animal_health_cert", "transport_license", "destination_permit"]', 300.00),
  ('Business Registration', 'Register a new business name', 'commerce', '["nic_copy", "business_plan", "address_proof"]', 1000.00),
  ('Liquor Sales', 'Apply for or renew permits regarding liquor sale', 'commerce', '["business_license", "premises_photos", "police_clearance"]', 5000.00),
  ('Mining Permit', 'Permission for sand, soil, or mineral extraction', 'environmental', '["environmental_impact", "survey_plan", "land_ownership"]', 10000.00),
  ('Gun Powder', 'Permission for storage and use of gun powder', 'security', '["license_cert", "security_plan", "police_clearance"]', 2000.00)
ON CONFLICT (name) DO NOTHING;
