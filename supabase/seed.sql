-- ============================================================================
-- DHANVANTARI PLATFORM — MASTER SEED DATA
-- Pre-populates Super Admin, Hospitals, Clinics, Doctors, Patients & Facilities
-- Coordinates centered in Tripura / Northeast region for realistic demo
-- ============================================================================

-- 1. SUPER ADMIN USER
INSERT INTO users (id, email, phone, password_hash, role, full_name, is_active, email_verified)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'admin@dhanvantari.gov.in',
  '+919876543210',
  'dhanvantari@admin2026',
  'admin',
  'Dr. Rajeshwar Sharma (State Health Director)',
  true,
  true
) ON CONFLICT (email) DO NOTHING;

-- 2. HOSPITALS
INSERT INTO users (id, email, phone, password_hash, role, full_name, is_active, email_verified)
VALUES 
(
  'h0000000-0000-0000-0000-000000000001',
  'admin@agmc-hospital.gov.in',
  '0381-2357005',
  'hospital@123',
  'hospital',
  'AGMC & GBP State Referral Hospital',
  true,
  true
),
(
  'h0000000-0000-0000-0000-000000000002',
  'admin@igm-hospital.gov.in',
  '0381-2325412',
  'hospital@123',
  'hospital',
  'IGM State Civil Hospital',
  true,
  true
) ON CONFLICT (email) DO NOTHING;

INSERT INTO hospitals (
  id, user_id, name, registration_number, facility_type, administrator_name, 
  email, phone, emergency_phone, address, city, state, pincode, 
  latitude, longitude, available_services, total_beds, available_beds, 
  icu_beds_total, icu_beds_available, oxygen_beds_available, ventilator_beds_available, 
  verification_status, verified_at, rating
) VALUES 
(
  'h1000000-0000-0000-0000-000000000001',
  'h0000000-0000-0000-0000-000000000001',
  'AGMC & GBP State Referral Hospital',
  'HOSP-TR-AGMC-001',
  'Medical College & Referral Hospital',
  'Prof. (Dr.) Sanjoy Roy',
  'admin@agmc-hospital.gov.in',
  '0381-2357005',
  '0381-2357112',
  'Kunjaban, Agartala, West Tripura',
  'Agartala',
  'Tripura',
  '799006',
  23.8567,
  91.2868,
  ARRAY['24x7 Emergency / Trauma', 'ICU & CCU', 'Super-Speciality Surgery', 'Cardiology & Cath Lab', 'Hemodialysis', 'Pediatric ICU', 'Blood Bank', 'CT Scan & MRI', 'PM-JAY Cashless'],
  850,
  142,
  60,
  14,
  85,
  12,
  'verified',
  NOW(),
  4.7
),
(
  'h1000000-0000-0000-0000-000000000002',
  'h0000000-0000-0000-0000-000000000002',
  'IGM State Civil Hospital',
  'HOSP-TR-IGM-002',
  'Government Civil Hospital',
  'Dr. Sharmistha Deb',
  'admin@igm-hospital.gov.in',
  '0381-2325412',
  '0381-2325108',
  'Chowrangee, Central Road, Agartala',
  'Agartala',
  'Tripura',
  '799001',
  23.8315,
  91.2825,
  ARRAY['24x7 Emergency', 'Maternity & Neonatal Care (SNCU)', 'General OPD', 'Digital X-Ray & Ultrasound', 'Ayushman PM-JAY Helpdesk', 'Free Pharmacy'],
  420,
  68,
  24,
  6,
  45,
  4,
  'verified',
  NOW(),
  4.5
) ON CONFLICT (registration_number) DO NOTHING;

-- 3. CLINICS
INSERT INTO users (id, email, phone, password_hash, role, full_name, is_active, email_verified)
VALUES 
(
  'c0000000-0000-0000-0000-000000000001',
  'clinic@arogya.org',
  '+919436123456',
  'clinic@123',
  'clinic',
  'Arogya Community Health Clinic',
  true,
  true
),
(
  'c0000000-0000-0000-0000-000000000002',
  'lifecare@clinic.org',
  '+919436129876',
  'clinic@123',
  'clinic',
  'Lifecare Poly Clinic & Diagnostics',
  true,
  true
) ON CONFLICT (email) DO NOTHING;

INSERT INTO clinics (
  id, user_id, name, registration_number, clinic_type, owner_name, 
  email, phone, emergency_phone, address, city, state, pincode, 
  latitude, longitude, available_services, consultation_fee, 
  verification_status, verified_at, api_enabled, rating
) VALUES 
(
  'c1000000-0000-0000-0000-000000000001',
  'c0000000-0000-0000-0000-000000000001',
  'Arogya Community Health Clinic',
  'CLIN-TR-AROGYA-101',
  'Primary Health Centre (PHC)',
  'Dr. Bipul Roy',
  'clinic@arogya.org',
  '+919436123456',
  '+919436123108',
  'Banamalipur, Near Old Motor Stand, Agartala',
  'Agartala',
  'Tripura',
  '799001',
  23.8360,
  91.2890,
  ARRAY['General OPD', 'Vaccination', 'Basic Diagnostics & Blood Sugar', 'Minor Wound Dressing', 'Mother & Child Wellness'],
  150,
  'verified',
  NOW(),
  true,
  4.6
),
(
  'c1000000-0000-0000-0000-000000000002',
  'c0000000-0000-0000-0000-000000000002',
  'Lifecare Poly Clinic & Diagnostics',
  'CLIN-TR-LIFECARE-102',
  'Poly Clinic & Diagnostics',
  'Dr. Meenakshi Das',
  'lifecare@clinic.org',
  '+919436129876',
  '+919436129112',
  'Dhaleswar Road No. 4, Agartala',
  'Agartala',
  'Tripura',
  '799007',
  23.8410,
  91.2950,
  ARRAY['Specialist Consultations', 'Pathology Lab (NABL)', 'ECG & Holter', 'Ultrasound Color Doppler', 'Pharmacy'],
  350,
  'verified',
  NOW(),
  true,
  4.8
) ON CONFLICT (registration_number) DO NOTHING;

