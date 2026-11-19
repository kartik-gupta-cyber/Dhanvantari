-- ============================================================================
-- DHANVANTARI PLATFORM — MASTER DATABASE SCHEMA
-- PostgreSQL / Supabase Migration
-- Healthcare for Every Distance
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ----------------------------------------------------------------------------
-- CUSTOM ENUM TYPES
-- ----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('patient', 'doctor', 'clinic', 'hospital', 'admin');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected', 'suspended');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE consultation_mode AS ENUM ('in_person', 'online');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE appointment_status AS ENUM (
    'booked',
    'confirmed',
    'awaiting_checkin',
    'clinic_checked_in',
    'consultation_in_progress',
    'consultation_completed',
    'patient_confirmed',
    'cross_verified',
    'cancelled'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE medical_record_category AS ENUM (
    'prescription',
    'lab_report',
    'radiology',
    'discharge_summary',
    'vaccination',
    'other'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE emergency_status AS ENUM ('active', 'responding', 'resolved', 'cancelled');
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- ----------------------------------------------------------------------------
-- 1. USERS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(20),
  password_hash VARCHAR(255) NOT NULL,
  role user_role NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  email_verified BOOLEAN DEFAULT FALSE,
  phone_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. PATIENT PROFILES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS patient_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  dob DATE,
  gender VARCHAR(20),
  blood_group VARCHAR(10),
  abha_id VARCHAR(50),
  pmjay_id VARCHAR(50),
  address TEXT,
  city VARCHAR(100),
  state VARCHAR(100),
  pincode VARCHAR(20),
  emergency_contact_name VARCHAR(100),
  emergency_contact_phone VARCHAR(20),
  allergies TEXT[],
  chronic_conditions TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ----------------------------------------------------------------------------
-- 3. HOSPITALS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS hospitals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  registration_number VARCHAR(100) UNIQUE NOT NULL,
  facility_type VARCHAR(50) DEFAULT 'General Hospital', -- 'Government', 'Private', 'District Hospital', 'Medical College'
  administrator_name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(50),
  emergency_phone VARCHAR(50),
  address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(20) NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  available_services TEXT[],
  total_beds INT DEFAULT 0,
  available_beds INT DEFAULT 0,
  icu_beds_total INT DEFAULT 0,
  icu_beds_available INT DEFAULT 0,
  oxygen_beds_available INT DEFAULT 0,
  ventilator_beds_available INT DEFAULT 0,
  bed_status_updated_at TIMESTAMPTZ DEFAULT NOW(),
  verification_status verification_status DEFAULT 'pending',
  verified_at TIMESTAMPTZ,
  verification_notes TEXT,
  supporting_documents TEXT[],
  rating NUMERIC(2,1) DEFAULT 4.5,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 4. CLINICS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS clinics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  registration_number VARCHAR(100) UNIQUE NOT NULL,
  clinic_type VARCHAR(50) DEFAULT 'Poly Clinic', -- 'PHC', 'CHC', 'Private Clinic', 'Diagnostic Center'
  owner_name VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(50),
  emergency_phone VARCHAR(50),
  address TEXT NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  pincode VARCHAR(20) NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  available_services TEXT[],
  consultation_fee INT DEFAULT 200,
  operating_hours JSONB,
  verification_status verification_status DEFAULT 'pending',
  verified_at TIMESTAMPTZ,
  verification_notes TEXT,
  api_key_hash VARCHAR(255),
  api_webhook_url TEXT,
  api_enabled BOOLEAN DEFAULT FALSE,
  supporting_documents TEXT[],
  rating NUMERIC(2,1) DEFAULT 4.6,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. DEPARTMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS departments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  hospital_id UUID NOT NULL REFERENCES hospitals(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  head_of_department VARCHAR(255),
  contact_extension VARCHAR(50),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 6. DOCTOR PROFILES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctor_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  medical_registration_number VARCHAR(100) UNIQUE NOT NULL,
  qualification VARCHAR(255) NOT NULL,
  specialisation VARCHAR(150) NOT NULL,
  experience_years INT DEFAULT 0,
  consultation_fee INT DEFAULT 300,
  online_consultation_fee INT DEFAULT 300,
  about TEXT,
  profile_photo_url TEXT,
  consultation_modes consultation_mode[] DEFAULT ARRAY['in_person', 'online']::consultation_mode[],
  primary_hospital_id UUID REFERENCES hospitals(id) ON DELETE SET NULL,
  primary_clinic_id UUID REFERENCES clinics(id) ON DELETE SET NULL,
  verification_status verification_status DEFAULT 'pending',
  verified_at TIMESTAMPTZ,
  verification_notes TEXT,
  supporting_documents TEXT[],
  rating NUMERIC(2,1) DEFAULT 4.8,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- ----------------------------------------------------------------------------
-- 7. DOCTOR CLINICS & AFFILIATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctor_clinics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  doctor_id UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  clinic_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
  hospital_id UUID REFERENCES hospitals(id) ON DELETE CASCADE,
  department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
  schedule JSONB, -- days of week, time slots
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 8. DOCTOR AVAILABILITY CALENDAR
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctor_availability (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  doctor_id UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  mode consultation_mode NOT NULL,
  slot_duration_minutes INT DEFAULT 15,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 9. APPOINTMENTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_code VARCHAR(30) UNIQUE NOT NULL, -- e.g. DHANV-2026-8921
  patient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  clinic_id UUID REFERENCES clinics(id) ON DELETE SET NULL,
  hospital_id UUID REFERENCES hospitals(id) ON DELETE SET NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  mode consultation_mode NOT NULL,
  token_number INT,
  symptoms TEXT,
  status appointment_status DEFAULT 'booked',
  qr_code_hash VARCHAR(255) NOT NULL,
  consultation_fee INT NOT NULL DEFAULT 300,
  payment_status VARCHAR(50) DEFAULT 'unpaid',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 10. APPOINTMENT EVENTS & AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS appointment_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  actor_user_id UUID REFERENCES users(id),
  actor_role user_role NOT NULL,
  event_type VARCHAR(100) NOT NULL, -- 'booked', 'qr_scanned', 'manual_checked_in', 'consultation_started', 'consultation_ended', 'patient_confirmed', 'cancelled'
  event_details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 11. VISIT VERIFICATIONS (Separate Clinic & Patient Confirmations)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS visit_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id UUID UNIQUE NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  clinic_verified BOOLEAN DEFAULT FALSE,
  clinic_verified_at TIMESTAMPTZ,
  clinic_verified_by UUID REFERENCES users(id),
  clinic_verification_method VARCHAR(50), -- 'qr_scan', 'manual_code', 'api_webhook'
  patient_confirmed BOOLEAN DEFAULT FALSE,
  patient_confirmed_at TIMESTAMPTZ,
  patient_feedback_rating INT CHECK (patient_feedback_rating BETWEEN 1 AND 5),
  patient_feedback_comments TEXT,
  is_cross_verified BOOLEAN GENERATED ALWAYS AS (clinic_verified AND patient_confirmed) STORED,
  cross_verified_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 12. ONLINE CONSULTATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS online_consultations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id UUID UNIQUE NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  room_id VARCHAR(100) UNIQUE NOT NULL,
  patient_joined_at TIMESTAMPTZ,
  doctor_joined_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  duration_seconds INT DEFAULT 0,
  connection_quality VARCHAR(50),
  call_status VARCHAR(50) DEFAULT 'waiting', -- 'waiting', 'in_progress', 'completed', 'missed'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 13. PRESCRIPTIONS & CONSULTATION NOTES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS prescriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  appointment_id UUID NOT NULL REFERENCES appointments(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  diagnosis TEXT NOT NULL,
  clinical_notes TEXT,
  medicines JSONB NOT NULL, -- [{ name, dosage, frequency, duration, instructions }]
  lab_tests_recommended TEXT[],
  diet_lifestyle_advice TEXT,
  follow_up_date DATE,
  issued_at TIMESTAMPTZ DEFAULT NOW(),
  digital_signature_hash VARCHAR(255)
);

-- ----------------------------------------------------------------------------
-- 14. MEDICAL RECORDS (HEALTH LOCKER)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS medical_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  category medical_record_category NOT NULL,
  record_date DATE NOT NULL,
  file_url TEXT NOT NULL,
  file_type VARCHAR(50),
  file_size_kb INT,
  facility_name VARCHAR(255),
  doctor_name VARCHAR(255),
  notes TEXT,
  is_abha_synced BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 15. RECORD SHARING CONSENT
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS consent_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES doctor_profiles(id) ON DELETE CASCADE,
  granted_at TIMESTAMPTZ DEFAULT NOW(),
  expires_at TIMESTAMPTZ,
  is_revoked BOOLEAN DEFAULT FALSE,
  revoked_at TIMESTAMPTZ,
  records_access_scope TEXT DEFAULT 'all' -- 'all', 'last_30_days', 'specific_records'
);

-- ----------------------------------------------------------------------------
-- 16. EMERGENCY REQUESTS (SOS)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS emergency_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_code VARCHAR(30) UNIQUE NOT NULL, -- e.g. SOS-2026-9041
  requester_name VARCHAR(255),
  requester_phone VARCHAR(50),
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  location_address TEXT,
  emergency_type VARCHAR(100) DEFAULT 'Accident / Trauma',
  status emergency_status DEFAULT 'active',
  nearest_hospital_id UUID REFERENCES hospitals(id) ON DELETE SET NULL,
  nearest_clinic_id UUID REFERENCES clinics(id) ON DELETE SET NULL,
  dispatched_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 17. API INTEGRATIONS (FOR CLINICS/HOSPITALS METHOD 2)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS api_integrations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clinic_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
  hospital_id UUID REFERENCES hospitals(id) ON DELETE CASCADE,
  client_name VARCHAR(150) NOT NULL,
  api_key_prefix VARCHAR(10) NOT NULL,
  api_key_hash VARCHAR(255) NOT NULL,
  webhook_url TEXT,
  webhook_secret VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  permissions TEXT[] DEFAULT ARRAY['appointments:read', 'appointments:checkin', 'appointments:complete'],
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 18. API EVENT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS api_event_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  api_integration_id UUID REFERENCES api_integrations(id) ON DELETE SET NULL,
  endpoint VARCHAR(255) NOT NULL,
  http_method VARCHAR(10) NOT NULL,
  request_payload JSONB,
  response_status INT NOT NULL,
  response_payload JSONB,
  ip_address VARCHAR(50),
  duration_ms INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 19. NOTIFICATIONS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  link_url TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 20. AUDIT LOGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_role VARCHAR(50),
  action VARCHAR(100) NOT NULL,
  resource_type VARCHAR(100) NOT NULL,
  resource_id VARCHAR(100),
  details JSONB,
  ip_address VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- INDEXES FOR MAXIMUM QUERY EFFICIENCY
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_hospitals_location ON hospitals(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_hospitals_verification ON hospitals(verification_status);
CREATE INDEX IF NOT EXISTS idx_clinics_location ON clinics(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_clinics_verification ON clinics(verification_status);
CREATE INDEX IF NOT EXISTS idx_doctor_profiles_specialisation ON doctor_profiles(specialisation);
CREATE INDEX IF NOT EXISTS idx_doctor_profiles_verification ON doctor_profiles(verification_status);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_emergency_requests_status ON emergency_requests(status);
