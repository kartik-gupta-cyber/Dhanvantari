import {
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
  VerificationStatus,
  AppointmentStatus,
} from '@/types';

// ============================================================================
// INITIAL SEED DATA
// ============================================================================

export const SEED_HOSPITALS: Hospital[] = [
  {
    id: 'hosp-001',
    name: 'AGMC & GBP State Referral Hospital',
    registration_number: 'HOSP-TR-AGMC-001',
    facility_type: 'Medical College & Referral Hospital',
    administrator_name: 'Prof. (Dr.) Sanjoy Roy',
    email: 'admin@agmc-hospital.gov.in',
    phone: '0381-2357005',
    emergency_phone: '0381-2357112',
    address: 'Kunjaban, Agartala, West Tripura',
    city: 'Agartala',
    state: 'Tripura',
    pincode: '799006',
    latitude: 23.8567,
    longitude: 91.2868,
    available_services: [
      '24x7 Emergency / Trauma',
      'ICU & CCU',
      'Super-Speciality Surgery',
      'Cardiology & Cath Lab',
      'Hemodialysis',
      'Pediatric ICU',
      'Blood Bank',
      'CT Scan & MRI',
      'PM-JAY Cashless',
    ],
    total_beds: 850,
    available_beds: 142,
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
    id: 'hosp-002',
    name: 'IGM State Civil Hospital',
    registration_number: 'HOSP-TR-IGM-002',
    facility_type: 'Government Civil Hospital',
    administrator_name: 'Dr. Sharmistha Deb',
    email: 'admin@igm-hospital.gov.in',
    phone: '0381-2325412',
    emergency_phone: '0381-2325108',
    address: 'Chowrangee, Central Road, Agartala',
    city: 'Agartala',
    state: 'Tripura',
    pincode: '799001',
    latitude: 23.8315,
    longitude: 91.2825,
    available_services: [
      '24x7 Emergency',
      'Maternity & Neonatal Care (SNCU)',
      'General OPD',
      'Digital X-Ray & Ultrasound',
      'Ayushman PM-JAY Helpdesk',
      'Free Pharmacy',
    ],
    total_beds: 420,
    available_beds: 68,
    icu_beds_total: 24,
    icu_beds_available: 6,
    oxygen_beds_available: 45,
    ventilator_beds_available: 4,
    bed_status_updated_at: new Date().toISOString(),
    verification_status: 'verified',
    verified_at: '2026-01-15T11:30:00Z',
    rating: 4.5,
  },
  {
    id: 'hosp-003',
    name: 'Tripura Medical College & Dr. BRAM Hospital',
    registration_number: 'HOSP-TR-TMC-003',
    facility_type: 'Medical College Hospital',
    administrator_name: 'Dr. Arindam Chakma',
    email: 'info@tmc-hospital.edu.in',
    phone: '0381-2374144',
    emergency_phone: '0381-2374112',
    address: 'Hapania, Agartala, West Tripura',
    city: 'Agartala',
    state: 'Tripura',
    pincode: '799014',
    latitude: 23.7850,
    longitude: 91.2720,
    available_services: [
      '24x7 Emergency',
      'Trauma Care',
      'Nephrology & Dialysis',
      'Orthopedics',
      'Neurology',
      'Blood Bank',
      'PM-JAY Empanelled',
    ],
    total_beds: 600,
    available_beds: 110,
    icu_beds_total: 40,
    icu_beds_available: 9,
    oxygen_beds_available: 60,
    ventilator_beds_available: 7,
    bed_status_updated_at: new Date().toISOString(),
    verification_status: 'verified',
    verified_at: '2026-02-01T10:00:00Z',
    rating: 4.6,
  },
];