-- 4. DOCTORS
INSERT INTO users (id, email, phone, password_hash, role, full_name, is_active, email_verified)
VALUES 
(
  'd0000000-0000-0000-0000-000000000001',
  'doctor.ananya@dhanvantari.in',
  '+919436188220',
  'doctor@123',
  'doctor',
  'Dr. Ananya Sharma',
  true,
  true
),
(
  'd0000000-0000-0000-0000-000000000002',
  'doctor.debashis@dhanvantari.in',
  '+919436177110',
  'doctor@123',
  'doctor',
  'Dr. Debashis Roy',
  true,
  true
),
(
  'd0000000-0000-0000-0000-000000000003',
  'doctor.priyanka@dhanvantari.in',
  '+919436166554',
  'doctor@123',
  'doctor',
  'Dr. Priyanka Sen',
  true,
  true
) ON CONFLICT (email) DO NOTHING;

INSERT INTO doctor_profiles (
  id, user_id, medical_registration_number, qualification, specialisation, 
  experience_years, consultation_fee, online_consultation_fee, about, 
  consultation_modes, primary_hospital_id, primary_clinic_id, verification_status, verified_at, rating
) VALUES 
(
  'd1000000-0000-0000-0000-000000000001',
  'd0000000-0000-0000-0000-000000000001',
  'NMC-TR-2015-84920',
  'MBBS, MS (Obstetrics & Gynecology), FMAS',
  'Gynecology & Obstetrics',
  12,
  400,
  350,
  'Specialist in high-risk pregnancies, maternal health, laparoscopic surgeries and women wellness across rural and urban centers.',
  ARRAY['in_person', 'online']::consultation_mode[],
  'h1000000-0000-0000-0000-000000000001',
  'c1000000-0000-0000-0000-000000000001',
  'verified',
  NOW(),
  4.9
),
(
  'd1000000-0000-0000-0000-000000000002',
  'd0000000-0000-0000-0000-000000000002',
  'NMC-TR-2012-73918',
  'MBBS, MD (General Medicine), DM (Cardiology)',
  'Cardiology & Internal Medicine',
  16,
  600,
  500,
  'Senior Consultant Interventional Cardiologist. Expertise in hypertensive heart diseases, angiography, pacemakers, and preventive cardiac wellness.',
  ARRAY['in_person', 'online']::consultation_mode[],
  'h1000000-0000-0000-0000-000000000001',
  'c1000000-0000-0000-0000-000000000002',
  'verified',
  NOW(),
  4.9
),
(
  'd1000000-0000-0000-0000-000000000003',
  'd0000000-0000-0000-0000-000000000003',
  'NMC-TR-2018-91244',
  'MBBS, MD (Pediatrics), DNB',
  'Pediatrics & Child Health',
  8,
  350,
  300,
  'Dedicated pediatrician with experience in child nutrition, neonatal resuscitation, developmental milestones and routine vaccinations.',
  ARRAY['in_person', 'online']::consultation_mode[],
  'h1000000-0000-0000-0000-000000000002',
  'c1000000-0000-0000-0000-000000000001',
  'verified',
  NOW(),
  4.8
) ON CONFLICT (medical_registration_number) DO NOTHING;

-- 5. DEMO PATIENT
INSERT INTO users (id, email, phone, password_hash, role, full_name, is_active, email_verified)
VALUES (
  'p0000000-0000-0000-0000-000000000001',
  'patient.biplab@dhanvantari.in',
  '+919862145789',
  'patient@123',
  'patient',
  'Biplab Debnath',
  true,
  true
) ON CONFLICT (email) DO NOTHING;

INSERT INTO patient_profiles (
  id, user_id, dob, gender, blood_group, abha_id, pmjay_id, 
  address, city, state, pincode, emergency_contact_name, emergency_contact_phone, 
  allergies, chronic_conditions
) VALUES (
  'p1000000-0000-0000-0000-000000000001',
  'p0000000-0000-0000-0000-000000000001',
  '1988-06-14',
  'Male',
  'B+ Positive',
  '94-8201-9482-1029',
  'TR-PMJAY-8492019',
  'House #24, Near Ramnagar Post Office, Road No 2',
  'Agartala',
  'Tripura',
  '799002',
  'Smt. Anita Debnath (Spouse)',
  '+919862145790',
  ARRAY['Penicillin', 'Sulfa drugs'],
  ARRAY['Mild Essential Hypertension']
) ON CONFLICT (user_id) DO NOTHING;
