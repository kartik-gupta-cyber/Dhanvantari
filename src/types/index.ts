// ============================================================================
// DHANVANTARI PLATFORM — MASTER TYPE DEFINITIONS
// ============================================================================

export type UserRole = 'patient' | 'doctor' | 'clinic' | 'hospital' | 'admin';

export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'suspended';

export type ConsultationMode = 'in_person' | 'online';

export type AppointmentStatus =
  | 'booked'
  | 'confirmed'
  | 'awaiting_checkin'
  | 'clinic_checked_in'
  | 'consultation_in_progress'
  | 'consultation_completed'
  | 'patient_confirmed'
  | 'cross_verified'
  | 'cancelled';

export type MedicalRecordCategory =
  | 'cbc'
  | 'blood_sugar'
  | 'lipid_profile'
  | 'thyroid'
  | 'lft'
  | 'kft'
  | 'urine_routine'
  | 'vitamin_d'
  | 'vitamin_b12'
  | 'ecg'
  | 'xray'
  | 'ultrasound'
  | 'consultation'
  | 'prescription'
  | 'discharge_summary'
  | 'followup'
  | 'lab_report'
  | 'radiology'
  | 'vaccination'
  | 'other';

export type EmergencyStatus = 'active' | 'responding' | 'resolved' | 'cancelled';

export interface User {
  id: string;
  email: string;
  phone?: string;
  role: UserRole;
  full_name: string;
  is_active: boolean;
  email_verified: boolean;
  created_at: string;
}

export interface PatientProfile {
  id: string;
  user_id: string;
  dob?: string;
  gender?: string;
  blood_group?: string;
  abha_id?: string;
  pmjay_id?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  allergies?: string[];
  chronic_conditions?: string[];
}

export interface Hospital {
  id: string;
  user_id?: string;
  name: string;
  registration_number: string;
  facility_type: string;
  administrator_name: string;
  email: string;
  phone: string;
  emergency_phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  available_services: string[];
  total_beds: number;
  available_beds: number;
  icu_beds_total: number;
  icu_beds_available: number;
  oxygen_beds_available: number;
  ventilator_beds_available: number;
  bed_status_updated_at: string;
  verification_status: VerificationStatus;
  verified_at?: string;
  rating: number;
  api_enabled?: boolean;
  api_key?: string;
  api_webhook_url?: string;
}

export interface Clinic {
  id: string;
  user_id?: string;
  name: string;
  registration_number: string;
  clinic_type: string;
  owner_name: string;
  email: string;
  phone: string;
  emergency_phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  latitude: number;
  longitude: number;
  available_services: string[];
  consultation_fee: number;
  verification_status: VerificationStatus;
  verified_at?: string;
  api_enabled: boolean;
  api_key?: string;
  api_webhook_url?: string;
  rating: number;
  // Live Capacity & Telemetry
  total_beds?: number;
  available_beds?: number;
  ventilators_total?: number;
  ventilators_available?: number;
  oxygen_cylinders_total?: number;
  oxygen_cylinders_available?: number;
  oxygen_flow_status?: string;
  doctors_total?: number;
  doctors_available?: number;
  on_duty_doctor_names?: string[];
}

export interface DoctorProfile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  phone: string;
  medical_registration_number: string;
  qualification: string;
  specialisation: string;
  experience_years: number;
  consultation_fee: number;
  online_consultation_fee: number;
  about: string;
  profile_photo_url?: string;
  consultation_modes: ConsultationMode[];
  primary_hospital_id?: string;
  primary_clinic_id?: string;
  hospital_name?: string;
  clinic_name?: string;
  verification_status: VerificationStatus;
  verified_at?: string;
  rating: number;
}

