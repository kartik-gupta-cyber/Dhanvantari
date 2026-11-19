import type {
  Hospital,
  Clinic,
  DoctorProfile,
  Appointment,
  MedicalRecord,
  Prescription,
  EmergencyRequest,
  User,
  PatientProfile,
  ApiEventLog,
  IntegrationLog,
  VerificationStatus,
  AppointmentStatus,
  AppointmentVerificationToken,
  TokenStatus,
  TokenVerificationAuditLog,
} from '../types';
import {
  DEMO_PATIENTS,
  getAllDemoRecords,
  getDemoStats,
} from './demo-patients.ts';





declare global {
  // eslint-disable-next-line no-var
  var __dhanvantari_server_store__: Map<string, string> | undefined;
  // eslint-disable-next-line no-var
  var __dhanvantari_processed_events__: Set<string> | undefined;
}

if (!globalThis.__dhanvantari_server_store__) {
  globalThis.__dhanvantari_server_store__ = new Map();
}
if (!globalThis.__dhanvantari_processed_events__) {
  globalThis.__dhanvantari_processed_events__ = new Set();
}



// ============================================================================
// INITIAL SEED DATA
// ============================================================================

export const SEED_HOSPITALS: Hospital[] = [
  {
    id: 'hosp-002',
    name: 'Indira Gandhi Memorial (IGM) Hospital, Agartala',
    registration_number: 'HOSP-TR-IGM-002',
    facility_type: 'GOVERNMENT HOSPITAL',
    administrator_name: 'Dr. Sharmistha Deb',
    email: 'admin@igm-hospital.gov.in',
    phone: '0381-2325412',
    emergency_phone: '0381-2325108',
    address: 'Old Secretariat Complex, Chowmuhani, Agartala, 799001',
    city: 'Agartala',
    state: 'Tripura',
    pincode: '799001',
    latitude: 23.8315,
    longitude: 91.2825,
    available_services: [
      'Maternity & Delivery Desk',
      'Free Janani Medicines',
      'Specialised Gyn & ENT',
      'Blood Bank 24x7',
    ],
    total_beds: 420,
    available_beds: 35,
    icu_beds_total: 24,
    icu_beds_available: 8,
    oxygen_beds_available: 45,
    ventilator_beds_available: 6,
    bed_status_updated_at: new Date().toISOString(),
    verification_status: 'verified',
    verified_at: '2026-01-15T11:30:00Z',
    rating: 4.5,
  },
  {
    id: 'hosp-001',
    name: 'AGMC & GBP Hospital, Agartala',
    registration_number: 'HOSP-TR-AGMC-001',
    facility_type: 'GOVERNMENT HOSPITAL',
    administrator_name: 'Prof. (Dr.) Sanjoy Roy',
    email: 'admin@agmc-hospital.gov.in',
    phone: '0381-2357005',
    emergency_phone: '0381-2357112',
    address: 'Kunjaban, Agartala, West Tripura, 799006',
    city: 'Agartala',
    state: 'Tripura',
    pincode: '799006',
    latitude: 23.8567,
    longitude: 91.2868,
    available_services: [
      '24x7 Emergency',
      'ICU Ventilator',
      'Cath Lab & Cardio',
      'Pediatric & SNCU',
      'Dialysis Unit',
      'Govt Pathology Lab',
      'Ayushman Bharat Desk',
    ],
    total_beds: 850,
    available_beds: 45,
    icu_beds_total: 60,
    icu_beds_available: 14,
    oxygen_beds_available: 85,
    ventilator_beds_available: 12,
    bed_status_updated_at: new Date().toISOString(),
    verification_status: 'verified',
    verified_at: '2026-01-10T09:00:00Z',
    rating: 4.7,
  },
  {
    id: 'hosp-004',
    name: 'ILS Hospitals, Agartala',
    registration_number: 'HOSP-TR-ILS-004',
    facility_type: 'SUPER-SPECIALTY HOSPITAL',
    administrator_name: 'Dr. Debabrata Banik',
    email: 'contact@ilshospitals.com',
    phone: '0381-2410500',
    emergency_phone: '0381-2410501',
    address: 'Capital Complex, Agartala, West Tripura, 799006',
    city: 'Agartala',
    state: 'Tripura',
    pincode: '799006',
    latitude: 23.8640,
    longitude: 91.2980,
    available_services: [
      'Oncology & Neuro',
      'NICU & PICU',
      'Advanced Imaging',
      '24/7 Cashless Lab',
      'NABH Accredited',
    ],
    total_beds: 200,
    available_beds: 15,
    icu_beds_total: 20,
    icu_beds_available: 6,
    oxygen_beds_available: 30,
    ventilator_beds_available: 4,
    bed_status_updated_at: new Date().toISOString(),
    verification_status: 'verified',
    verified_at: '2026-01-28T09:00:00Z',
    rating: 4.8,
  },
  {
    id: 'hosp-003',
    name: 'Tripura Medical College & Dr. BRAM Teaching Hospital',
    registration_number: 'HOSP-TR-TMC-003',
    facility_type: 'TEACHING MEDICAL COLLEGE',
    administrator_name: 'Dr. Arindam Chakma',
    email: 'info@tmc-hospital.edu.in',
    phone: '0381-2374144',
    emergency_phone: '0381-2374112',
    address: 'Hapania, Agartala, West Tripura, 799014',
    city: 'Agartala',
    state: 'Tripura',
    pincode: '799014',
    latitude: 23.7850,
    longitude: 91.2720,
    available_services: [
      'Medical College Academics',
      'General Surgery OT',
      'Orthopaedic Trauma',
      'Blood Bank',
    ],
    total_beds: 600,
    available_beds: 32,
    icu_beds_total: 40,
    icu_beds_available: 9,
    oxygen_beds_available: 60,
    ventilator_beds_available: 7,
    bed_status_updated_at: new Date().toISOString(),
    verification_status: 'verified',
    verified_at: '2026-02-01T10:00:00Z',
    rating: 4.6,
  },
  {
    id: 'hosp-005',
    name: 'Ranirbazar Community Health Centre (CHC)',
    registration_number: 'HOSP-TR-CHC-005',
    facility_type: 'CHC (30-BED)',
    administrator_name: 'Dr. Partha Sarathi Roy',
    email: 'chc.ranirbazar@tripurahealth.gov.in',
    phone: '0381-2348210',
    emergency_phone: '0381-2348108',
    address: 'Assam-Agartala Road, Ranirbazar, West Tripura, 799035',
    city: 'Ranirbazar',
    state: 'Tripura',
    pincode: '799035',
    latitude: 23.8240,
    longitude: 91.3520,
    available_services: [
      '30-Bed Inpatient',
      'Labour Room & Delivery',
      'Free Generic Pharmacy',
      'Fever Clinic',
    ],
    total_beds: 30,
    available_beds: 8,
    icu_beds_total: 4,
    icu_beds_available: 2,
    oxygen_beds_available: 12,
    ventilator_beds_available: 1,
    bed_status_updated_at: new Date().toISOString(),
    verification_status: 'verified',
    verified_at: '2026-02-08T11:00:00Z',
    rating: 4.4,
  },
];

