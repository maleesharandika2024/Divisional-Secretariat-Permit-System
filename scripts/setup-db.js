import { Pool } from 'pg';

const pool = new Pool({
  connectionString: process.env.NEON_DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

const schema = `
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
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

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
  status TEXT DEFAULT 'PENDING',
  assigned_to UUID REFERENCES staff(id) ON DELETE SET NULL,
  assigned_at TIMESTAMP WITH TIME ZONE,
  reviewed_by UUID REFERENCES staff(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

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
  status TEXT DEFAULT 'PENDING',
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE
);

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

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_nic ON users(nic);
CREATE INDEX IF NOT EXISTS idx_staff_email ON staff(email);
CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_permit_type ON applications(permit_type);
CREATE INDEX IF NOT EXISTS idx_payments_application_id ON payments(application_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_application_history_application_id ON application_history(application_id);

-- Insert default permits
INSERT INTO permits (name, description, category, required_documents, fee) VALUES
  ('Tree Felling', 'Request permission for cutting down trees', 'environmental', '["ownership_proof", "survey_plan", "reason_for_cutting"]', 500.00),
  ('Animal Transport', 'Obtain legal clearance for transporting livestock', 'agriculture', '["animal_health_cert", "transport_license", "destination_permit"]', 300.00),
  ('Business Registration', 'Register a new business name', 'commerce', '["nic_copy", "business_plan", "address_proof"]', 1000.00),
  ('Liquor Sales', 'Apply for or renew permits regarding liquor sale', 'commerce', '["business_license", "premises_photos", "police_clearance"]', 5000.00),
  ('Mining Permit', 'Permission for sand, soil, or mineral extraction', 'environmental', '["environmental_impact", "survey_plan", "land_ownership"]', 10000.00),
  ('Gun Powder', 'Permission for storage and use of gun powder', 'security', '["license_cert", "security_plan", "police_clearance"]', 2000.00)
ON CONFLICT (name) DO NOTHING;
`;

async function setupDatabase() {
  try {
    console.log('Connecting to Neon database...');
    await pool.connect();
    
    console.log('Creating tables...');
    await pool.query(schema);
    
    console.log('✅ Database tables created successfully!');
    
    // Verify tables exist
    const result = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    console.log('\nTables in database:');
    result.rows.forEach(row => console.log(`  - ${row.table_name}`));
    
    // Show permit types
    const permits = await pool.query('SELECT name, fee FROM permits');
    console.log('\nDefault permits:');
    permits.rows.forEach(p => console.log(`  - ${p.name} (Rs. ${p.fee})`));
    
  } catch (error) {
    console.error('Error setting up database:', error.stack || error);
  } finally {
    await pool.end();
  }
}

setupDatabase();