export interface Appointment {
  id: string;
  appointment_code: string;
  patient_id: string;
  patient_name: string;
  patient_phone: string;
  doctor_id: string;
  doctor_name: string;
  doctor_specialisation: string;
  clinic_id?: string;
  hospital_id?: string;
  facility_name: string;
  appointment_date: string;
  appointment_time: string;
  mode: ConsultationMode;
  token_number: number;
  symptoms?: string;
  status: AppointmentStatus;
  qr_code_hash: string;
  consultation_fee: number;
  payment_status: 'paid' | 'unpaid' | 'pmjay_cashless';
  created_at: string;
  clinic_verified?: boolean;
  clinic_verified_at?: string;
  doctor_confirmed?: boolean;
  doctor_confirmed_at?: string;
  patient_confirmed?: boolean;
  patient_confirmed_at?: string;
  is_expired?: boolean;
}

export interface PrescriptionMedicine {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface Prescription {
  id: string;
  appointment_id: string;
  doctor_id: string;
  doctor_name: string;
  patient_id: string;
  patient_name: string;
  diagnosis: string;
  clinical_notes?: string;
  medicines: PrescriptionMedicine[];
  lab_tests_recommended?: string[];
  diet_lifestyle_advice?: string;
  follow_up_date?: string;
  issued_at: string;
  digital_signature_hash: string;
}

export interface TestParameter {
  name: string;
  result: string;
  unit: string;
  reference_range: string;
  status: 'normal' | 'high' | 'low' | 'abnormal';
}

export interface MedicalRecord {
  id: string;
  patient_id: string;
  patient_name?: string;
  patient_age_gender?: string;
  report_id?: string;
  title: string;
  category: MedicalRecordCategory;
  record_date: string;
  file_url: string;
  file_type: string;
  file_size_kb: number;
  facility_name?: string;
  sample_lab_name?: string;
  doctor_name?: string;
  notes?: string;
  is_abha_synced: boolean;
  is_demo?: boolean;
  demo_disclaimer?: string;
  test_parameters?: TestParameter[];
  findings?: string;
  impression?: string;
  doctor_remarks?: string;
  shared_with_doctors?: string[];
  document_name?: string;
  document_type?: string;
  file_path?: string;
  record_status?: 'verified' | 'uploaded' | 'shared';
  created_at: string;
}

export interface EmergencyRequest {
  id: string;
  request_code: string;
  requester_name: string;
  requester_phone: string;
  latitude: number;
  longitude: number;
  location_address: string;
  emergency_type: string;
  status: EmergencyStatus;
  nearest_facility_name?: string;
  distance_meters?: number;
  notes?: string;
  created_at: string;
}

export interface ApiEventLog {
  id: string;
  client_name: string;
  endpoint: string;
  http_method: string;
  request_payload?: string;
  response_status: number;
  created_at: string;
}

export interface IntegrationLog {
  id: string;
  event_id: string;
  appointment_code?: string;
  event_type: string;
  facility_id: string;
  facility_name: string;
  received_at: string;
  status: 'success' | 'failed' | 'duplicate';
  http_status: number;
  error_message?: string;
  idempotency_key?: string;
  client_name?: string;
  request_payload?: string;
  response_payload?: string;
}

export type TokenStatus = 'active' | 'consumed' | 'expired' | 'revoked';

export interface AppointmentVerificationToken {
  id: string;
  appointment_id: string;
  appointment_code?: string;
  clinic_id: string;
  token_hash: string;
  expires_at: string;
  consumed_at?: string | null;
  created_at: string;
  created_for: string;
  token_status: TokenStatus;
  consumed_by_staff_id?: string;
}

export interface TokenVerificationAuditLog {
  id: string;
  event_type:
    | 'verification_success'
    | 'invalid_token'
    | 'expired_token'
    | 'already_consumed'
    | 'wrong_clinic'
    | 'unauthenticated'
    | 'rate_limited';
  clinic_id?: string;
  clinic_name?: string;
  staff_id?: string;
  appointment_id?: string;
  appointment_code?: string;
  token_preview?: string; // e.g. "DHANV-****-K9X1" (Never raw token!)
  reason?: string;
  timestamp: string;
  ip_address?: string;
}