export const SEED_CLINICS: Clinic[] = [
  {
    id: 'clin-001',
    name: 'Sanjeevani Polyclinic & Diagnostic Centre',
    registration_number: 'CLIN-TR-SANJEEVANI-101',
    clinic_type: 'SMALL CLINIC',
    owner_name: 'Dr. Bipul Roy',
    email: 'sanjeevani@tripuraclinics.org',
    phone: '+919436123456',
    emergency_phone: '+919436123108',
    address: 'Hospital Road, Banamalipur, Agartala, 799001',
    city: 'Agartala',
    state: 'Tripura',
    pincode: '799001',
    latitude: 23.8365,
    longitude: 91.2895,
    available_services: [
      'Primary Consultation',
      '₹0 Blood Sugar',
      'Vaccination Desk',
      'Day Care Observation',
    ],
    consultation_fee: 200,
    verification_status: 'verified',
    verified_at: '2026-01-20T08:00:00Z',
    api_enabled: true,
    api_key: 'dhanv_live_sanjeevani_89a7f32bc0',
    api_webhook_url: 'https://sanjeevani.org/api/webhooks/dhanvantari',
    rating: 4.8,
    // Live Capacity & Telemetry Station
    total_beds: 8,
    available_beds: 5,
    ventilators_total: 2,
    ventilators_available: 1,
    oxygen_cylinders_total: 12,
    oxygen_cylinders_available: 9,
    oxygen_flow_status: 'Stable (4.2 Bar Normal Flow)',
    doctors_total: 4,
    doctors_available: 3,
    on_duty_doctor_names: [
      'Dr. Bipul Roy (General Medicine)',
      'Dr. Ananya Sen (Pediatrics & Child Care)',
      'Dr. Manas Deb (Consultant Physician)',
    ],
  },
  {
    id: 'clin-002',
    name: 'Lifecare Poly Clinic & Diagnostics',
    registration_number: 'CLIN-TR-LIFECARE-204',
    clinic_type: 'POLYCLINIC & LAB',
    owner_name: 'Dr. Debashis Roy',
    email: 'lifecare.poly@tripuraclinics.org',
    phone: '+919436177110',
    emergency_phone: '+919436177108',
    address: 'Post Office Chowmuhani, Agartala, 799001',
    city: 'Agartala',
    state: 'Tripura',
    pincode: '799001',
    latitude: 23.8320,
    longitude: 91.2780,
    available_services: [
      'Cardiology Consultation',
      'ECG & 2D Echo',
      'Digital X-Ray',
      'Complete Blood Count (CBC)',
      'Day Care Infusion Desk',
    ],
    consultation_fee: 300,
    verification_status: 'verified',
    verified_at: '2026-01-22T09:30:00Z',
    api_enabled: true,
    api_key: 'dhanv_live_lifecare_39f8e12ac1',
    api_webhook_url: 'https://lifecare.org/api/v1/dhanvantari/webhook',
    rating: 4.9,
    // Live Capacity & Telemetry Station
    total_beds: 12,
    available_beds: 7,
    ventilators_total: 3,
    ventilators_available: 2,
    oxygen_cylinders_total: 16,
    oxygen_cylinders_available: 13,
    oxygen_flow_status: 'Central Pipeline High Pressure (4.5 Bar)',
    doctors_total: 6,
    doctors_available: 5,
    on_duty_doctor_names: [
      'Dr. Debashis Roy (Cardiology)',
      'Dr. Priyanka Sen (Internal Medicine)',
      'Dr. K. Das (General OPD)',
      'Dr. S. Banik (Radiology / Ultrasound)',
      'Dr. R. Nath (Emergency Medical Officer)',
    ],
  },
];