export const SEED_CLINICS: Clinic[] = [
  {
    id: 'clin-001',
    name: 'Arogya Community Health Clinic',
    registration_number: 'CLIN-TR-AROGYA-101',
    clinic_type: 'Primary Health Centre (PHC)',
    owner_name: 'Dr. Bipul Roy',
    email: 'clinic@arogya.org',
    phone: '+919436123456',
    emergency_phone: '+919436123108',
    address: 'Banamalipur, Near Old Motor Stand, Agartala',
    city: 'Agartala',
    state: 'Tripura',
    pincode: '799001',
    latitude: 23.8360,
    longitude: 91.2890,
    available_services: [
      'General OPD',
      'Vaccination',
      'Basic Diagnostics & Blood Sugar',
      'Minor Wound Dressing',
      'Mother & Child Wellness',
    ],
    consultation_fee: 150,
    verification_status: 'verified',
    verified_at: '2026-01-20T08:00:00Z',
    api_enabled: true,
    api_key: 'dhanv_live_arogya_89a7f32bc0',
    api_webhook_url: 'https://arogya-clinic.org/api/webhooks/dhanvantari',
    rating: 4.6,
  },
  {
    id: 'clin-002',
    name: 'Lifecare Poly Clinic & Diagnostics',
    registration_number: 'CLIN-TR-LIFECARE-102',
    clinic_type: 'Poly Clinic & Diagnostics',
    owner_name: 'Dr. Meenakshi Das',
    email: 'lifecare@clinic.org',
    phone: '+919436129876',
    emergency_phone: '+919436129112',
    address: 'Dhaleswar Road No. 4, Agartala',
    city: 'Agartala',
    state: 'Tripura',
    pincode: '799007',
    latitude: 23.8410,
    longitude: 91.2950,
    available_services: [
      'Specialist Consultations',
      'Pathology Lab (NABL)',
      'ECG & Holter',
      'Ultrasound Color Doppler',
      'Pharmacy',
    ],
    consultation_fee: 350,
    verification_status: 'verified',
    verified_at: '2026-02-05T14:00:00Z',
    api_enabled: true,
    api_key: 'dhanv_live_lifecare_41e9c81ad2',
    api_webhook_url: '',
    rating: 4.8,
  },
  {
    id: 'clin-003',
    name: 'Seva Gram Rural Health Sub-Centre',
    registration_number: 'CLIN-TR-SEVA-103',
    clinic_type: 'Rural Health Centre',
    owner_name: 'Dr. Kamaljit Debbarma',
    email: 'sevagram@tripurahealth.gov.in',
    phone: '+919436111222',
    emergency_phone: '+919436111102',
    address: 'Jirania Block, Old Agartala',
    city: 'Jirania',
    state: 'Tripura',
    pincode: '799045',
    latitude: 23.8240,
    longitude: 91.3520,
    available_services: [
      'Primary First Aid',
      'Maternal Antenatal Checkups',
      'Malaria & Dengue Screening',
      'Routine Immunization',
      'Tele-Consultation Access',
    ],
    consultation_fee: 50,
    verification_status: 'verified',
    verified_at: '2026-02-12T10:00:00Z',
    api_enabled: false,
    rating: 4.5,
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

export const SEED_PATIENTS: { user: User; profile: PatientProfile }[] = [
  {
    user: {
      id: 'patient-001',
      email: 'patient.biplab@dhanvantari.in',
      phone: '+919862145789',
      role: 'patient',
      full_name: 'Biplab Debnath',
      is_active: true,
      email_verified: true,
      created_at: '2026-01-05T10:00:00Z',
    },
    profile: {
      id: 'profile-001',
      user_id: 'patient-001',
      dob: '1988-06-14',
      gender: 'Male',
      blood_group: 'B+ Positive',
      abha_id: '94-8201-9482-1029',
      pmjay_id: 'TR-PMJAY-8492019',
      address: 'House #24, Near Ramnagar Post Office, Road No 2',
      city: 'Agartala',
      state: 'Tripura',
      pincode: '799002',
      emergency_contact_name: 'Smt. Anita Debnath (Spouse)',
      emergency_contact_phone: '+919862145790',
      allergies: ['Penicillin', 'Sulfa drugs'],
      chronic_conditions: ['Mild Essential Hypertension'],
    },
  },
];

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
    doctor_id: 'doc-001',
    doctor_name: 'Dr. Ananya Sharma',
    doctor_specialisation: 'Gynecology & Obstetrics',
    clinic_id: 'clin-001',
    facility_name: 'Dhanvantari Tele-Consultation Room',
    appointment_date: new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0],
    appointment_time: '02:00 PM',
    mode: 'online',
    token_number: 3,
    symptoms: 'Second opinion on maternal wellness and family health regimen',
    status: 'booked',
    qr_code_hash: 'DHANV-REF-9042-M4V8',
    consultation_fee: 350,
    payment_status: 'paid',
    created_at: new Date().toISOString(),
    clinic_verified: false,
    patient_confirmed: false,
  },
];

