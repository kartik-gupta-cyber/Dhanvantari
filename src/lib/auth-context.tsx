'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole, PatientProfile, DoctorProfile, Clinic, Hospital } from '@/types';
import { storage } from '@/lib/storage';

interface AuthContextType {
  user: User | null;
  role: UserRole | null;
  patientProfile: PatientProfile | null;
  doctorProfile: DoctorProfile | null;
  clinicProfile: Clinic | null;
  hospitalProfile: Hospital | null;
  isLoading: boolean;
  login: (email: string, passwordHash: string) => Promise<{ success: boolean; message?: string }>;
  quickDemoLogin: (role: UserRole) => void;
  logout: () => void;
  registerPatient: (data: any) => Promise<{ success: boolean; message?: string }>;
  registerDoctor: (data: any) => Promise<{ success: boolean; message?: string }>;
  registerClinic: (data: any) => Promise<{ success: boolean; message?: string }>;
  registerHospital: (data: any) => Promise<{ success: boolean; message?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [patientProfile, setPatientProfile] = useState<PatientProfile | null>(null);
  const [doctorProfile, setDoctorProfile] = useState<DoctorProfile | null>(null);
  const [clinicProfile, setClinicProfile] = useState<Clinic | null>(null);
  const [hospitalProfile, setHospitalProfile] = useState<Hospital | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('dhanvantari_auth_session');
      if (stored) {
        const session = JSON.parse(stored);
        setUser(session.user);
        setRole(session.user.role);
        setPatientProfile(session.patientProfile || null);
        setDoctorProfile(session.doctorProfile || null);
        setClinicProfile(session.clinicProfile || null);
        setHospitalProfile(session.hospitalProfile || null);
      } else {
        // Default to demo patient for smooth first-time evaluation
        quickDemoLogin('patient');
      }
    } catch {
      quickDemoLogin('patient');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveSession = (
    userData: User,
    profiles?: {
      patient?: PatientProfile | null;
      doctor?: DoctorProfile | null;
      clinic?: Clinic | null;
      hospital?: Hospital | null;
    }
  ) => {
    setUser(userData);
    setRole(userData.role);
    setPatientProfile(profiles?.patient || null);
    setDoctorProfile(profiles?.doctor || null);
    setClinicProfile(profiles?.clinic || null);
    setHospitalProfile(profiles?.hospital || null);

    localStorage.setItem(
      'dhanvantari_auth_session',
      JSON.stringify({
        user: userData,
        patientProfile: profiles?.patient || null,
        doctorProfile: profiles?.doctor || null,
        clinicProfile: profiles?.clinic || null,
        hospitalProfile: profiles?.hospital || null,
      })
    );
  };

  const quickDemoLogin = (targetRole: UserRole) => {
    if (targetRole === 'patient') {
      const patientUser: User = {
        id: 'patient-001',
        email: 'patient.biplab@dhanvantari.in',
        phone: '+919862145789',
        role: 'patient',
        full_name: 'Biplab Debnath',
        is_active: true,
        email_verified: true,
        created_at: '2026-01-05T10:00:00Z',
      };
      const patientProf: PatientProfile = {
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
      };
      saveSession(patientUser, { patient: patientProf });
    } else if (targetRole === 'doctor') {
      const doctors = storage.getDoctors();
      const doc = doctors[0];
      const docUser: User = {
        id: doc.user_id,
        email: doc.email,
        phone: doc.phone,
        role: 'doctor',
        full_name: doc.full_name,
        is_active: true,
        email_verified: true,
        created_at: '2026-01-10T10:00:00Z',
      };
      saveSession(docUser, { doctor: doc });
    } else if (targetRole === 'clinic') {
      const clinics = storage.getClinics();
      const clinic = clinics[0];
      const clinicUser: User = {
        id: clinic.id,
        email: clinic.email,
        phone: clinic.phone,
        role: 'clinic',
        full_name: clinic.name,
        is_active: true,
        email_verified: true,
        created_at: '2026-01-10T10:00:00Z',
      };
      saveSession(clinicUser, { clinic });
    } else if (targetRole === 'hospital') {
      const hospitals = storage.getHospitals();
      const hospital = hospitals[0];
      const hospitalUser: User = {
        id: hospital.id,
        email: hospital.email,
        phone: hospital.phone,
        role: 'hospital',
        full_name: hospital.name,
        is_active: true,
        email_verified: true,
        created_at: '2026-01-10T10:00:00Z',
      };
      saveSession(hospitalUser, { hospital });
    } else if (targetRole === 'admin') {
      const adminUser: User = {
        id: 'admin-001',
        email: 'admin@dhanvantari.gov.in',
        phone: '+919876543210',
        role: 'admin',
        full_name: 'Dr. Rajeshwar Sharma (State Health Director)',
        is_active: true,
        email_verified: true,
        created_at: '2026-01-01T00:00:00Z',
      };
      saveSession(adminUser);
    }
  };

  const login = async (email: string, passwordHash: string): Promise<{ success: boolean; message?: string }> => {
    // Normal email matching
    const emailNorm = email.trim().toLowerCase();

    // Check admin
    if (emailNorm === 'admin@dhanvantari.gov.in' || emailNorm.includes('admin')) {
      quickDemoLogin('admin');
      return { success: true };
    }

    // Check doctors
    const doctors = storage.getDoctors();
    const doc = doctors.find((d) => d.email.toLowerCase() === emailNorm);
    if (doc) {
      const docUser: User = {
        id: doc.user_id,
        email: doc.email,
        phone: doc.phone,
        role: 'doctor',
        full_name: doc.full_name,
        is_active: true,
        email_verified: true,
        created_at: new Date().toISOString(),
      };
      saveSession(docUser, { doctor: doc });
      return { success: true };
    }

    // Check hospitals
    const hospitals = storage.getHospitals();
    const hosp = hospitals.find((h) => h.email.toLowerCase() === emailNorm);
    if (hosp) {
      const hospUser: User = {
        id: hosp.id,
        email: hosp.email,
        phone: hosp.phone,
        role: 'hospital',
        full_name: hosp.name,
        is_active: true,
        email_verified: true,
        created_at: new Date().toISOString(),
      };
      saveSession(hospUser, { hospital: hosp });
      return { success: true };
    }

    // Check clinics
    const clinics = storage.getClinics();
    const cl = clinics.find((c) => c.email.toLowerCase() === emailNorm);
    if (cl) {
      const clUser: User = {
        id: cl.id,
        email: cl.email,
        phone: cl.phone,
        role: 'clinic',
        full_name: cl.name,
        is_active: true,
        email_verified: true,
        created_at: new Date().toISOString(),
      };
      saveSession(clUser, { clinic: cl });
      return { success: true };
    }

    // Otherwise treat as patient
    const patientUser: User = {
      id: `patient-${Date.now()}`,
      email: emailNorm,
      role: 'patient',
      full_name: emailNorm.split('@')[0].replace('.', ' ').toUpperCase(),
      is_active: true,
      email_verified: true,
      created_at: new Date().toISOString(),
    };
    const patientProf: PatientProfile = {
      id: `profile-${Date.now()}`,
      user_id: patientUser.id,
      dob: '1995-01-01',
      blood_group: 'O+ Positive',
      abha_id: `94-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
      pmjay_id: `TR-PMJAY-${Math.floor(1000000 + Math.random() * 9000000)}`,
      city: 'Agartala',
      state: 'Tripura',
    };
    saveSession(patientUser, { patient: patientProf });
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    setRole(null);
    setPatientProfile(null);
    setDoctorProfile(null);
    setClinicProfile(null);
    setHospitalProfile(null);
    localStorage.removeItem('dhanvantari_auth_session');
  };

  const registerPatient = async (data: any): Promise<{ success: boolean; message?: string }> => {
    const newUser: User = {
      id: `patient-${Date.now()}`,
      email: data.email,
      phone: data.phone,
      role: 'patient',
      full_name: data.full_name,
      is_active: true,
      email_verified: true,
      created_at: new Date().toISOString(),
    };

    const newProfile: PatientProfile = {
      id: `prof-${Date.now()}`,
      user_id: newUser.id,
      dob: data.dob,
      gender: data.gender,
      blood_group: data.blood_group,
      address: data.address,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      emergency_contact_name: data.emergency_contact_name,
      emergency_contact_phone: data.emergency_contact_phone,
      abha_id: data.abha_id || `94-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
      pmjay_id: data.pmjay_id || `TR-PMJAY-${Math.floor(1000000 + Math.random() * 9000000)}`,
    };

    // Initialize 3 personal sample medical records specifically for this new patient
    const patientAge = data.dob
      ? `${2026 - parseInt(data.dob.split('-')[0])} Yrs / ${data.gender || 'Adult'}`
      : '32 Yrs / Adult';

    storage.addMedicalRecord({
      patient_id: newUser.id,
      patient_name: data.full_name,
      patient_age_gender: patientAge,
      report_id: `REP-CBC-${Date.now().toString().slice(-4)}`,
      title: 'Complete Blood Count (CBC) with Differential',
      category: 'cbc',
      record_date: new Date().toISOString().split('T')[0],
      file_url: '/demo-reports/cbc_sample.html',
      file_type: 'application/pdf',
      file_size_kb: 420,
      facility_name: 'Lifecare Central Pathology Diagnostics (Demo Unit)',
      sample_lab_name: 'Lifecare Central Pathology Diagnostics (Demo Unit)',
      doctor_name: 'Dr. Debashis Roy',
      notes: 'Hemoglobin and platelet levels within healthy reference limits. Routine baseline checkup.',
      is_abha_synced: true,
      is_demo: true,
      demo_disclaimer: 'DEMO MEDICAL REPORT — FICTIONAL DATA — NOT FOR CLINICAL USE',
      test_parameters: [
        { name: 'Hemoglobin (Hb)', result: '14.1', unit: 'g/dL', reference_range: '13.0 - 17.0', status: 'normal' },
        { name: 'Total RBC Count', result: '4.80', unit: 'million/mcL', reference_range: '4.50 - 5.90', status: 'normal' },
        { name: 'Total Leukocyte Count (WBC)', result: '7,500', unit: '/mcL', reference_range: '4,000 - 11,000', status: 'normal' },
        { name: 'Platelet Count', result: '2.50', unit: 'lakh/mcL', reference_range: '1.50 - 4.50', status: 'normal' },
      ],
      findings: 'Normal hemogram and cell morphology.',
      impression: 'Normal Complete Blood Count profile.',
      doctor_remarks: 'All parameters normal. Routine annual health maintenance.',
      shared_with_doctors: ['doc-001', 'doc-002'],
    });

    storage.addMedicalRecord({
      patient_id: newUser.id,
      patient_name: data.full_name,
      patient_age_gender: patientAge,
      report_id: `REP-BS-${Date.now().toString().slice(-4)}`,
      title: 'Blood Sugar Report (Fasting & Post-Prandial)',
      category: 'blood_sugar',
      record_date: new Date().toISOString().split('T')[0],
      file_url: '/demo-reports/sugar_sample.html',
      file_type: 'application/pdf',
      file_size_kb: 320,
      facility_name: 'Agartala Municipal Diagnostic Center',
      sample_lab_name: 'Agartala Municipal Diagnostic Center',
      doctor_name: 'Dr. Ananya Sharma',
      notes: 'Fasting venous plasma glucose within normal limits.',
      is_abha_synced: true,
      is_demo: true,
      demo_disclaimer: 'DEMO MEDICAL REPORT — FICTIONAL DATA — NOT FOR CLINICAL USE',
      test_parameters: [
        { name: 'Fasting Blood Sugar (FBS)', result: '92', unit: 'mg/dL', reference_range: '70 - 99 (Normal)', status: 'normal' },
        { name: 'Post-Prandial Glucose (PPBS)', result: '124', unit: 'mg/dL', reference_range: '< 140 (Normal)', status: 'normal' },
        { name: 'HbA1c (Estimated)', result: '5.4', unit: '%', reference_range: '< 5.7', status: 'normal' },
      ],
      findings: 'Euglycemic glycemic profile.',
      impression: 'Normal glucose tolerance.',
      doctor_remarks: 'Maintain balanced dietary habits.',
      shared_with_doctors: ['doc-001'],
    });

    storage.addMedicalRecord({
      patient_id: newUser.id,
      patient_name: data.full_name,
      patient_age_gender: patientAge,
      report_id: `REP-RX-${Date.now().toString().slice(-4)}`,
      title: 'Sample Digital OPD Prescription',
      category: 'prescription',
      record_date: new Date().toISOString().split('T')[0],
      file_url: '/demo-reports/rx_sample.html',
      file_type: 'application/pdf',
      file_size_kb: 350,
      facility_name: 'AGMC & GBP State Referral Hospital',
      sample_lab_name: 'AGMC & GBP State Referral Hospital OPD',
      doctor_name: 'Dr. Debashis Roy',
      notes: 'Routine health assessment and preventive multivitamin supplementation.',
      is_abha_synced: true,
      is_demo: true,
      demo_disclaimer: 'DEMO MEDICAL REPORT — FICTIONAL DATA — NOT FOR CLINICAL USE',
      findings: 'Vitals stable. BP: 120/80 mmHg, SpO2: 98%, Pulse: 74 bpm.',
      impression: 'Healthy adult wellness review.',
      doctor_remarks: 'Hydration and 30 minutes daily light exercise.',
      shared_with_doctors: ['doc-002'],
    });

    saveSession(newUser, { patient: newProfile });
    return { success: true, message: 'Patient account registered successfully!' };
  };

  const registerDoctor = async (data: any): Promise<{ success: boolean; message?: string }> => {
    const userId = `doc-user-${Date.now()}`;
    const newUser: User = {
      id: userId,
      email: data.email,
      phone: data.phone,
      role: 'doctor',
      full_name: data.full_name,
      is_active: true,
      email_verified: true,
      created_at: new Date().toISOString(),
    };

    const newDoc: DoctorProfile = {
      id: `doc-${Date.now()}`,
      user_id: userId,
      full_name: data.full_name,
      email: data.email,
      phone: data.phone,
      medical_registration_number: data.medical_registration_number,
      qualification: data.qualification,
      specialisation: data.specialisation,
      experience_years: Number(data.experience_years) || 1,
      consultation_fee: Number(data.consultation_fee) || 300,
      online_consultation_fee: Number(data.online_consultation_fee) || 250,
      about: data.about || '',
      consultation_modes: data.consultation_modes || ['in_person', 'online'],
      hospital_name: data.hospital_name || '',
      clinic_name: data.clinic_name || '',
      verification_status: 'pending', // Pending Admin verification
      rating: 5.0,
    };

    storage.updateDoctor(newDoc);
    saveSession(newUser, { doctor: newDoc });
    return {
      success: true,
      message: 'Doctor account created! Verification is currently pending Super Admin review.',
    };
  };

  const registerClinic = async (data: any): Promise<{ success: boolean; message?: string }> => {
    const newClinic: Clinic = {
      id: `clin-${Date.now()}`,
      name: data.clinic_name,
      registration_number: data.registration_number,
      clinic_type: data.clinic_type || 'Poly Clinic',
      owner_name: data.owner_name,
      email: data.email,
      phone: data.phone,
      emergency_phone: data.emergency_phone || data.phone,
      address: data.address,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      latitude: Number(data.latitude) || 23.836,
      longitude: Number(data.longitude) || 91.289,
      available_services: data.available_services || ['General OPD', 'First Aid'],
      consultation_fee: Number(data.consultation_fee) || 200,
      verification_status: 'pending', // Pending Admin verification
      api_enabled: true,
      api_key: `dhanv_live_${Math.random().toString(36).substring(2, 12)}`,
      rating: 5.0,
    };

    const newUser: User = {
      id: newClinic.id,
      email: data.email,
      phone: data.phone,
      role: 'clinic',
      full_name: data.clinic_name,
      is_active: true,
      email_verified: true,
      created_at: new Date().toISOString(),
    };

    storage.updateClinic(newClinic);
    saveSession(newUser, { clinic: newClinic });
    return {
      success: true,
      message: 'Clinic registered! Credentials are in review by Super Admin.',
    };
  };

  const registerHospital = async (data: any): Promise<{ success: boolean; message?: string }> => {
    const newHospital: Hospital = {
      id: `hosp-${Date.now()}`,
      name: data.hospital_name,
      registration_number: data.registration_number,
      facility_type: data.facility_type || 'General Hospital',
      administrator_name: data.administrator_name,
      email: data.email,
      phone: data.phone,
      emergency_phone: data.emergency_phone || data.phone,
      address: data.address,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      latitude: Number(data.latitude) || 23.856,
      longitude: Number(data.longitude) || 91.286,
      available_services: data.available_services || ['24x7 Emergency', 'ICU', 'General Medicine'],
      total_beds: Number(data.total_beds) || 100,
      available_beds: Number(data.available_beds) || 20,
      icu_beds_total: Number(data.icu_beds_total) || 10,
      icu_beds_available: Number(data.icu_beds_available) || 2,
      oxygen_beds_available: Number(data.oxygen_beds_available) || 15,
      ventilator_beds_available: Number(data.ventilator_beds_available) || 1,
      bed_status_updated_at: new Date().toISOString(),
      verification_status: 'pending', // Pending Admin verification
      rating: 5.0,
    };

    const newUser: User = {
      id: newHospital.id,
      email: data.email,
      phone: data.phone,
      role: 'hospital',
      full_name: data.hospital_name,
      is_active: true,
      email_verified: true,
      created_at: new Date().toISOString(),
    };

    storage.updateHospital(newHospital);
    saveSession(newUser, { hospital: newHospital });
    return {
      success: true,
      message: 'Hospital registered! Credentials are in review by Super Admin.',
    };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        patientProfile,
        doctorProfile,
        clinicProfile,
        hospitalProfile,
        isLoading,
        login,
        quickDemoLogin,
        logout,
        registerPatient,
        registerDoctor,
        registerClinic,
        registerHospital,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