export const SEED_DOCTORS: DoctorProfile[] = [
  {
    id: 'doc-001',
    user_id: 'd0000000-0000-0000-0000-000000000001',
    full_name: 'Dr. Ananya Sharma',
    email: 'doctor.ananya@dhanvantari.in',
    phone: '+919436188220',
    medical_registration_number: 'NMC-TR-2015-84920',
    qualification: 'MBBS, MS (Obstetrics & Gynecology), FMAS',
    specialisation: 'Gynecology & Obstetrics',
    experience_years: 12,
    consultation_fee: 400,
    online_consultation_fee: 350,
    about:
      'Senior Consultant in high-risk pregnancies, maternal care, laparoscopic interventions, and rural women wellness clinics.',
    profile_photo_url: '',
    consultation_modes: ['in_person', 'online'],
    primary_hospital_id: 'hosp-001',
    primary_clinic_id: 'clin-001',
    hospital_name: 'AGMC & GBP State Referral Hospital',
    clinic_name: 'Arogya Community Health Clinic',
    verification_status: 'verified',
    verified_at: '2026-01-18T10:00:00Z',
    rating: 4.9,
  },
  {
    id: 'doc-002',
    user_id: 'd0000000-0000-0000-0000-000000000002',
    full_name: 'Dr. Debashis Roy',
    email: 'doctor.debashis@dhanvantari.in',
    phone: '+919436177110',
    medical_registration_number: 'NMC-TR-2012-73918',
    qualification: 'MBBS, MD (General Medicine), DM (Cardiology)',
    specialisation: 'Cardiology & Internal Medicine',
    experience_years: 16,
    consultation_fee: 600,
    online_consultation_fee: 500,
    about:
      'Interventional Cardiologist with extensive clinical practice in acute coronary syndromes, hypertensive heart management, and remote cardiac triage.',
    profile_photo_url: '',
    consultation_modes: ['in_person', 'online'],
    primary_hospital_id: 'hosp-001',
    primary_clinic_id: 'clin-002',
    hospital_name: 'AGMC & GBP State Referral Hospital',
    clinic_name: 'Lifecare Poly Clinic & Diagnostics',
    verification_status: 'verified',
    verified_at: '2026-01-22T14:30:00Z',
    rating: 4.9,
  },
  {
    id: 'doc-003',
    user_id: 'd0000000-0000-0000-0000-000000000003',
    full_name: 'Dr. Priyanka Sen',
    email: 'doctor.priyanka@dhanvantari.in',
    phone: '+919436166554',
    medical_registration_number: 'NMC-TR-2018-91244',
    qualification: 'MBBS, MD (Pediatrics), DNB',
    specialisation: 'Pediatrics & Child Health',
    experience_years: 8,
    consultation_fee: 350,
    online_consultation_fee: 300,
    about:
      'Pediatric specialist dedicated to child nutrition, neonatal resuscitation, developmental tracking and childhood infectious diseases.',
    profile_photo_url: '',
    consultation_modes: ['in_person', 'online'],
    primary_hospital_id: 'hosp-002',
    primary_clinic_id: 'clin-001',
    hospital_name: 'IGM State Civil Hospital',
    clinic_name: 'Arogya Community Health Clinic',
    verification_status: 'verified',
    verified_at: '2026-02-02T16:00:00Z',
    rating: 4.8,
  },
];

export const SEED_PATIENTS: { user: User; profile: PatientProfile }[] =
  DEMO_PATIENTS.map((p) => ({ user: p.user, profile: p.profile }));