export const SEED_MEDICAL_RECORDS: MedicalRecord[] = [
  {
    id: 'rec-001',
    patient_id: 'patient-001',
    title: 'Complete Blood Count (CBC) & Lipid Profile',
    category: 'lab_report',
    record_date: '2026-02-10',
    file_url: '/sample-reports/cbc_report.pdf',
    file_type: 'application/pdf',
    file_size_kb: 420,
    facility_name: 'Lifecare Poly Clinic NABL Lab',
    doctor_name: 'Dr. Debashis Roy',
    notes: 'Total Cholesterol 184 mg/dL (Normal), Hb 14.2 g/dL. No abnormalities found.',
    is_abha_synced: true,
    shared_with_doctors: ['doc-001', 'doc-002'],
    created_at: '2026-02-10T11:00:00Z',
  },
  {
    id: 'rec-002',
    patient_id: 'patient-001',
    title: 'Chest X-Ray (PA View) & Resting ECG Report',
    category: 'radiology',
    record_date: '2026-01-25',
    file_url: '/sample-reports/xray_ecg.pdf',
    file_type: 'application/pdf',
    file_size_kb: 1250,
    facility_name: 'AGMC & GBP State Referral Hospital',
    doctor_name: 'Dr. Debashis Roy',
    notes: 'Normal sinus rhythm, heart size normal, no pulmonary opacities.',
    is_abha_synced: true,
    shared_with_doctors: ['doc-002'],
    created_at: '2026-01-25T15:30:00Z',
  },
  {
    id: 'rec-003',
    patient_id: 'patient-001',
    title: 'Digital Prescription: Telmisartan 40mg',
    category: 'prescription',
    record_date: '2026-01-12',
    file_url: '/sample-reports/prescription_jan.pdf',
    file_type: 'application/pdf',
    file_size_kb: 180,
    facility_name: 'Arogya Community Health Clinic',
    doctor_name: 'Dr. Debashis Roy',
    notes: 'Advised daily morning BP check and reduced sodium intake.',
    is_abha_synced: true,
    shared_with_doctors: ['doc-002'],
    created_at: '2026-01-12T10:15:00Z',
  },
];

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

// ============================================================================
// STORAGE MANAGER CLASS (Universal Client & Fallback Store)
// ============================================================================

class StorageManager {
  private isBrowser: boolean;

  constructor() {
    this.isBrowser = typeof window !== 'undefined';
  }

  private getItem<T>(key: string, defaultValue: T): T {
    if (!this.isBrowser) return defaultValue;
    try {
      const data = localStorage.getItem(`dhanvantari_${key}`);
      return data ? JSON.parse(data) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setItem<T>(key: string, value: T): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(`dhanvantari_${key}`, JSON.stringify(value));
    } catch (e) {
      console.warn('Storage setItem failed:', e);
    }
  }

  // --- Hospitals ---
  getHospitals(): Hospital[] {
    return this.getItem<Hospital[]>('hospitals', SEED_HOSPITALS);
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
    return this.getItem<Clinic[]>('clinics', SEED_CLINICS);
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

  // --- Appointments ---
  getAppointments(): Appointment[] {
    return this.getItem<Appointment[]>('appointments', SEED_APPOINTMENTS);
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
    metadata?: { clinic_verified?: boolean; patient_confirmed?: boolean }
  ): Appointment | null {
    const list = this.getAppointments();
    const apt = list.find(
      (a) => a.id === idOrCode || a.appointment_code === idOrCode
    );
    if (apt) {
      apt.status = status;
      if (metadata?.clinic_verified !== undefined) {
        apt.clinic_verified = metadata.clinic_verified;
        apt.clinic_verified_at = new Date().toISOString();
      }
      if (metadata?.patient_confirmed !== undefined) {
        apt.patient_confirmed = metadata.patient_confirmed;
        apt.patient_confirmed_at = new Date().toISOString();
      }
      if (apt.clinic_verified && apt.patient_confirmed) {
        apt.status = 'cross_verified';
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
}

export const storage = new StorageManager();
