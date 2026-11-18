// ============================================================================
// DHANVANTRI PLATFORM — MASTER TYPE DEFINITIONS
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
  | 'prescription'
  | 'lab_report'
  | 'radiology'
  | 'discharge_summary'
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
  patient_confirmed?: boolean;
  patient_confirmed_at?: string;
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

export interface MedicalRecord {
  id: string;
  patient_id: string;
  title: string;
  category: MedicalRecordCategory;
  record_date: string;
  file_url: string;
  file_type: string;
  file_size_kb: number;
  facility_name?: string;
  doctor_name?: string;
  notes?: string;
  is_abha_synced: boolean;
  shared_with_doctors?: string[];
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