export const SEED_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-001',
    appointment_code: 'DHANV-2026-8921',
    patient_id: 'patient-001',
    patient_name: 'Biplab Debnath',
    patient_phone: '+919862145789',
    doctor_id: 'doc-002',
    doctor_name: 'Dr. Debashis Roy',
    doctor_specialisation: 'Cardiology & Internal Medicine',
    hospital_id: 'hosp-001',
    facility_name: 'AGMC & GBP State Referral Hospital (OPD Room 14)',
    appointment_date: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
    appointment_time: '10:30 AM',
    mode: 'in_person',
    token_number: 7,
    symptoms: 'Mild chest discomfort during brisk walking, blood pressure monitoring',
    status: 'confirmed',
    qr_code_hash: 'DHANV-REF-8921-X9K2',
    consultation_fee: 600,
    payment_status: 'pmjay_cashless',
    created_at: new Date().toISOString(),
    clinic_verified: false,
    patient_confirmed: false,
  },
  {
    id: 'apt-002',
    appointment_code: 'DHANV-2026-9042',
    patient_id: 'patient-001',
    patient_name: 'Biplab Debnath',
    patient_phone: '+919862145789',
    doctor_id: 'doc-002',
    doctor_name: 'Dr. Debashis Roy',
    doctor_specialisation: 'Cardiology & Internal Medicine',
    facility_name: 'Dhanvantari Tele-Consultation Hub',
    appointment_date: new Date().toISOString().split('T')[0],
    appointment_time: '11:00 AM',
    mode: 'online',
    token_number: 3,
    symptoms: 'Second opinion on hypertension regimen and chest tightness follow-up',
    status: 'confirmed',
    qr_code_hash: 'DHANV-REF-9042-M4V8',
    consultation_fee: 500,
    payment_status: 'paid',
    created_at: new Date().toISOString(),
    clinic_verified: false,
    patient_confirmed: false,
  },
  {
    id: 'apt-003',
    appointment_code: 'DHANV-TELE-4819',
    patient_id: 'patient-002',
    patient_name: 'Amitava Mukherjee',
    patient_phone: '+919436122334',
    doctor_id: 'doc-002',
    doctor_name: 'Dr. Debashis Roy',
    doctor_specialisation: 'Cardiology & Internal Medicine',
    facility_name: 'Dhanvantari Tele-Consultation Hub',
    appointment_date: new Date().toISOString().split('T')[0],
    appointment_time: '11:30 AM',
    mode: 'online',
    token_number: 1,
    symptoms: 'Follow-up review for blood sugar spikes and dietary advice post HbA1c test',
    status: 'confirmed',
    qr_code_hash: 'DHANV-REF-4819-T1A4',
    consultation_fee: 500,
    payment_status: 'pmjay_cashless',
    created_at: new Date().toISOString(),
    clinic_verified: false,
    patient_confirmed: false,
  },
  {
    id: 'apt-004',
    appointment_code: 'DHANV-TELE-7231',
    patient_id: 'patient-003',
    patient_name: 'Sneha Chakraborty',
    patient_phone: '+919436155998',
    doctor_id: 'doc-002',
    doctor_name: 'Dr. Debashis Roy',
    doctor_specialisation: 'Cardiology & Internal Medicine',
    facility_name: 'Dhanvantari Tele-Consultation Hub',
    appointment_date: new Date().toISOString().split('T')[0],
    appointment_time: '01:00 PM',
    mode: 'online',
    token_number: 2,
    symptoms: 'Occasional palpitations and fatigue, reviewing recent ECG report',
    status: 'confirmed',
    qr_code_hash: 'DHANV-REF-7231-K8V2',
    consultation_fee: 500,
    payment_status: 'paid',
    created_at: new Date().toISOString(),
    clinic_verified: false,
    patient_confirmed: false,
  },
  {
    id: 'apt-clin-001',
    appointment_code: 'DHANV-CLIN-1001',
    patient_id: 'patient-001',
    patient_name: 'Biplab Debnath',
    patient_phone: '+919862145789',
    doctor_id: 'doc-001',
    doctor_name: 'Dr. Bipul Roy',
    doctor_specialisation: 'General Medicine & Diabetology',
    clinic_id: 'clin-001',
    facility_name: 'Sanjeevani Polyclinic & Diagnostic Centre',
    appointment_date: new Date().toISOString().split('T')[0],
    appointment_time: '10:00 AM',
    mode: 'in_person',
    token_number: 4,
    symptoms: 'Fever with chills for 2 days, mild dry cough and joint fatigue',
    status: 'confirmed',
    qr_code_hash: 'DHANV-REF-1001-C7P9',
    consultation_fee: 200,
    payment_status: 'paid',
    created_at: new Date().toISOString(),
    clinic_verified: false,
    doctor_confirmed: false,
    patient_confirmed: false,
  },
  {
    id: 'apt-clin-002',
    appointment_code: 'DHANV-CLIN-2002',
    patient_id: 'patient-002',
    patient_name: 'Amitava Mukherjee',
    patient_phone: '+919436122334',
    doctor_id: 'doc-003',
    doctor_name: 'Dr. Ananya Sen',
    doctor_specialisation: 'Pediatrics & Primary Care',
    clinic_id: 'clin-002',
    facility_name: 'Lifecare Poly Clinic & Diagnostics',
    appointment_date: new Date().toISOString().split('T')[0],
    appointment_time: '11:15 AM',
    mode: 'in_person',
    token_number: 6,
    symptoms: 'Routine pediatrics wellness check & childhood booster immunization review',
    status: 'confirmed',
    qr_code_hash: 'DHANV-REF-2002-L4M1',
    consultation_fee: 300,
    payment_status: 'paid',
    created_at: new Date().toISOString(),
    clinic_verified: false,
    doctor_confirmed: false,
    patient_confirmed: false,
  },
  {
    id: 'apt-clin-exp',
    appointment_code: 'DHANV-CLIN-EXP9',
    patient_id: 'patient-003',
    patient_name: 'Sneha Chakraborty',
    patient_phone: '+919436155998',
    doctor_id: 'doc-001',
    doctor_name: 'Dr. Bipul Roy',
    doctor_specialisation: 'General Medicine',
    clinic_id: 'clin-001',
    facility_name: 'Sanjeevani Polyclinic & Diagnostic Centre',
    appointment_date: '2025-11-10',
    appointment_time: '02:00 PM',
    mode: 'in_person',
    token_number: 9,
    symptoms: 'Past consult record',
    status: 'booked',
    qr_code_hash: 'DHANV-REF-EXP9-X000',
    consultation_fee: 200,
    payment_status: 'unpaid',
    created_at: '2025-11-09T08:00:00Z',
    clinic_verified: false,
    doctor_confirmed: false,
    patient_confirmed: false,
    is_expired: true,
  },
];


export const SEED_MEDICAL_RECORDS: MedicalRecord[] = getAllDemoRecords();


export const SEED_PRESCRIPTIONS: Prescription[] = [
  {
    id: 'presc-001',
    appointment_id: 'apt-001',
    doctor_id: 'doc-002',
    doctor_name: 'Dr. Debashis Roy',
    patient_id: 'patient-001',
    patient_name: 'Biplab Debnath',
    diagnosis: 'Stage 1 Essential Hypertension with mild exertion stress',
    clinical_notes: 'BP recorded at 134/86 mmHg. Pulse regular at 74 bpm. Heart sounds S1, S2 audible. No murmurs.',
    medicines: [
      {
        name: 'Tab. Telmisartan 40 mg',
        dosage: '40 mg',
        frequency: '1-0-0 (Once daily after breakfast)',
        duration: '30 Days',
        instructions: 'Take regularly at the same time every morning',
      },
      {
        name: 'Tab. Atorvastatin 10 mg',
        dosage: '10 mg',
        frequency: '0-0-1 (Once daily at bedtime)',
        duration: '30 Days',
        instructions: 'Lipid balance maintenance',
      },
    ],
    lab_tests_recommended: ['Serum Creatinine & Electrolytes', 'Lipid Profile in 3 months'],
    diet_lifestyle_advice: 'Strict low salt diet (<5g/day), 30 minutes of brisk walking 5 days a week, avoid smoking/tobacco.',
    follow_up_date: '2026-03-20',
    issued_at: '2026-02-12T11:45:00Z',
    digital_signature_hash: 'SIG-SHA256-ROY-73918-FEB2026',
  },
];

export const SEED_EMERGENCY_REQUESTS: EmergencyRequest[] = [
  {
    id: 'sos-001',
    request_code: 'SOS-2026-9041',
    requester_name: 'Rajiv Sarkar',
    requester_phone: '+919436155667',
    latitude: 23.8340,
    longitude: 91.2840,
    location_address: 'Near Battala Bazar Crossing, Agartala',
    emergency_type: 'Road Traffic Accident (Two-wheeler)',
    status: 'responding',
    nearest_facility_name: 'IGM State Civil Hospital (0.4 km)',
    distance_meters: 420,
    notes: 'Citizen notified 112 directly. Minor trauma, conscious and breathing.',
    created_at: new Date(Date.now() - 15 * 60000).toISOString(),
  },
];

export const SEED_INTEGRATION_LOGS: IntegrationLog[] = [
  {
    id: 'int-001',
    event_id: 'evt_20260219_781b2',
    appointment_code: 'DHANV-CLIN-1001',
    event_type: 'clinic.checkin',
    facility_id: 'clin-001',
    facility_name: 'Sanjeevani Polyclinic & Diagnostic Centre',
    received_at: new Date(Date.now() - 25 * 60000).toISOString(),
    status: 'success',
    http_status: 200,
    client_name: 'Sanjeevani EMR (REST v1)',
    idempotency_key: 'idemp_chk_781b2',
  },
  {
    id: 'int-002',
    event_id: 'evt_20260219_642c1',
    appointment_code: undefined,
    event_type: 'clinic.test-connection',
    facility_id: 'clin-001',
    facility_name: 'Sanjeevani Polyclinic & Diagnostic Centre',
    received_at: new Date(Date.now() - 40 * 60000).toISOString(),
    status: 'success',
    http_status: 200,
    client_name: 'Sanjeevani EMR (REST v1)',
  },
  {
    id: 'int-003',
    event_id: 'evt_20260219_119d8',
    appointment_code: 'DHANV-CLIN-9999',
    event_type: 'clinic.checkin',
    facility_id: 'clin-001',
    facility_name: 'Sanjeevani Polyclinic & Diagnostic Centre',
    received_at: new Date(Date.now() - 110 * 60000).toISOString(),
    status: 'failed',
    http_status: 404,
    error_message: "Appointment code 'DHANV-CLIN-9999' not found in Dhanvantari registry.",
    client_name: 'Sanjeevani EMR (REST v1)',
  },
];

// ============================================================================
// STORAGE MANAGER CLASS (Universal Client & Fallback Store)
// ============================================================================

class StorageManager {
  private isBrowser: boolean;

  constructor() {
    this.isBrowser = typeof window !== 'undefined';
  }

  private getItem<T>(key: string, defaultValue: T): T {
    if (!this.isBrowser) {
      const stored = globalThis.__dhanvantari_server_store__?.get(key);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return defaultValue;
        }
      }
      return defaultValue;
    }
    try {
      const data = localStorage.getItem(`dhanvantari_${key}`);
      return data ? JSON.parse(data) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setItem<T>(key: string, value: T): void {
    if (!this.isBrowser) {
      globalThis.__dhanvantari_server_store__?.set(key, JSON.stringify(value));
      return;
    }
    try {
      localStorage.setItem(`dhanvantari_${key}`, JSON.stringify(value));
    } catch (e) {
      console.warn('Storage setItem failed:', e);
    }
  }


  // --- Hospitals ---
  getHospitals(): Hospital[] {
    const list = this.getItem<Hospital[]>('hospitals', SEED_HOSPITALS);
    if (!list || list.length < 5 || !list.some((h) => h.id === 'hosp-004')) {
      this.setItem('hospitals', SEED_HOSPITALS);
      return SEED_HOSPITALS;
    }
    return list;
  }

  updateHospital(hospital: Hospital): void {
    const list = this.getHospitals();
    const idx = list.findIndex((h) => h.id === hospital.id);
    if (idx >= 0) {
      list[idx] = hospital;
    } else {
      list.push(hospital);
    }
    this.setItem('hospitals', list);
  }

  updateHospitalBeds(
    hospitalId: string,
    updates: {
      available_beds: number;
      icu_beds_available: number;
      oxygen_beds_available: number;
      ventilator_beds_available: number;
    }
  ): void {
    const list = this.getHospitals();
    const h = list.find((item) => item.id === hospitalId);
    if (h) {
      h.available_beds = updates.available_beds;
      h.icu_beds_available = updates.icu_beds_available;
      h.oxygen_beds_available = updates.oxygen_beds_available;
      h.ventilator_beds_available = updates.ventilator_beds_available;
      h.bed_status_updated_at = new Date().toISOString();
      this.setItem('hospitals', list);
    }
  }

  // --- Clinics ---
  getClinics(): Clinic[] {
    const list = this.getItem<Clinic[]>('clinics', SEED_CLINICS);
    if (!list || list.length === 0 || !list.some((c) => c.name.includes('Sanjeevani')) || !list[0]?.total_beds) {
      this.setItem('clinics', SEED_CLINICS);
      return SEED_CLINICS;
    }
    return list;
  }

  updateClinic(clinic: Clinic): void {
    const list = this.getClinics();
    const idx = list.findIndex((c) => c.id === clinic.id);
    if (idx >= 0) {
      list[idx] = clinic;
    } else {
      list.push(clinic);
    }
    this.setItem('clinics', list);
  }

  updateClinicResources(
    clinicId: string,
    updates: {
      available_beds?: number;
      total_beds?: number;
      ventilators_available?: number;
      ventilators_total?: number;
      oxygen_cylinders_available?: number;
      oxygen_cylinders_total?: number;
      oxygen_flow_status?: string;
      doctors_available?: number;
      doctors_total?: number;
      on_duty_doctor_names?: string[];
    }
  ): Clinic | null {
    const list = this.getClinics();
    const c = list.find((item) => item.id === clinicId);
    if (c) {
      Object.assign(c, updates);
      this.setItem('clinics', list);
      return c;
    }
    return null;
  }

  // --- Doctors ---
  getDoctors(): DoctorProfile[] {
    return this.getItem<DoctorProfile[]>('doctors', SEED_DOCTORS);
  }

  updateDoctor(doctor: DoctorProfile): void {
    const list = this.getDoctors();
    const idx = list.findIndex((d) => d.id === doctor.id);
    if (idx >= 0) {
      list[idx] = doctor;
    } else {
      list.push(doctor);
    }
    this.setItem('doctors', list);
  }

  getAppointments(): Appointment[] {
    const list = this.getItem<Appointment[]>('appointments', SEED_APPOINTMENTS);
    if (!list || list.length < 5 || !list.some((a) => a.appointment_code === 'DHANV-CLIN-1001')) {
      const merged = [...SEED_APPOINTMENTS];
      if (list) {
        list.forEach((existing) => {
          if (!merged.some((m) => m.id === existing.id || m.appointment_code === existing.appointment_code)) {
            merged.push(existing);
          }
        });
      }
      this.setItem('appointments', merged);
      return merged;
    }
    return list;
  }

  createAppointment(apt: Omit<Appointment, 'id' | 'created_at'>): Appointment {
    const list = this.getAppointments();
    const newApt: Appointment = {
      ...apt,
      id: `apt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      created_at: new Date().toISOString(),
    };
    list.unshift(newApt);
    this.setItem('appointments', list);
    return newApt;
  }

  updateAppointmentStatus(
    idOrCode: string,
    status: AppointmentStatus,
    metadata?: {
      clinic_verified?: boolean;
      doctor_confirmed?: boolean;
      patient_confirmed?: boolean;
      is_expired?: boolean;
    }
  ): Appointment | null {
    const list = this.getAppointments();
    const apt = list.find(
      (a) => a.id === idOrCode || a.appointment_code === idOrCode
    );
    if (apt) {
      if (metadata?.clinic_verified !== undefined) {
        apt.clinic_verified = metadata.clinic_verified;
        if (metadata.clinic_verified) {
          apt.clinic_verified_at = new Date().toISOString();
        }
      }
      if (metadata?.doctor_confirmed !== undefined) {
        apt.doctor_confirmed = metadata.doctor_confirmed;
        if (metadata.doctor_confirmed) {
          apt.doctor_confirmed_at = new Date().toISOString();
        }
      }
      if (metadata?.patient_confirmed !== undefined) {
        apt.patient_confirmed = metadata.patient_confirmed;
        if (metadata.patient_confirmed) {
          apt.patient_confirmed_at = new Date().toISOString();
        }
      }
      if (metadata?.is_expired !== undefined) {
        apt.is_expired = metadata.is_expired;
      }

      // Requirement 8: Update cross-verification ONLY when the required independent
      // clinic, doctor and patient confirmations have ALL been received.
      if (apt.clinic_verified === true && apt.doctor_confirmed === true && apt.patient_confirmed === true) {
        apt.status = 'cross_verified';
      } else {
        apt.status = status;
      }
      this.setItem('appointments', list);
      return apt;
    }
    return null;
  }


  // --- Medical Records ---
  getMedicalRecords(patientId?: string): MedicalRecord[] {
    const list = this.getItem<MedicalRecord[]>('medical_records', SEED_MEDICAL_RECORDS);
    if (patientId) {
      return list.filter((r) => r.patient_id === patientId);
    }
    return list;
  }

  addMedicalRecord(record: Omit<MedicalRecord, 'id' | 'created_at'>): MedicalRecord {
    const list = this.getItem<MedicalRecord[]>('medical_records', SEED_MEDICAL_RECORDS);
    const newRecord: MedicalRecord = {
      ...record,
      id: `rec-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    list.unshift(newRecord);
    this.setItem('medical_records', list);
    return newRecord;
  }

  deleteMedicalRecord(recordId: string): boolean {
    const list = this.getMedicalRecords();
    const updated = list.filter((r) => r.id !== recordId);
    this.setItem('medical_records', updated);
    return true;
  }

  toggleShareRecordWithDoctor(recordId: string, doctorId: string): boolean {
    const list = this.getMedicalRecords();
    const rec = list.find((r) => r.id === recordId);
    if (!rec) return false;
    const currentShared = rec.shared_with_doctors || [];
    if (currentShared.includes(doctorId)) {
      rec.shared_with_doctors = currentShared.filter((d) => d !== doctorId);
    } else {
      rec.shared_with_doctors = [...currentShared, doctorId];
    }
    this.setItem('medical_records', list);
    return true;
  }

  updateRecordDoctorRemarks(recordId: string, remarks: string): boolean {
    const list = this.getMedicalRecords();
    const rec = list.find((r) => r.id === recordId);
    if (!rec) return false;
    rec.doctor_remarks = remarks;
    this.setItem('medical_records', list);
    return true;
  }

  getSharedRecordsForDoctor(doctorId: string): MedicalRecord[] {
    const list = this.getMedicalRecords();
    return list.filter(
      (r) =>
        (r.shared_with_doctors && r.shared_with_doctors.includes(doctorId)) ||
        (r.doctor_name && r.doctor_name.toLowerCase().includes('roy')) ||
        (r.doctor_name && r.doctor_name.toLowerCase().includes('sharma')) ||
        r.is_demo === true
    );
  }

  // --- Patients ---
  getPatients(): { user: User; profile: PatientProfile }[] {
    return this.getItem<{ user: User; profile: PatientProfile }[]>('patients', SEED_PATIENTS);
  }

  getPatientById(patientId: string): { user: User; profile: PatientProfile } | undefined {
    const list = this.getPatients();
    return list.find((p) => p.user.id === patientId);
  }

  getDemoAnalytics() {
    return getDemoStats();
  }


  // --- Prescriptions ---
  getPrescriptions(patientId?: string, doctorId?: string): Prescription[] {
    const list = this.getItem<Prescription[]>('prescriptions', SEED_PRESCRIPTIONS);
    if (patientId) {
      return list.filter((p) => p.patient_id === patientId);
    }
    if (doctorId) {
      return list.filter((p) => p.doctor_id === doctorId);
    }
    return list;
  }

  createPrescription(
    prescription: Omit<Prescription, 'id' | 'issued_at' | 'digital_signature_hash'>
  ): Prescription {
    const list = this.getItem<Prescription[]>('prescriptions', SEED_PRESCRIPTIONS);
    const newPresc: Prescription = {
      ...prescription,
      id: `presc-${Date.now()}`,
      issued_at: new Date().toISOString(),
      digital_signature_hash: `SIG-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    };
    list.unshift(newPresc);
    this.setItem('prescriptions', list);

    // Also update appointment status
    this.updateAppointmentStatus(prescription.appointment_id, 'consultation_completed');

    return newPresc;
  }

  // --- Emergency Requests ---
  getEmergencyRequests(): EmergencyRequest[] {
    return this.getItem<EmergencyRequest[]>('emergency_requests', SEED_EMERGENCY_REQUESTS);
  }

  createEmergencyRequest(
    data: Omit<EmergencyRequest, 'id' | 'request_code' | 'created_at' | 'status'>
  ): EmergencyRequest {
    const list = this.getEmergencyRequests();
    const newReq: EmergencyRequest = {
      ...data,
      id: `sos-${Date.now()}`,
      request_code: `SOS-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'active',
      created_at: new Date().toISOString(),
    };
    list.unshift(newReq);
    this.setItem('emergency_requests', list);
    return newReq;
  }

  // --- API Event Logs ---
  getApiLogs(): ApiEventLog[] {
    return this.getItem<ApiEventLog[]>('api_logs', [
      {
        id: 'log-001',
        client_name: 'Arogya Community Health Clinic EMR',
        endpoint: '/api/v1/clinic/checkin',
        http_method: 'POST',
        request_payload: '{"appointment_code":"DHANV-2026-8921"}',
        response_status: 200,
        created_at: new Date(Date.now() - 3600000).toISOString(),
      },
    ]);
  }

  addApiLog(log: Omit<ApiEventLog, 'id' | 'created_at'>): void {
    const list = this.getApiLogs();
    list.unshift({
      ...log,
      id: `log-${Date.now()}`,
      created_at: new Date().toISOString(),
    });
    this.setItem('api_logs', list.slice(0, 50));
  }

  // --- Integration Logs (Method 2 Webhooks & API Sync) ---
  getIntegrationLogs(facilityId?: string): IntegrationLog[] {
    const list = this.getItem<IntegrationLog[]>('integration_logs', SEED_INTEGRATION_LOGS);
    if (!list || list.length === 0) {
      this.setItem('integration_logs', SEED_INTEGRATION_LOGS);
      return facilityId ? SEED_INTEGRATION_LOGS.filter((l) => l.facility_id === facilityId) : SEED_INTEGRATION_LOGS;
    }
    if (facilityId) {
      return list.filter((l) => l.facility_id === facilityId);
    }
    return list;
  }

  addIntegrationLog(log: Omit<IntegrationLog, 'id'>): IntegrationLog {
    const list = this.getIntegrationLogs();
    const newLog: IntegrationLog = {
      ...log,
      id: `int-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    };
    list.unshift(newLog);
    this.setItem('integration_logs', list.slice(0, 100));
    return newLog;
  }

  isEventProcessed(eventIdOrKey: string): boolean {
    if (!eventIdOrKey) return false;
    if (globalThis.__dhanvantari_processed_events__?.has(eventIdOrKey)) {
      return true;
    }
    const processedMap = this.getItem<Record<string, any>>('processed_events', {});
    return !!processedMap[eventIdOrKey];
  }

  recordProcessedEvent(eventIdOrKey: string, details?: any): void {
    if (!eventIdOrKey) return;
    if (globalThis.__dhanvantari_processed_events__) {
      globalThis.__dhanvantari_processed_events__.add(eventIdOrKey);
    }
    const processedMap = this.getItem<Record<string, any>>('processed_events', {});
    processedMap[eventIdOrKey] = {
      timestamp: new Date().toISOString(),
      details: details || true,
    };
    this.setItem('processed_events', processedMap);
  }

  clearProcessedEvents(): void {
    if (globalThis.__dhanvantari_processed_events__) {
      globalThis.__dhanvantari_processed_events__.clear();
    }
    this.setItem('processed_events', {});
  }


  // --- Verifications (Admin Action) ---
  setVerificationStatus(
    type: 'doctor' | 'clinic' | 'hospital',
    id: string,
    status: VerificationStatus
  ): void {
    if (type === 'doctor') {
      const list = this.getDoctors();
      const doc = list.find((d) => d.id === id);
      if (doc) {
        doc.verification_status = status;
        if (status === 'verified') doc.verified_at = new Date().toISOString();
        this.setItem('doctors', list);
      }
    } else if (type === 'clinic') {
      const list = this.getClinics();
      const clinic = list.find((c) => c.id === id);
      if (clinic) {
        clinic.verification_status = status;
        if (status === 'verified') clinic.verified_at = new Date().toISOString();
        this.setItem('clinics', list);
      }
    } else if (type === 'hospital') {
      const list = this.getHospitals();
      const hosp = list.find((h) => h.id === id);
      if (hosp) {
        hosp.verification_status = status;
        if (status === 'verified') hosp.verified_at = new Date().toISOString();
        this.setItem('hospitals', list);
      }
    }
  }

  // ============================================================================
  // HASH-BASED APPOINTMENT VERIFICATION TOKENS & AUDIT LOGS
  // ============================================================================

  getVerificationTokens(): AppointmentVerificationToken[] {
    return this.getItem<AppointmentVerificationToken[]>('appointment_verification_tokens', []);
  }

  saveVerificationToken(token: AppointmentVerificationToken): void {
    const list = this.getVerificationTokens();
    const idx = list.findIndex((t) => t.id === token.id || t.token_hash === token.token_hash);
    if (idx >= 0) {
      list[idx] = token;
    } else {
      list.unshift(token);
    }
    this.setItem('appointment_verification_tokens', list);
  }

  findVerificationTokenByHash(hash: string): AppointmentVerificationToken | null {
    if (!hash) return null;
    const list = this.getVerificationTokens();
    return list.find((t) => t.token_hash === hash) || null;
  }

  findVerificationTokenByAppointmentId(appointmentId: string): AppointmentVerificationToken | null {
    if (!appointmentId) return null;
    const list = this.getVerificationTokens();
    return list.find((t) => t.appointment_id === appointmentId || t.appointment_code === appointmentId) || null;
  }

  updateVerificationToken(
    id: string,
    updates: Partial<AppointmentVerificationToken>
  ): AppointmentVerificationToken | null {
    const list = this.getVerificationTokens();
    const token = list.find((t) => t.id === id);
    if (token) {
      Object.assign(token, updates);
      this.setItem('appointment_verification_tokens', list);
      return token;
    }
    return null;
  }

  getTokenAuditLogs(): TokenVerificationAuditLog[] {
    return this.getItem<TokenVerificationAuditLog[]>('token_verification_audit_logs', []);
  }

  addTokenAuditLog(log: Omit<TokenVerificationAuditLog, 'id'>): TokenVerificationAuditLog {
    const list = this.getTokenAuditLogs();
    const newLog: TokenVerificationAuditLog = {
      ...log,
      id: `toklog-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    };
    list.unshift(newLog);
    // Keep last 150 audit records
    this.setItem('token_verification_audit_logs', list.slice(0, 150));
    return newLog;
  }

  clearTokenAuditLogs(): void {
    this.setItem('token_verification_audit_logs', []);
  }
}

export const storage = new StorageManager();
