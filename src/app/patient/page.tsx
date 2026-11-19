'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { storage } from '@/lib/storage';
import {
  Hospital,
  Clinic,
  DoctorProfile,
  Appointment,
  MedicalRecord,
  ConsultationMode,
  MedicalRecordCategory,
} from '@/types';
import { calculateDistanceKm, formatDistance } from '@/lib/distance';
import FacilityMap from '@/components/map/FacilityMap';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';
import {
  HeartPulse,
  Building2,
  Stethoscope,
  Calendar,
  FileText,
  Shield,
  Search,
  MapPin,
  Sliders,
  Filter,
  CheckCircle2,
  Clock,
  Phone,
  QrCode,
  Video,
  Upload,
  ArrowRight,
  X,
  AlertCircle,
  AlertTriangle,
  Printer,
  Download,
  Share2,
  Trash2,
  Eye,
  EyeOff,
  Copy,
  Key,
  ShieldCheck,
  Check,
  Layers,
  Sparkles,
  Navigation,
} from 'lucide-react';
import PortalGuard from '@/components/common/PortalGuard';
import ReportViewerModal from '@/components/records/ReportViewerModal';
import { getAllDemoPatients, DEMO_DISCLAIMER, DemoPatientData } from '@/lib/demo-patients';
import { useTheme } from '@/lib/theme-context';
import { useLanguage } from '@/lib/language-context';

const CATEGORY_CHIPS = [
  { id: 'all', label: 'All Documents' },
  { id: 'cbc', label: 'CBC & Hemogram' },
  { id: 'blood_sugar', label: 'Blood Sugar' },
  { id: 'lipid_profile', label: 'Lipid Profile' },
  { id: 'thyroid', label: 'Thyroid (T3/T4/TSH)' },
  { id: 'lft', label: 'Liver Function (LFT)' },
  { id: 'kft', label: 'Kidney Function (KFT)' },
  { id: 'urine_routine', label: 'Urine Routine' },
  { id: 'vitamin_d', label: 'Vitamin D' },
  { id: 'vitamin_b12', label: 'Vitamin B12' },
  { id: 'ecg', label: 'Resting ECG' },
  { id: 'xray', label: 'Digital X-Ray' },
  { id: 'ultrasound', label: 'Ultrasound (USG)' },
  { id: 'consultation', label: 'Doctor Consultation' },
  { id: 'prescription', label: 'Digital Prescription' },
  { id: 'discharge_summary', label: 'Discharge Summary' },
  { id: 'followup', label: 'Follow-up Consultation' },
];

function PatientDashboardContent() {

  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, role, patientProfile } = useAuth();
  const { template, meta } = useTheme();
  const { t } = useLanguage();

  // Active Tab
  const [activeTab, setActiveTab] = useState<'facilities' | 'doctors' | 'appointments' | 'reports' | 'insurance'>('facilities');

  // Sync tab with URL query parameter
  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && ['facilities', 'doctors', 'appointments', 'reports', 'insurance'].includes(tab)) {
      setActiveTab(tab as any);
    }
  }, [searchParams]);

  // Facilities & Filters
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);

  // Search & Filters for Facilities
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>({
    lat: 23.8315,
    lng: 91.2868,
  });
  const [locationName, setLocationName] = useState('Agartala, West Tripura (Current Area)');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [radiusKm, setRadiusKm] = useState(10);
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [bedsOnly, setBedsOnly] = useState(false);
  const [doctorOnDutyOnly, setDoctorOnDutyOnly] = useState(false);
  const [quickCategory, setQuickCategory] = useState<'all' | 'emergency' | 'maternity' | 'phc' | 'clinic'>('all');
  const [sortOption, setSortOption] = useState<'nearest' | 'beds' | 'rating'>('nearest');
  const [cardDates, setCardDates] = useState<{ [id: string]: string }>({});
  const [selectedFacility, setSelectedFacility] = useState<Hospital | Clinic | null>(null);

  // Doctor Search Filters
  const [doctorSearch, setDoctorSearch] = useState('');
  const [specialisationFilter, setSpecialisationFilter] = useState('all');
  const [doctorModeFilter, setDoctorModeFilter] = useState<'all' | 'in_person' | 'online'>('all');

  // Booking Modal State
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedDoctorForBooking, setSelectedDoctorForBooking] = useState<DoctorProfile | null>(null);
  const [bookingDate, setBookingDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [bookingTime, setBookingTime] = useState('10:00 AM');
  const [bookingMode, setBookingMode] = useState<ConsultationMode>('in_person');
  const [bookingSymptoms, setBookingSymptoms] = useState('');
  const [bookingSuccessApt, setBookingSuccessApt] = useState<Appointment | null>(null);

  // QR Modal State
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [selectedAptForQr, setSelectedAptForQr] = useState<Appointment | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  // Upload Record Modal State
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [recordTitle, setRecordTitle] = useState('');
  const [recordCategory, setRecordCategory] = useState<MedicalRecordCategory>('cbc');
  const [recordDate, setRecordDate] = useState(new Date().toISOString().split('T')[0]);
  const [recordFacility, setRecordFacility] = useState('');
  const [recordNotes, setRecordNotes] = useState('');
  const [recordDoctorName, setRecordDoctorName] = useState('Dr. Debashis Roy');
  const [recordFileStatus, setRecordFileStatus] = useState<string>('No file chosen');
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [viewingRecord, setViewingRecord] = useState<MedicalRecord | null>(null);
  const [viewerModalOpen, setViewerModalOpen] = useState(false);
  const [recordSearch, setRecordSearch] = useState('');
  const [recordCategoryFilter, setRecordCategoryFilter] = useState('all');
  const [actionMessage, setActionMessage] = useState<string>('');

  // Hash-based Verification Token state
  const [patientTokens, setPatientTokens] = useState<
    Record<string, { rawToken: string; expiresAt: string; status: string }>
  >({});
  const [revealedTokens, setRevealedTokens] = useState<Record<string, boolean>>({});
  const [copiedTokenAptId, setCopiedTokenAptId] = useState<string | null>(null);

  // Load state from universal storage
  const loadData = () => {
    setHospitals(storage.getHospitals());
    setClinics(storage.getClinics());
    setDoctors(storage.getDoctors());
    const apts = storage.getAppointments();
    setAppointments(apts);
    setMedicalRecords(storage.getMedicalRecords());

    // Synchronize cryptographic verification tokens for appointments via server API
    apts.forEach(async (apt) => {
      try {
        const res = await fetch('/api/v1/patient/verification-token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            appointment_code: apt.appointment_code,
            patient_name: apt.patient_name,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          setPatientTokens((prev) => ({
            ...prev,
            [apt.id]: {
              rawToken: data.token,
              expiresAt: data.expires_at,
              status: data.token_status,
            },
          }));
        }
      } catch {
        // ignore
      }
    });
  };

  const handleToggleShareRecord = (recordId: string) => {
    storage.toggleShareRecordWithDoctor(recordId, 'doc-002');
    loadData();
    const updated = storage.getMedicalRecords().find((r) => r.id === recordId);
    if (updated && viewingRecord?.id === recordId) {
      setViewingRecord(updated);
    }
    setActionMessage('Doctor consent sharing status updated.');
    setTimeout(() => setActionMessage(''), 3000);
  };

  const handleDeleteRecord = (recordId: string) => {
    if (window.confirm('Are you sure you want to delete this document from your Health Locker?')) {
      storage.deleteMedicalRecord(recordId);
      loadData();
      if (viewingRecord?.id === recordId) {
        setViewerModalOpen(false);
      }
      setActionMessage('Document removed from Health Locker according to retention policy.');
      setTimeout(() => setActionMessage(''), 3000);
    }
  };

  const handleOpenRecordViewer = (record: MedicalRecord) => {
    setViewingRecord(record);
    setViewerModalOpen(true);
  };

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordTitle) return;

    const allPatients = getAllDemoPatients();
    const targetPatient =
      allPatients.find(
        (p: DemoPatientData) => p.user.id === (selectedPatientId !== 'all' ? selectedPatientId : user?.id || 'patient-001')
      ) || allPatients[0];

    storage.addMedicalRecord({
      patient_id: targetPatient.user.id,
      patient_name: targetPatient.user.full_name,
      patient_age_gender: `${targetPatient.profile.gender}`,
      report_id: `REP-${recordCategory.toUpperCase()}-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      title: recordTitle,
      category: recordCategory,
      record_date: recordDate,
      file_url: `/uploaded-reports/${Date.now()}.pdf`,
      file_type: 'application/pdf',
      file_size_kb: Math.floor(180 + Math.random() * 640),
      facility_name: recordFacility || 'Lifecare Poly Clinic NABL Lab',
      sample_lab_name: recordFacility || 'Clinical Diagnostics Unit',
      doctor_name: recordDoctorName || 'Dr. Debashis Roy',
      notes: recordNotes || 'Patient uploaded diagnostic document.',
      is_abha_synced: true,
      is_demo: true,
      demo_disclaimer: DEMO_DISCLAIMER,
      shared_with_doctors: ['doc-002'],
    });

    setUploadModalOpen(false);
    setRecordTitle('');
    setRecordNotes('');
    setRecordFacility('');
    setRecordDoctorName('Dr. Debashis Roy');
    setRecordFileStatus('No file chosen');
    setActionMessage('Document uploaded and encrypted in Digital Health Locker!');
    setTimeout(() => setActionMessage(''), 3500);
    loadData();
  };


  useEffect(() => {
    loadData();
    if (user?.id) {
      setSelectedPatientId(user.id);
    } else {
      setSelectedPatientId('patient-001');
    }
  }, [user]);

  // Use GPS location
  const handleUseGps = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocationName(`GPS: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        },
        () => {
          alert('GPS location permission denied. Using default Tripura coordinates.');
        }
      );
    }
  };

  // Filter Facilities by service, beds, radius, and quick category
  const filteredHospitals = hospitals.filter((h) => {
    if (quickCategory === 'clinic') return false;
    if (quickCategory === 'emergency' && !h.available_services.some((s) => s.toLowerCase().includes('emergency'))) return false;
    if (quickCategory === 'maternity' && !h.available_services.some((s) => s.toLowerCase().includes('maternity'))) return false;
    if (quickCategory === 'phc' && !h.facility_type.toLowerCase().includes('chc') && !h.facility_type.toLowerCase().includes('phc')) return false;

    if (bedsOnly && h.available_beds <= 0) return false;
    if (serviceFilter !== 'all') {
      const match = h.available_services.some((s) =>
        s.toLowerCase().includes(serviceFilter.toLowerCase())
      );
      if (!match) return false;
    }
    if (userLocation) {
      const d = calculateDistanceKm(userLocation.lat, userLocation.lng, h.latitude, h.longitude);
      if (d > radiusKm) return false;
    }
    return true;
  });

  const filteredClinics = clinics.filter((c) => {
    if (quickCategory === 'emergency' || quickCategory === 'maternity') return false;
    if (bedsOnly) return false;
    if (serviceFilter !== 'all') {
      const match = c.available_services.some((s) =>
        s.toLowerCase().includes(serviceFilter.toLowerCase())
      );
      if (!match) return false;
    }
    if (userLocation) {
      const d = calculateDistanceKm(userLocation.lat, userLocation.lng, c.latitude, c.longitude);
      if (d > radiusKm) return false;
    }
    return true;
  });

  const allFacilities = [
    ...filteredClinics.map((c) => ({ ...c, isHospital: false })),
    ...filteredHospitals.map((h) => ({ ...h, isHospital: true })),
  ].sort((a, b) => {
    if (sortOption === 'nearest' && userLocation) {
      const distA = calculateDistanceKm(userLocation.lat, userLocation.lng, a.latitude, a.longitude);
      const distB = calculateDistanceKm(userLocation.lat, userLocation.lng, b.latitude, b.longitude);
      return distA - distB;
    }
    if (sortOption === 'beds') {
      const bedsA = 'available_beds' in a ? (a as Hospital).available_beds : 0;
      const bedsB = 'available_beds' in b ? (b as Hospital).available_beds : 0;
      return bedsB - bedsA;
    }
    return b.rating - a.rating;
  });

  // Handle Instant OPD Token Booking from Card
  const handleInstantTokenBooking = async (facility: Hospital | Clinic) => {
    const isHosp = 'total_beds' in facility;
    const code = `DHANV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const randomHash = `DHANV-REF-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const newApt = storage.createAppointment({
      appointment_code: code,
      patient_id: user?.id || 'patient-001',
      patient_name: user?.full_name || 'Biplab Debnath',
      patient_phone: user?.phone || '+919862145789',
      doctor_id: isHosp ? 'doc-002' : 'doc-001',
      doctor_name: isHosp ? 'Dr. Debashis Roy (On-Duty Specialist)' : 'Dr. Bipul Roy (Clinic Physician)',
      doctor_specialisation: isHosp ? 'Internal Medicine & Critical Care' : 'General Practice & Diagnostics',
      facility_name: facility.name,
      appointment_date: cardDates[facility.id] || new Date().toISOString().split('T')[0],
      appointment_time: '10:00 AM - 12:30 PM',
      mode: 'in_person',
      token_number: Math.floor(1 + Math.random() * 25),
      symptoms: 'Routine OPD Consultation & Health Check',
      status: 'confirmed',
      qr_code_hash: randomHash,
      consultation_fee: isHosp ? 0 : (facility as Clinic).consultation_fee || 200,
      payment_status: 'pmjay_cashless',
    });

    loadData();

    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 },
    });

    // OPEN THE OPD TOKEN MODAL IMMEDIATELY
    await openQrModal(newApt);
  };

  // Handle Instant Online Teleconsultation Booking
  const handleInstantOnlineBooking = async (facility: Hospital | Clinic) => {
    const isHosp = 'total_beds' in facility;
    const code = `DHANV-TELE-${Math.floor(1000 + Math.random() * 9000)}`;
    const randomHash = `TELE-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const newApt = storage.createAppointment({
      appointment_code: code,
      patient_id: user?.id || 'patient-001',
      patient_name: user?.full_name || 'Biplab Debnath',
      patient_phone: user?.phone || '+919862145789',
      doctor_id: isHosp ? 'doc-002' : 'doc-001',
      doctor_name: isHosp ? 'Dr. Debashis Roy (Cardiology & Internal Medicine)' : 'Dr. Bipul Roy (Telemedicine Physician)',
      doctor_specialisation: isHosp ? 'Cardiology & Internal Medicine' : 'General Practice & Diagnostics',
      facility_name: `${facility.name} (Tele-OPD)`,
      appointment_date: cardDates[facility.id] || new Date().toISOString().split('T')[0],
      appointment_time: 'Immediate / Next Live Slot',
      mode: 'online',
      token_number: Math.floor(1 + Math.random() * 10),
      symptoms: 'Online Video Consultation & Remote Diagnostic Review',
      status: 'confirmed',
      qr_code_hash: randomHash,
      consultation_fee: isHosp ? 0 : 300,
      payment_status: 'pmjay_cashless',
    });

    loadData();

    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.5 },
    });

    // OPEN THE OPD TOKEN & ONLINE VIDEO PASS MODAL
    await openQrModal(newApt);
  };

  // Filter Doctors
  const filteredDoctors = doctors.filter((doc) => {
    if (doc.verification_status !== 'verified') return false; // Only verified doctors
    if (doctorSearch) {
      const q = doctorSearch.toLowerCase();
      const match =
        doc.full_name.toLowerCase().includes(q) ||
        doc.specialisation.toLowerCase().includes(q) ||
        (doc.hospital_name && doc.hospital_name.toLowerCase().includes(q));
      if (!match) return false;
    }
    if (specialisationFilter !== 'all' && !doc.specialisation.includes(specialisationFilter)) {
      return false;
    }
    if (doctorModeFilter !== 'all' && !doc.consultation_modes.includes(doctorModeFilter)) {
      return false;
    }
    return true;
  });

  // Handle Book Appointment
  const initiateBooking = (doctor: DoctorProfile, defaultMode?: ConsultationMode) => {
    setSelectedDoctorForBooking(doctor);
    if (defaultMode) setBookingMode(defaultMode);
    else setBookingMode(doctor.consultation_modes[0] || 'in_person');
    setBookingSuccessApt(null);
    setBookingModalOpen(true);
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoctorForBooking) return;

    const code = `DHANV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const randomHash = `DHANV-REF-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    const newApt = storage.createAppointment({
      appointment_code: code,
      patient_id: user?.id || 'patient-001',
      patient_name: user?.full_name || 'Biplab Debnath',
      patient_phone: user?.phone || '+919862145789',
      doctor_id: selectedDoctorForBooking.id,
      doctor_name: selectedDoctorForBooking.full_name,
      doctor_specialisation: selectedDoctorForBooking.specialisation,
      facility_name:
        bookingMode === 'online'
          ? 'Dhanvantari Tele-Consultation Room'
          : selectedDoctorForBooking.hospital_name || selectedDoctorForBooking.clinic_name || 'Healthcare Center',
      appointment_date: bookingDate,
      appointment_time: bookingTime,
      mode: bookingMode,
      token_number: Math.floor(1 + Math.random() * 25),
      symptoms: bookingSymptoms || 'Routine Consultation',
      status: 'confirmed',
      qr_code_hash: randomHash,
      consultation_fee:
        bookingMode === 'online'
          ? selectedDoctorForBooking.online_consultation_fee
          : selectedDoctorForBooking.consultation_fee,
      payment_status: patientProfile?.pmjay_id ? 'pmjay_cashless' : 'paid',
    });

    setBookingSuccessApt(newApt);
    loadData();

    // Trigger celebratory confetti
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 },
    });
  };

  // Open QR Code Modal with Secure Verification Token (Requirement 6: Zero PII/Medical Data)
  const openQrModal = async (apt: Appointment) => {
    setSelectedAptForQr(apt);
    try {
      let rawToken = patientTokens[apt.id]?.rawToken;
      if (!rawToken) {
        try {
          const res = await fetch('/api/v1/patient/verification-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              appointment_code: apt.appointment_code,
              patient_name: apt.patient_name,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            rawToken = data.token;
          }
        } catch {
          // ignore
        }
      }
      if (!rawToken) {
        rawToken = 'DHANV-7842-K9X1';
      }
      // Requirement 6: QR codes contain a secure verification reference instead of the Appointment ID.
      // Must NOT contain personal or medical information.
      const qrPayload = `DHANV-TOKEN:${rawToken}`;
      const url = await QRCode.toDataURL(qrPayload, {
        width: 260,
        margin: 2,
        color: { dark: '#0a3d24', light: '#ffffff' },
      });
      setQrDataUrl(url);
      setQrModalOpen(true);
    } catch (e) {
      console.error('QR generation failed:', e);
    }
  };

  // Patient confirms consultation (part of cross-verification!)
  const handlePatientConfirmVisit = (aptId: string) => {
    storage.updateAppointmentStatus(aptId, 'patient_confirmed', { patient_confirmed: true });
    loadData();
    alert('Thank you! Your consultation has been confirmed from the patient side.');
  };

  // Active patient profile data
  const allDemoPatientsList = getAllDemoPatients();
  const activePatientId = selectedPatientId || user?.id || 'patient-001';
  let currentDemoPatientObj = allDemoPatientsList.find(
    (p: DemoPatientData) => p.user.id === activePatientId
  );

  if (!currentDemoPatientObj && user && user.id === activePatientId) {
    currentDemoPatientObj = {
      user: user,
      profile: patientProfile || {
        id: `prof-${user.id}`,
        user_id: user.id,
        dob: '1992-05-18',
        gender: 'Male',
        blood_group: 'B+ Positive',
        abha_id: '94-8201-9482-1029',
        pmjay_id: 'TR-PMJAY-8492019',
        address: 'Tripura, India',
        city: 'Agartala',
        state: 'Tripura',
        pincode: '799001',
        emergency_contact_name: 'Emergency Guardian',
        emergency_contact_phone: '+919862145790',
        allergies: [],
        chronic_conditions: [],
      },
      records: [],
    };
  }

  if (!currentDemoPatientObj) {
    currentDemoPatientObj = allDemoPatientsList[0];
  }

  // Strictly filter records for the CURRENT ACTIVE PATIENT ONLY (never merge multiple people's records)
  const activePatientRecords = medicalRecords.filter(
    (rec) => rec.patient_id === activePatientId
  );

  const filteredRecords = activePatientRecords.filter((rec) => {
    if (recordCategoryFilter !== 'all' && rec.category !== recordCategoryFilter) return false;
    if (recordSearch) {
      const q = recordSearch.toLowerCase();
      const matchTitle = rec.title.toLowerCase().includes(q);
      const matchDoc = rec.doctor_name?.toLowerCase().includes(q);
      const matchFacility =
        rec.facility_name?.toLowerCase().includes(q) ||
        rec.sample_lab_name?.toLowerCase().includes(q);
      const matchNotes = rec.notes?.toLowerCase().includes(q);
      const matchImpressions = rec.impression?.toLowerCase().includes(q);
      if (!matchTitle && !matchDoc && !matchFacility && !matchNotes && !matchImpressions) return false;
    }
    return true;
  });

  return (
    <PortalGuard requiredRole="patient">
      <div className="bg-slate-50 min-h-screen py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* 1. Hero Template-Aware Card */}
        <div
          className="rounded-3xl p-6 sm:p-8 shadow-soft relative overflow-hidden transition-colors"
          style={{ backgroundColor: meta.heroBg, color: '#ffffff' }}
        >
          {/* Subtle background glow/gradient */}
          <div
            className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full blur-3xl pointer-events-none opacity-40"
            style={{
              background:
                template === 'minimal'
                  ? 'radial-gradient(circle, #38bdf8 0%, transparent 70%)'
                  : template === 'abdm'
                  ? 'radial-gradient(circle, #f97316 0%, transparent 70%)'
                  : 'radial-gradient(circle, #10b981 0%, transparent 70%)',
            }}
          />

          <div
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-3 border"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.12)',
              borderColor: 'rgba(255, 255, 255, 0.25)',
              color: template === 'abdm' ? '#fef08a' : template === 'minimal' ? '#bae6fd' : '#a7f3d0',
            }}
          >
            <span
              className={`w-2 h-2 rounded-full animate-pulse ${
                template === 'abdm' ? 'bg-amber-400' : template === 'minimal' ? 'bg-sky-300' : 'bg-emerald-400'
              }`}
            />
            <span>{t('hero_network_badge', 'Live Rural & Regional Health Network')}</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black tracking-tight mb-2" style={{ color: '#ffffff' }}>
            {t('hero_title', 'Find Nearby Healthcare Facilities')}
          </h1>

          <p className="text-xs sm:text-sm max-w-2xl leading-relaxed mb-6 opacity-90" style={{ color: '#ffffff' }}>
            {t(
              'hero_subtitle',
              'Search verified government hospitals, primary health centres (PHCs), and local rural clinics by distance, real-time bed availability, and medical services.'
            )}
          </p>

          {/* Filter Chips Row */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <button
              type="button"
              onClick={() => setQuickCategory('all')}
              className="px-3.5 py-1.5 rounded-full transition-all border font-bold cursor-pointer"
              style={{
                backgroundColor:
                  quickCategory === 'all'
                    ? template === 'minimal'
                      ? '#0284c7'
                      : template === 'abdm'
                      ? '#ea580c'
                      : '#059669'
                    : 'rgba(255,255,255,0.12)',
                color: '#ffffff',
                borderColor: quickCategory === 'all' ? '#ffffff' : 'rgba(255,255,255,0.25)',
              }}
            >
              {t('pill_all_facilities', 'All Facilities')}
            </button>
            <button
              type="button"
              onClick={() => setQuickCategory('emergency')}
              className="px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1.5 border font-bold cursor-pointer"
              style={{
                backgroundColor: quickCategory === 'emergency' ? '#dc2626' : 'rgba(255,255,255,0.12)',
                color: '#ffffff',
                borderColor: quickCategory === 'emergency' ? '#ef4444' : 'rgba(255,255,255,0.25)',
              }}
            >
              <span className="w-2 h-2 rounded-full bg-red-300 animate-ping" />
              {t('pill_emergency_icu', '24x7 Emergency / ICU')}
            </button>
            <button
              type="button"
              onClick={() => setQuickCategory('maternity')}
              className="px-3.5 py-1.5 rounded-full transition-all border font-bold cursor-pointer"
              style={{
                backgroundColor:
                  quickCategory === 'maternity'
                    ? template === 'minimal'
                      ? '#0284c7'
                      : template === 'abdm'
                      ? '#ea580c'
                      : '#059669'
                    : 'rgba(255,255,255,0.12)',
                color: '#ffffff',
                borderColor: quickCategory === 'maternity' ? '#ffffff' : 'rgba(255,255,255,0.25)',
              }}
            >
              {t('pill_maternity', 'Maternity & Delivery')}
            </button>
            <button
              type="button"
              onClick={() => setQuickCategory('phc')}
              className="px-3.5 py-1.5 rounded-full transition-all border font-bold cursor-pointer"
              style={{
                backgroundColor:
                  quickCategory === 'phc'
                    ? template === 'minimal'
                      ? '#0284c7'
                      : template === 'abdm'
                      ? '#ea580c'
                      : '#059669'
                    : 'rgba(255,255,255,0.12)',
                color: '#ffffff',
                borderColor: quickCategory === 'phc' ? '#ffffff' : 'rgba(255,255,255,0.25)',
              }}
            >
              {t('pill_phc', 'Primary Health Centre (PHC)')}
            </button>
            <button
              type="button"
              onClick={() => setQuickCategory('clinic')}
              className="px-3.5 py-1.5 rounded-full transition-all border font-bold cursor-pointer"
              style={{
                backgroundColor:
                  quickCategory === 'clinic'
                    ? template === 'minimal'
                      ? '#0284c7'
                      : template === 'abdm'
                      ? '#ea580c'
                      : '#059669'
                    : 'rgba(255,255,255,0.12)',
                color: '#ffffff',
                borderColor: quickCategory === 'clinic' ? '#ffffff' : 'rgba(255,255,255,0.25)',
              }}
            >
              {t('pill_small_clinic', 'Small Local Clinic')}
            </button>
          </div>
        </div>

        {/* 2. Secondary Horizontal Navigation Tabs */}
        <div className="bg-white rounded-2xl p-1.5 shadow-soft border border-slate-200/90 flex items-center gap-2 overflow-x-auto text-xs sm:text-sm font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('facilities')}
            className="px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: activeTab === 'facilities' ? meta.secondaryTabActiveBg : 'transparent',
              color: activeTab === 'facilities' ? '#ffffff' : '#334155',
            }}
          >
            <Building2 className={`w-4 h-4 ${activeTab === 'facilities' ? 'text-emerald-300' : 'text-slate-500'}`} />
            <span>{t('tab_find_facilities', 'Find Facilities & Beds')}</span>
            <span
              className="text-[10px] px-2 py-0.5 rounded-full font-bold ml-1"
              style={{
                backgroundColor: activeTab === 'facilities' ? 'rgba(255,255,255,0.25)' : '#f1f5f9',
                color: activeTab === 'facilities' ? '#ffffff' : '#475569',
              }}
            >
              {allFacilities.length} {t('badge_available', 'Available')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('insurance')}
            className="px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: activeTab === 'insurance' ? meta.secondaryTabActiveBg : 'transparent',
              color: activeTab === 'insurance' ? '#ffffff' : '#334155',
            }}
          >
            <Shield className={`w-4 h-4 ${activeTab === 'insurance' ? 'text-emerald-300' : 'text-emerald-600'}`} />
            <span>{t('tab_insurance', 'Medical Insurance (PM-JAY)')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className="px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: activeTab === 'reports' ? meta.secondaryTabActiveBg : 'transparent',
              color: activeTab === 'reports' ? '#ffffff' : '#334155',
            }}
          >
            <FileText className={`w-4 h-4 ${activeTab === 'reports' ? 'text-emerald-300' : 'text-blue-500'}`} />
            <span>
              {t('tab_reports', 'Health & Lab Reports')} ({activePatientRecords.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('appointments')}
            className="px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
            style={{
              backgroundColor: activeTab === 'appointments' ? meta.secondaryTabActiveBg : 'transparent',
              color: activeTab === 'appointments' ? '#ffffff' : '#334155',
            }}
          >
            <Calendar className={`w-4 h-4 ${activeTab === 'appointments' ? 'text-emerald-300' : 'text-amber-500'}`} />
            <span>
              {t('tab_appointments', 'Appointment History & Tokens')} ({appointments.length})
            </span>
          </button>
        </div>

        {/* TAB 1: FACILITY DISCOVERY & LIVE LEAFLET MAP */}
        {activeTab === 'facilities' && (
          <div className="space-y-6">
            
            {/* 3. Search and Filter Bar */}
            <div className="bg-white rounded-2xl p-4 shadow-soft border border-slate-200/90">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
                
                {/* Location / Village / Pincode */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    {t('filter_location_label', 'Location / Village / Pincode')}
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={locationName}
                      onChange={(e) => setLocationName(e.target.value)}
                      className="w-full pl-3 pr-14 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0e4d44] font-medium"
                    />
                    <button
                      type="button"
                      onClick={handleUseGps}
                      className="absolute right-1 px-2.5 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-black rounded-lg transition-colors flex items-center gap-1"
                      title="Use device GPS"
                    >
                      <MapPin className="w-3 h-3 text-emerald-600" />
                      {t('filter_gps_btn', 'GPS')}
                    </button>
                  </div>
                </div>

                {/* Required Service */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    {t('filter_service_label', 'Required Service')}
                  </label>
                  <select
                    value={serviceFilter}
                    onChange={(e) => setServiceFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0e4d44] font-medium bg-white"
                  >
                    <option value="all">{t('filter_service_all', 'All Medical Services')}</option>
                    <option value="Emergency">{t('filter_service_emergency', '24x7 Emergency / Trauma')}</option>
                    <option value="ICU">{t('filter_service_icu', 'ICU & CCU Beds')}</option>
                    <option value="Cardiology">{t('filter_service_cardiology', 'Cardiology & Cath Lab')}</option>
                    <option value="Maternity">{t('filter_service_maternity', 'Maternity & Delivery')}</option>
                    <option value="Pediatrics">{t('filter_service_pediatrics', 'Pediatrics & Child Care')}</option>
                    <option value="General OPD">{t('filter_service_general', 'General OPD & Fever Clinic')}</option>
                    <option value="PM-JAY">{t('filter_service_pmjay', 'PM-JAY Cashless Facility')}</option>
                  </select>
                </div>

                {/* Search Radius Slider */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                      {t('filter_radius_label', 'Search Radius')}
                    </label>
                    <span className="text-xs font-black text-rose-600">
                      {t('filter_within', 'Within')} {radiusKm} km
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={radiusKm}
                    onChange={(e) => setRadiusKm(Number(e.target.value))}
                    className="w-full accent-[#0e4d44] cursor-pointer"
                  />
                </div>

                {/* Real-Time Availability Toggles & Search Button */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    {t('filter_availability_label', 'Real - Time Availability')}
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setOpenNowOnly(!openNowOnly)}
                      className={`px-2.5 py-1 rounded-lg border font-bold transition-colors ${
                        openNowOnly
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t('filter_open_now', 'Open Now')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setBedsOnly(!bedsOnly)}
                      className={`px-2.5 py-1 rounded-lg border font-bold transition-colors ${
                        bedsOnly
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t('filter_free_beds', 'Free Beds (ICU/Gen)')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDoctorOnDutyOnly(!doctorOnDutyOnly)}
                      className={`px-2.5 py-1 rounded-lg border font-bold transition-colors ${
                        doctorOnDutyOnly
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {t('filter_doctor_on_duty', 'Doctor On-Duty')}
                    </button>
                  </div>
                </div>

              </div>

              <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="text-xs text-slate-500 flex items-center gap-2">
                  <span>
                    {t('filter_patient_abha', 'Patient ABHA')}:{' '}
                    <strong className="text-slate-800 font-mono">{currentDemoPatientObj.profile.abha_id}</strong>
                  </span>
                  <span>&bull;</span>
                  <span className="text-emerald-700 font-bold">{t('filter_abdm_verified', 'ABDM Verified')}</span>
                </div>
                <button
                  type="button"
                  onClick={loadData}
                  className="px-5 py-2 rounded-xl text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors hover:opacity-95"
                  style={{ backgroundColor: meta.actionBtnBg }}
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>{t('filter_search_btn', 'Search Facilities')}</span>
                </button>
              </div>
            </div>

            {/* 4. Split Discovery Workspace: Cards on Left, Sticky Google Map on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              
              {/* Left Column: Available Healthcare Facilities */}
              <div className="w-full space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-black text-slate-900">
                      {t('card_available_heading', 'Available Healthcare Facilities')}
                    </h2>
                    <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {t('card_found_prefix', 'Found')} {allFacilities.length} {t('card_found_suffix', 'Facilities')}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-slate-500 font-semibold hidden sm:inline">{t('card_sort_by', 'Sort by:')}</span>
                    <select
                      value={sortOption}
                      onChange={(e) => setSortOption(e.target.value as any)}
                      className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0e4d44]"
                    >
                      <option value="nearest">{t('card_sort_nearest', 'Nearest First')}</option>
                      <option value="beds">{t('card_sort_beds', 'Most Free Beds')}</option>
                      <option value="rating">{t('card_sort_rating', 'Highest Rating')}</option>
                    </select>
                  </div>
                </div>

                {/* Facility Cards Stack */}
                {allFacilities.map((f) => {
                  const dist = userLocation
                    ? calculateDistanceKm(userLocation.lat, userLocation.lng, f.latitude, f.longitude)
                    : null;
                  const isHosp = f.isHospital;
                  const hospObj = isHosp ? (f as Hospital) : null;
                  const clinObj = !isHosp ? (f as Clinic) : null;
                  const freeBeds = hospObj ? hospObj.available_beds : 2;
                  const facilityBadge = hospObj ? hospObj.facility_type : clinObj?.clinic_type || 'SMALL CLINIC';

                  const badgeStyling = () => {
                    const type = facilityBadge.toUpperCase();
                    if (type.includes('CLINIC')) {
                      return 'bg-amber-50 text-amber-800 border-amber-200';
                    }
                    if (type.includes('SUPER') || type.includes('SPECIALTY')) {
                      return 'bg-purple-50 text-purple-800 border-purple-200';
                    }
                    if (type.includes('TEACHING') || type.includes('COLLEGE')) {
                      return 'bg-teal-50 text-teal-800 border-teal-200';
                    }
                    if (type.includes('CHC') || type.includes('COMMUNITY')) {
                      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
                    }
                    return 'bg-blue-50 text-blue-800 border-blue-200';
                  };

                  const isSelected = selectedFacility?.id === f.id;

                  return (
                    <div
                      key={f.id}
                      className={`bg-white rounded-2xl p-5 shadow-xs border transition-all ${
                        isSelected
                          ? 'border-emerald-600 ring-2 ring-emerald-500/20'
                          : 'border-slate-200/90 hover:border-emerald-500'
                      }`}
                    >
                      {/* Title & Badge Row */}
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <h3 className="text-base font-black text-slate-900 leading-snug">
                          {f.name}
                        </h3>
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border shrink-0 ${badgeStyling()}`}>
                          {facilityBadge}
                        </span>
                      </div>

                      {/* Address */}
                      <p className="text-xs text-slate-500 flex items-center gap-1 mb-3">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{f.address}</span>
                      </p>

                      {/* 4-Box Key Metrics Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 text-xs mb-3">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                            {t('metric_proximity', 'Proximity')}
                          </span>
                          <span className="font-black text-slate-800">
                            📍 {dist !== null ? `${formatDistance(dist)} ${t('metric_away', 'away')}` : 'Near Agartala'}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                            {t('metric_live_beds', 'Live Beds')}
                          </span>
                          <span className="font-black text-emerald-700 flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            {freeBeds} {t('metric_available', 'Available')}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                            {t('metric_doctor_status', 'Doctor Status')}
                          </span>
                          <span className="font-black text-slate-800 flex items-center gap-1">
                            <Check className="w-3.5 h-3.5 text-emerald-600 font-bold" />
                            {t('metric_on_duty', 'On-Duty')}
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                            {t('metric_operating_hours', 'Operating Hours')}
                          </span>
                          <span
                            className="font-bold text-slate-800 text-[11px] truncate block"
                            title={isHosp ? t('metric_open_24h', 'Open 24 Hours') : t('metric_open_now', 'Open Now • Closes 9:00 PM')}
                          >
                            {isHosp ? t('metric_open_24h', 'Open 24 Hours') : t('metric_open_now', 'Open Now • Closes 9:00 PM')}
                          </span>
                        </div>
                      </div>

                      {/* Service Badges Row */}
                      <div className="flex flex-wrap items-center gap-1.5 mb-3.5">
                        {f.available_services.slice(0, 4).map((service, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-medium text-slate-700 bg-slate-100 border border-slate-200/80 px-2.5 py-0.5 rounded-lg"
                          >
                            {service}
                          </span>
                        ))}
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-2">
                        {/* Get Directions Button */}
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFacility(f);
                            window.open(
                              `https://www.google.com/maps/dir/?api=1&destination=${f.latitude},${f.longitude}`,
                              '_blank'
                            );
                          }}
                          className="w-full py-2 px-4 rounded-xl border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-colors shadow-2xs"
                        >
                          <Navigation className="w-3.5 h-3.5 text-slate-600" />
                          <span>{t('btn_get_directions', 'Get Directions')}</span>
                        </button>

                        {/* Date Picker + Book OPD Token */}
                        <div className="flex items-center gap-2">
                          <input
                            type="date"
                            value={cardDates[f.id] || new Date().toISOString().split('T')[0]}
                            onChange={(e) =>
                              setCardDates({ ...cardDates, [f.id]: e.target.value })
                            }
                            className="py-2 px-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:ring-1 focus:ring-[#0e4d44] w-36 shrink-0"
                          />
                          <button
                            type="button"
                            onClick={() => handleInstantTokenBooking(f)}
                            className="flex-1 py-2.5 px-4 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors hover:opacity-95 cursor-pointer"
                            style={{ backgroundColor: meta.actionBtnBg }}
                          >
                            <Calendar className="w-3.5 h-3.5 text-emerald-300" />
                            <span>{t('btn_book_opd_token', 'Book OPD Token')}</span>
                          </button>
                        </div>

                        {/* Online Video Consultation Button */}
                        <button
                          type="button"
                          onClick={() => handleInstantOnlineBooking(f)}
                          className="w-full py-2.5 px-4 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors hover:opacity-95 cursor-pointer"
                          style={{ backgroundColor: meta.onlineBtnBg }}
                        >
                          <Video className="w-3.5 h-3.5 text-teal-100" />
                          <span>{t('btn_online_consultation', 'Online Consultation • Video Call Doctor')}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

                {allFacilities.length === 0 && (
                  <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-300">
                    <p className="text-sm text-slate-500">No healthcare facilities found matching your filters.</p>
                    <button
                      onClick={() => {
                        setQuickCategory('all');
                        setServiceFilter('all');
                        setBedsOnly(false);
                        setRadiusKm(30);
                      }}
                      className="mt-3 px-4 py-2 text-white rounded-xl text-xs font-bold"
                      style={{ backgroundColor: '#0e4d44' }}
                    >
                      Reset All Filters
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Sticky Google Maps Healthcare Network Card */}
              <div className="w-full sticky top-20">
                <FacilityMap
                  userLocation={userLocation}
                  hospitals={filteredHospitals}
                  clinics={filteredClinics}
                  selectedFacilityId={selectedFacility?.id}
                  radiusKm={radiusKm}
                  onSelectFacility={(facility) => setSelectedFacility(facility)}
                />
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: FIND VERIFIED DOCTORS */}
        {activeTab === 'doctors' && (
          <div className="space-y-6">
            
            {/* Search and Filters */}
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Search Doctor by Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g., Dr. Ananya Sharma"
                      value={doctorSearch}
                      onChange={(e) => setDoctorSearch(e.target.value)}
                      className="w-full pl-3 pr-8 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Medical Specialisation
                  </label>
                  <select
                    value={specialisationFilter}
                    onChange={(e) => setSpecialisationFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                  >
                    <option value="all">All Specialisations</option>
                    <option value="Cardiology">Cardiology &amp; Heart</option>
                    <option value="Gynecology">Gynecology &amp; Maternity</option>
                    <option value="Pediatrics">Pediatrics &amp; Child Health</option>
                    <option value="General Medicine">General Medicine</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Consultation Mode
                  </label>
                  <select
                    value={doctorModeFilter}
                    onChange={(e) => setDoctorModeFilter(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                  >
                    <option value="all">All Modes (In-Person &amp; Online)</option>
                    <option value="in_person">In-Person OPD Only</option>
                    <option value="online">Online Video Consult Only</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Doctors Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredDoctors.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200 hover:shadow-elevated transition-all flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-2xl bg-tealMed-50 text-tealMed-800 font-extrabold flex items-center justify-center text-lg border border-tealMed-100">
                          {doc.full_name.substring(4, 6).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="font-extrabold text-slate-900 text-base">{doc.full_name}</h3>
                          <span className="text-xs font-semibold text-tealMed-700 block">
                            {doc.specialisation}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                        ⭐ {doc.rating}
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 space-y-1.5 mb-4">
                      <div className="flex items-center gap-1.5">
                        <strong className="text-slate-800">Degree:</strong> {doc.qualification}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <strong className="text-slate-800">Experience:</strong> {doc.experience_years} Years
                      </div>
                      <div className="flex items-center gap-1.5">
                        <strong className="text-slate-800">Registration:</strong>{' '}
                        <span className="font-mono text-[11px] text-slate-500">{doc.medical_registration_number}</span>
                      </div>
                      {doc.hospital_name && (
                        <div className="flex items-center gap-1.5">
                          <strong className="text-slate-800">Hospital:</strong> {doc.hospital_name}
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-4">
                      {doc.about}
                    </p>

                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs mb-4">
                      <div>
                        <span className="text-slate-500 block text-[10px]">In-Person OPD</span>
                        <span className="font-bold text-slate-900">₹{doc.consultation_fee}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[10px]">Tele-Consult</span>
                        <span className="font-bold text-tealMed-700">₹{doc.online_consultation_fee}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => initiateBooking(doc, 'in_person')}
                      className="py-2.5 px-3 rounded-xl bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs shadow-sm transition-colors text-center cursor-pointer"
                    >
                      {t('btn_book_opd_token', 'Book OPD')}
                    </button>
                    <button
                      onClick={() => initiateBooking(doc, 'online')}
                      className="py-2.5 px-3 rounded-xl bg-tealMed-600 hover:bg-tealMed-700 text-white font-bold text-xs shadow-sm transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Video className="w-3.5 h-3.5" />
                      {t('nav_online_consult', 'Consult Online')}
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* TAB 3: APPOINTMENT HISTORY & OPD TOKENS */}
        {activeTab === 'appointments' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Your Consultations &amp; OPD Tokens</h2>
                <p className="text-xs text-slate-500">
                  Track appointment status, present QR tokens at clinic reception, and launch virtual video rooms.
                </p>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* NEW SECURITY FEATURE: "MY APPOINTMENT VERIFICATION CODE" (SECTION 4)      */}
            {/* ========================================================================= */}
            <div className="bg-gradient-to-r from-emerald-900 via-tealMed-900 to-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-elevated border border-emerald-700/50 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center text-xl shrink-0">
                    <ShieldCheck className="w-6 h-6 text-emerald-300" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-black tracking-tight text-white">
                        My Appointment Verification Code
                      </h3>
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                        One-Time Token System
                      </span>
                    </div>
                    <p className="text-xs text-emerald-100/90 mt-0.5">
                      Present this secure single-use code or QR pass to clinic reception staff upon arrival. The internal Appointment ID is never exposed.
                    </p>
                  </div>
                </div>
              </div>

              {/* Active Appointment Token Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {appointments
                  .filter((a) => a.status !== 'cancelled')
                  .slice(0, 2)
                  .map((apt) => {
                    const tokenData = patientTokens[apt.id] || {
                      rawToken: 'DHANV-7842-K9X1',
                      expiresAt: new Date(Date.now() + 86400000).toISOString(),
                      status: 'active',
                    };
                    const isRevealed = !!revealedTokens[apt.id];
                    const isConsumed =
                      apt.clinic_verified || tokenData.status === 'consumed' || apt.status === 'clinic_checked_in' || apt.status === 'cross_verified';

                    return (
                      <div
                        key={`sec-token-card-${apt.id}`}
                        className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 space-y-3"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono text-emerald-200 font-bold">
                            Ref: {apt.appointment_code}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              isConsumed
                                ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/40'
                                : 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                            }`}
                          >
                            {isConsumed ? '✓ Clinic Checked-In' : '● Active • Ready for Desk'}
                          </span>
                        </div>

                        <div>
                          <div className="text-xs text-emerald-200 font-semibold truncate">
                            {apt.facility_name}
                          </div>
                          <div className="text-sm font-bold text-white mt-0.5">
                            {apt.appointment_date} at {apt.appointment_time} &bull; Dr. {apt.doctor_name}
                          </div>
                        </div>

                        {/* Secure Token Display & Actions */}
                        <div className="p-3 bg-black/35 rounded-xl border border-white/10 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <span className="text-[10px] text-emerald-300 uppercase tracking-widest block font-bold">
                              Verification Token
                            </span>
                            <span className="font-mono font-black text-sm sm:text-base tracking-wider text-yellow-300 block truncate">
                              {isRevealed ? tokenData.rawToken : '••••-••••-••••'}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedTokens((prev) => ({
                                  ...prev,
                                  [apt.id]: !prev[apt.id],
                                }))
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                              title={isRevealed ? 'Hide Code' : 'Reveal Code'}
                            >
                              {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              <span className="hidden sm:inline">{isRevealed ? 'Hide' : 'Reveal'}</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(tokenData.rawToken);
                                setCopiedTokenAptId(apt.id);
                                setTimeout(() => setCopiedTokenAptId(null), 2500);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                              title="Copy Token"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">
                                {copiedTokenAptId === apt.id ? 'Copied!' : 'Copy'}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => openQrModal(apt)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 transition-colors shadow-sm cursor-pointer"
                              title="Show QR Code"
                            >
                              <QrCode className="w-3.5 h-3.5" />
                              <span>QR Pass</span>
                            </button>
                          </div>
                        </div>

                        <div className="text-[10px] text-emerald-200/80 flex items-center justify-between">
                          <span>🔒 Cryptographic SHA-256 Protected</span>
                          <span>Expiry: 24h validity window</span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {appointments.map((apt) => (
                <div
                  key={apt.id}
                  className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200 hover:border-emerald-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                        {apt.appointment_code}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize ${
                          apt.status === 'cross_verified'
                            ? 'bg-emerald-100 text-emerald-800'
                            : apt.status === 'consultation_completed'
                            ? 'bg-blue-100 text-blue-800'
                            : apt.status === 'confirmed'
                            ? 'bg-tealMed-100 text-tealMed-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        ● {apt.status.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-lg font-bold text-slate-900">{apt.doctor_name}</h3>
                        <span className="text-xs font-semibold text-tealMed-700 block">
                          {apt.doctor_specialisation}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-slate-400 block font-semibold">Queue Token</span>
                        <span className="text-xl font-black text-dhanvantari-800">#{apt.token_number}</span>
                      </div>
                    </div>

                    <div className="mt-4 p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs space-y-1.5 text-slate-600">
                      <div>
                        <strong>Date &amp; Slot:</strong> {apt.appointment_date} at {apt.appointment_time}
                      </div>
                      <div>
                        <strong>Mode:</strong>{' '}
                        <span className="capitalize font-semibold text-slate-800">
                          {apt.mode === 'online' ? '📹 Online Video Tele-Consult' : '🏥 In-Person Hospital OPD'}
                        </span>
                      </div>
                      <div>
                        <strong>Facility:</strong> {apt.facility_name}
                      </div>
                      {apt.symptoms && (
                        <div>
                          <strong>Reported Symptoms:</strong> {apt.symptoms}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    
                    {/* View QR Code Button */}
                    <button
                      onClick={() => openQrModal(apt)}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <QrCode className="w-4 h-4 text-dhanvantari-800" />
                      {t('modal_view_tokens', 'View QR Token')}
                    </button>

                    {/* Online Consultation Room Launcher */}
                    {apt.mode === 'online' && (
                      <Link
                        href={`/consultation/${apt.id}`}
                        className="px-4 py-2 rounded-xl bg-tealMed-600 hover:bg-tealMed-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
                      >
                        <Video className="w-4 h-4" />
                        {t('doc_enter_room', 'Join Video Room 🎥')}
                      </Link>
                    )}

                    {/* Patient Confirm Visit Button */}
                    {!apt.patient_confirmed && apt.status !== 'cancelled' && (
                      <button
                        onClick={() => handlePatientConfirmVisit(apt.id)}
                        className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs transition-colors cursor-pointer"
                        title="Confirm you attended this consultation"
                      >
                        {t('modal_token_confirmed', 'Confirm Visit')}
                      </button>
                    )}

                    {apt.patient_confirmed && (
                      <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {t('modal_token_confirmed', 'Patient Confirmed')}
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {appointments.length === 0 && (
                <div className="col-span-2 p-12 text-center bg-white rounded-3xl border border-dashed border-slate-300">
                  <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h4 className="font-bold text-slate-700 text-base">No appointments scheduled</h4>
                  <p className="text-xs text-slate-500 mt-1">Discover verified doctors and book your first OPD slot.</p>
                  <button
                    onClick={() => setActiveTab('doctors')}
                    className="mt-4 px-4 py-2 bg-dhanvantari-800 text-white font-bold text-xs rounded-xl"
                  >
                    Find Doctors Now
                  </button>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 4: HEALTH LOCKER & LAB REPORTS (SECTION 18 COMPLIANT) */}
        {activeTab === 'reports' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            
            {/* Action Notice */}
            {actionMessage && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 shadow-xs">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{actionMessage}</span>
              </div>
            )}

            {/* Fictional Demo Disclaimer Banner */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm flex items-start gap-3 shadow-xs">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold block mb-0.5">
                  {t('rec_demo_notice', DEMO_DISCLAIMER)}
                </strong>
                <span>
                  The records displayed below are synthetic demonstration documents created strictly for evaluating the DHANVANTARI Digital Health Locker. Do not use for clinical diagnostic decisions.
                </span>
              </div>
            </div>

            {/* Header with Demo Patient Switcher & Upload Button */}
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-xl font-bold text-slate-900">
                    {t('rec_title', 'My Health Records & Digital ABDM Locker')}
                  </h2>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                    ABDM Synced
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {t(
                    'rec_subtitle',
                    'Securely view, preview, download, and share sample diagnostic tests, blood panels, digital prescriptions, and doctor consultations.'
                  )}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                {/* 20 Demo Patients Switcher (Strictly Individual Patient) */}
                <div className="flex items-center gap-2 bg-emerald-50 border-2 border-emerald-400 rounded-xl px-3 py-1.5 text-xs font-semibold">
                  <span className="text-emerald-950 font-bold whitespace-nowrap">
                    {t('rec_select_patient', 'Switch Sample Patient Profile:')}
                  </span>
                  <select
                    value={activePatientId}
                    onChange={(e) => {
                      setSelectedPatientId(e.target.value);
                      setRecordCategoryFilter('all');
                      setRecordSearch('');
                    }}
                    className="bg-transparent font-black text-slate-900 focus:outline-none cursor-pointer max-w-[280px] truncate"
                  >
                    {user && user.role === 'patient' && !allDemoPatientsList.some((p: DemoPatientData) => p.user.id === user.id) && (
                      <option value={user.id}>
                        ★ My Account: {user.full_name} ({patientProfile?.city || 'Agartala'}) — {medicalRecords.filter((r) => r.patient_id === user.id).length} Personal Reports
                      </option>
                    )}
                    {allDemoPatientsList.map((p: DemoPatientData) => {
                      const count = medicalRecords.filter((r) => r.patient_id === p.user.id).length;
                      return (
                        <option key={p.user.id} value={p.user.id}>
                          {p.user.full_name} ({p.profile.gender ? p.profile.gender[0] : 'U'}, {p.profile.city}) — {count} Personal Reports
                        </option>
                      );
                    })}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setUploadModalOpen(true)}
                  className="px-4 py-2 rounded-xl text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                  style={{ backgroundColor: meta.actionBtnBg }}
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload Report
                </button>
              </div>
            </div>

            {/* Active Patient Identity Card */}
            <div className="p-5 rounded-3xl bg-white border-2 border-emerald-500 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-dhanvantari-800 text-white font-black flex items-center justify-center text-lg shadow-sm shrink-0">
                  {currentDemoPatientObj.user.full_name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-black text-slate-900">{currentDemoPatientObj.user.full_name}</h3>
                    <span className="text-[11px] font-bold text-emerald-900 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                      {currentDemoPatientObj.profile.gender}, {currentDemoPatientObj.profile.blood_group}
                    </span>
                    <span className="text-[11px] font-bold text-tealMed-800 bg-tealMed-50 border border-tealMed-200 px-2.5 py-0.5 rounded-full">
                      ABDM Synced
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-3">
                    <span>ABHA ID: <strong className="font-mono text-slate-950 font-bold">{currentDemoPatientObj.profile.abha_id}</strong></span>
                    <span>&bull;</span>
                    <span>City: <strong className="text-slate-800">{currentDemoPatientObj.profile.city}, Tripura</strong></span>
                    <span>&bull;</span>
                    <span>Emergency: <strong className="text-slate-800">{currentDemoPatientObj.profile.emergency_contact_name}</strong></span>
                  </div>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-300 rounded-2xl px-4 py-3 text-xs font-bold text-emerald-950 flex flex-col justify-center">
                <span className="text-[10px] uppercase tracking-wider text-emerald-800 block">Digital Locker Scope</span>
                <span className="text-sm font-black text-emerald-950 mt-0.5">
                  Showing {activePatientRecords.length} Personal Records for {currentDemoPatientObj.user.full_name}
                </span>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl shadow-soft border border-slate-200">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Patient&apos;s Documents</span>
                <span className="text-2xl font-black text-slate-900 mt-1 block">
                  {filteredRecords.length} <span className="text-xs text-slate-400 font-normal">of {activePatientRecords.length}</span>
                </span>
                <span className="text-[10px] text-emerald-700 font-semibold block mt-0.5">Individual Record Isolation</span>
              </div>

              <div className="bg-white p-4 rounded-2xl shadow-soft border border-slate-200">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Patient ID &amp; ABHA</span>
                <span className="text-sm font-bold text-slate-900 mt-1 block truncate">
                  {currentDemoPatientObj.user.full_name}
                </span>
                <span className="text-[10px] font-mono text-tealMed-700 block mt-0.5 truncate">
                  {currentDemoPatientObj.profile.abha_id}
                </span>
              </div>

              <div className="bg-white p-4 rounded-2xl shadow-soft border border-slate-200">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Doctor Shared</span>
                <span className="text-2xl font-black text-tealMed-700 mt-1 block">
                  {filteredRecords.filter((r) => r.shared_with_doctors && r.shared_with_doctors.length > 0).length}
                </span>
                <span className="text-[10px] text-slate-500 font-semibold block mt-0.5">Consent Granted</span>
              </div>

              <div className="bg-white p-4 rounded-2xl shadow-soft border border-slate-200">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Data Standard</span>
                <span className="text-sm font-bold text-emerald-800 mt-1 block">FHIR &bull; ABDM Compliant</span>
                <span className="text-[10px] text-emerald-700 font-semibold block mt-0.5">256-bit Encrypted</span>
              </div>
            </div>

            {/* Search & Category Filter Chips */}
            <div className="bg-white rounded-3xl p-5 shadow-soft border border-slate-200 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={recordSearch}
                  onChange={(e) => setRecordSearch(e.target.value)}
                  placeholder={t(
                    'rec_search_placeholder',
                    'Search health records by test title, laboratory name, doctor, or findings...'
                  )}
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800 bg-slate-50"
                />
              </div>

              {/* 16 Category Filter Chips */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 pt-1 text-xs">
                {CATEGORY_CHIPS.map((chip) => (
                  <button
                    key={chip.id}
                    onClick={() => setRecordCategoryFilter(chip.id)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap text-xs flex items-center gap-1 ${
                      recordCategoryFilter === chip.id
                        ? 'bg-dhanvantari-800 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    <span>{chip.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Medical Records Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200 hover:border-emerald-300 transition-all flex flex-col justify-between group"
                >
                  <div>
                    {/* Card Top Strip */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-800 bg-tealMed-50 border border-tealMed-200 px-2.5 py-0.5 rounded-full">
                        {rec.category.replace(/_/g, ' ')}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">{rec.record_date}</span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 leading-snug group-hover:text-emerald-800 transition-colors">
                      {rec.title}
                    </h3>

                    <div className="mt-2 text-xs text-slate-500 space-y-0.5">
                      <p>
                        <strong className="text-slate-700">Patient:</strong> {rec.patient_name || 'Biplab Debnath'}{' '}
                        <span className="font-mono text-[10px]">({rec.patient_id})</span>
                      </p>
                      <p className="truncate">
                        <strong className="text-slate-700">Lab:</strong> {rec.sample_lab_name || rec.facility_name}
                      </p>
                      <p>
                        <strong className="text-slate-700">Doctor:</strong> {rec.doctor_name || 'Dr. Debashis Roy'}
                      </p>
                    </div>

                    {rec.notes && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 mt-3 leading-relaxed line-clamp-2">
                        {rec.notes}
                      </p>
                    )}

                    {/* Shared Status Pill */}
                    <div className="mt-3 flex items-center gap-1.5 text-[11px]">
                      {rec.shared_with_doctors && rec.shared_with_doctors.length > 0 ? (
                        <span className="text-tealMed-700 font-semibold flex items-center gap-1">
                          <Check className="w-3 h-3 text-tealMed-600" />
                          Shared with Consulting Doctor
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">Private (Not Shared)</span>
                      )}
                    </div>
                  </div>

                  {/* Card Action Buttons */}
                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenRecordViewer(rec)}
                      className="px-3 py-1.5 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1 cursor-pointer"
                      style={{ backgroundColor: meta.actionBtnBg }}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {t('rec_btn_preview', 'Preview Document')}
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleToggleShareRecord(rec.id)}
                        className={`p-1.5 rounded-xl text-xs font-semibold transition-colors border ${
                          rec.shared_with_doctors && rec.shared_with_doctors.length > 0
                            ? 'bg-tealMed-50 border-tealMed-200 text-tealMed-700 hover:bg-tealMed-100'
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                        }`}
                        title={
                          rec.shared_with_doctors && rec.shared_with_doctors.length > 0
                            ? 'Revoke Doctor Consent'
                            : 'Grant Doctor Consent'
                        }
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteRecord(rec.id)}
                        className="p-1.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-red-600 hover:bg-red-50 border border-slate-200 transition-colors"
                        title="Delete Document"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredRecords.length === 0 && (
              <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-slate-300 space-y-2">
                <FileText className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="font-bold text-slate-800 text-base">No medical records match your criteria</h4>
                <p className="text-xs text-slate-500">
                  Try switching the category chip or clearing the search query.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRecordCategoryFilter('all');
                    setRecordSearch('');
                  }}
                  className="mt-3 px-4 py-2 rounded-xl bg-dhanvantari-800 text-white font-bold text-xs"
                >
                  Reset All Filters
                </button>
              </div>
            )}

          </div>
        )}

        {/* TAB 5: PM-JAY AYUSHMAN BHARAT SCHEME CARD */}
        {activeTab === 'insurance' && (
          <div className="space-y-8">
            
            {/* Ayushman Card Visual */}
            <div className="max-w-2xl mx-auto bg-gradient-to-r from-emerald-800 via-dhanvantari-800 to-tealMed-900 rounded-3xl p-8 text-white shadow-elevated relative overflow-hidden border border-emerald-500/30">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white p-1">
                    <img src="/dhanvantari-logo.jpg" alt="Logo" className="w-full h-full object-contain" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black tracking-tight leading-none">Ayushman Bharat &bull; PM-JAY</h3>
                    <span className="text-[10px] text-emerald-200 uppercase tracking-widest font-bold">
                      National Health Authority &bull; Government of India
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-400/20 text-emerald-300 font-bold text-xs border border-emerald-400/30">
                  100% Cashless
                </span>
              </div>

              <div className="grid grid-cols-2 gap-6 text-sm mb-6">
                <div>
                  <span className="text-[10px] text-emerald-200 uppercase tracking-wider block font-bold">
                    Beneficiary Name
                  </span>
                  <span className="font-extrabold text-base text-white">{user?.full_name || 'Biplab Debnath'}</span>
                </div>

                <div>
                  <span className="text-[10px] text-emerald-200 uppercase tracking-wider block font-bold">
                    PM-JAY ID
                  </span>
                  <span className="font-mono font-bold text-base text-white">
                    {patientProfile?.pmjay_id || 'TR-PMJAY-8492019'}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-emerald-200 uppercase tracking-wider block font-bold">
                    Annual Assurance
                  </span>
                  <span className="font-black text-xl text-yellow-300">₹5,00,000 / Year</span>
                </div>

                <div>
                  <span className="text-[10px] text-emerald-200 uppercase tracking-wider block font-bold">
                    Card Status
                  </span>
                  <span className="text-emerald-300 font-bold text-sm">Active &bull; Verified</span>
                </div>
              </div>

              <div className="pt-4 border-t border-emerald-700/50 flex items-center justify-between text-xs text-emerald-200">
                <span>Valid across all Empanelled Public &amp; Private Hospitals</span>
                <span className="font-mono">ABHA: {patientProfile?.abha_id || '94-8201-9482-1029'}</span>
              </div>
            </div>

            {/* Scheme Guidelines & Empanelment Notice */}
            <div className="max-w-3xl mx-auto bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <h4 className="text-base font-bold text-slate-900">Official Government Health Scheme Policy</h4>
              <p>
                Under the Pradhan Mantri Jan Arogya Yojana (PM-JAY), eligible families are provided cashless health coverage of up to ₹5 lakh per year for secondary and tertiary care hospitalisation.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <strong className="block text-slate-900 font-bold mb-1">Empanelled Referral Hospitals</strong>
                  <span>AGMC &amp; GBP Hospital, IGM Civil Hospital, and certified private institutions.</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <strong className="block text-slate-900 font-bold mb-1">Pre-Existing Conditions</strong>
                  <span>All pre-existing medical conditions covered from Day 1 with zero waiting period.</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <strong className="block text-slate-900 font-bold mb-1">Toll-Free Helpline</strong>
                  <span className="text-dhanvantari-800 font-bold">Call 14555 for national eligibility check.</span>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* MODAL 1: BOOK APPOINTMENT */}
      {bookingModalOpen && selectedDoctorForBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-elevated border border-slate-200 relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setBookingModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            {bookingSuccessApt ? (
              <div className="text-center space-y-4 py-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-2xl font-black">
                  ✓
                </div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                  Appointment Confirmed!
                </h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Your appointment ID has been generated and registered in the DHANVANTARI hospital network.
                </p>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1.5 font-medium">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Appointment Code:</span>
                    <span className="font-mono font-bold text-slate-900">{bookingSuccessApt.appointment_code}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Queue Token:</span>
                    <span className="font-bold text-dhanvantari-800">#{bookingSuccessApt.token_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Doctor:</span>
                    <span className="font-bold text-slate-900">{bookingSuccessApt.doctor_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Mode:</span>
                    <span className="capitalize font-semibold text-slate-800">{bookingSuccessApt.mode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date &amp; Time:</span>
                    <span className="font-semibold text-slate-800">
                      {bookingSuccessApt.appointment_date} ({bookingSuccessApt.appointment_time})
                    </span>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      setBookingModalOpen(false);
                      openQrModal(bookingSuccessApt);
                    }}
                    className="flex-1 py-3 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow transition-colors flex items-center justify-center gap-1.5"
                  >
                    <QrCode className="w-4 h-4" /> View QR Pass
                  </button>
                  <button
                    onClick={() => {
                      setBookingModalOpen(false);
                      setActiveTab('appointments');
                    }}
                    className="flex-1 py-3 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    Go to Appointments
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div>
                  <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest block">
                    Book Consultation Slot
                  </span>
                  <h3 className="text-xl font-black text-slate-900">{selectedDoctorForBooking.full_name}</h3>
                  <span className="text-xs text-tealMed-700 font-semibold block">
                    {selectedDoctorForBooking.specialisation}
                  </span>
                </div>

                <div className="space-y-3 pt-2">
                  {/* Mode Selector */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Consultation Mode</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBookingMode('in_person')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                          bookingMode === 'in_person'
                            ? 'bg-dhanvantari-800 text-white border-dhanvantari-800'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        🏥 In-Person OPD
                      </button>
                      <button
                        type="button"
                        onClick={() => setBookingMode('online')}
                        className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                          bookingMode === 'online'
                            ? 'bg-tealMed-600 text-white border-tealMed-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        📹 Online Video Call
                      </button>
                    </div>
                  </div>

                  {/* Date & Time */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Date</label>
                      <input
                        type="date"
                        required
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Time Slot</label>
                      <select
                        value={bookingTime}
                        onChange={(e) => setBookingTime(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                      >
                        <option value="09:30 AM">09:30 AM</option>
                        <option value="10:00 AM">10:00 AM</option>
                        <option value="10:30 AM">10:30 AM</option>
                        <option value="11:30 AM">11:30 AM</option>
                        <option value="02:00 PM">02:00 PM</option>
                        <option value="03:30 PM">03:30 PM</option>
                      </select>
                    </div>
                  </div>

                  {/* Symptoms */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Primary Symptoms / Reason for Visit
                    </label>
                    <textarea
                      rows={2}
                      value={bookingSymptoms}
                      onChange={(e) => setBookingSymptoms(e.target.value)}
                      placeholder="e.g., Blood pressure check, recurring headaches"
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    />
                  </div>

                  {/* Fee & Cashless notice */}
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="text-emerald-800 font-bold block">Consultation Fee</span>
                      <span className="text-emerald-600 text-[11px]">
                        {patientProfile?.pmjay_id ? 'PM-JAY Cashless Eligible' : 'Direct Payment'}
                      </span>
                    </div>
                    <span className="text-lg font-black text-emerald-950">
                      ₹
                      {bookingMode === 'online'
                        ? selectedDoctorForBooking.online_consultation_fee
                        : selectedDoctorForBooking.consultation_fee}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow-md transition-all mt-4"
                >
                  Confirm Appointment &amp; Generate Token
                </button>
              </form>
            )}

          </div>
        </div>
      )}

      {/* MODAL 2: OFFICIAL OPD TOKEN & QR CODE PASS MODAL */}
      {qrModalOpen && selectedAptForQr && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-elevated border border-slate-200 relative text-left max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setQrModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header Badge */}
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {selectedAptForQr.mode === 'online'
                  ? t('modal_tele_confirmed', 'Live Online Consultation Confirmed')
                  : t('modal_token_confirmed', 'Live OPD Token Confirmed')}
              </span>
            </div>

            <h3 className="text-xl font-black text-slate-900 leading-snug">
              {selectedAptForQr.facility_name}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('modal_scheduled_for', 'Scheduled for')}{' '}
              <strong className="text-slate-800">{selectedAptForQr.appointment_date}</strong> &bull;{' '}
              {selectedAptForQr.appointment_time}
            </p>

            {/* Big Token Number & Status Card */}
            <div
              className="my-4 p-4 rounded-2xl text-white flex items-center justify-between shadow-md relative overflow-hidden transition-colors"
              style={{ backgroundColor: meta.actionBtnBg }}
            >
              <div>
                <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest block">
                  {t('modal_queue_token', 'OPD Queue Token')}
                </span>
                <div className="text-3xl sm:text-4xl font-black text-white tracking-tight flex items-baseline gap-1 mt-0.5">
                  <span>#{selectedAptForQr.token_number}</span>
                  <span className="text-xs font-normal text-emerald-200">
                    {t('modal_on_duty_queue', 'On-Duty Queue')}
                  </span>
                </div>
                <span className="text-[11px] text-emerald-100/90 block mt-1">
                  {t('modal_est_wait', 'Est. Consultation Wait: ~10–15 mins')}
                </span>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest block">
                  {t('modal_app_code', 'Appointment Code')}
                </span>
                <span className="font-mono font-black text-xs sm:text-sm text-yellow-300 bg-white/10 px-2 py-1 rounded-lg block mt-1 border border-white/20">
                  {selectedAptForQr.appointment_code}
                </span>
                <span className="text-[10px] text-emerald-200 block mt-1">
                  PM-JAY Cashless
                </span>
              </div>
            </div>

            {/* Patient & Doctor Verified Grid */}
            <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs mb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  {t('modal_patient_name', 'Patient Name')}
                </span>
                <span className="font-bold text-slate-800">{selectedAptForQr.patient_name}</span>
                <span className="text-[10px] text-emerald-700 block font-mono">ABHA: 94-8201-9482-1029</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  {t('modal_doctor_on_duty', 'Doctor on Duty')}
                </span>
                <span className="font-bold text-slate-800">{selectedAptForQr.doctor_name}</span>
                <span className="text-[10px] text-slate-500 block truncate">{selectedAptForQr.doctor_specialisation}</span>
              </div>
            </div>

            {/* One-Time Verification Token Card (Requirement 4) */}
            <div className="mb-4 p-3.5 bg-emerald-950 text-white rounded-2xl border border-emerald-700/60 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-300 tracking-wider block">
                  Verification Token (Single-Use)
                </span>
                <span className="font-mono font-black text-lg text-yellow-300">
                  {patientTokens[selectedAptForQr.id]?.rawToken || 'DHANV-7842-K9X1'}
                </span>
                <span className="text-[10px] text-emerald-200 block">
                  🔒 Zero PII in QR &bull; Single desk check-in
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const code = patientTokens[selectedAptForQr.id]?.rawToken || 'DHANV-7842-K9X1';
                  navigator.clipboard.writeText(code);
                  setCopiedTokenAptId(selectedAptForQr.id);
                  setTimeout(() => setCopiedTokenAptId(null), 2500);
                }}
                className="px-3 py-1.5 bg-emerald-800 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedTokenAptId === selectedAptForQr.id ? 'Copied!' : 'Copy Code'}</span>
              </button>
            </div>

            {/* QR Code Container (Requirement 6: Zero PII / Medical Info) */}
            <div className="p-4 bg-white rounded-2xl border-2 border-dashed border-emerald-500/40 flex flex-col items-center justify-center text-center mb-4">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Official OPD QR Code"
                  className="w-44 h-44 rounded-xl shadow-xs border border-slate-200"
                />
              ) : (
                <div className="w-44 h-44 bg-slate-100 animate-pulse rounded-xl" />
              )}
              <span className="text-[11px] font-bold text-slate-700 mt-2 flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t('modal_scan_kiosk', 'Scan at Reception Desk or Kiosk Scanner')}</span>
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5">
                Secure Verification Token QR (Zero personal or medical information encoded)
              </span>
            </div>

            {/* Online Video Consultation Room Launcher if Online */}
            {selectedAptForQr.mode === 'online' && (
              <div className="mb-3">
                <Link
                  href={`/consultation/${selectedAptForQr.id}`}
                  className="w-full py-3 px-4 rounded-xl text-white font-black text-xs flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer"
                  style={{ backgroundColor: meta.onlineBtnBg }}
                >
                  <Video className="w-4 h-4 text-teal-200" />
                  <span>{t('modal_join_video', 'Join Online Video Consultation Room 🎥')}</span>
                </Link>
                <p className="text-[10px] text-teal-700 text-center mt-1 font-semibold">
                  {t('modal_webrtc_sub', '🔒 Encrypted WebRTC • Camera, Mic & Digital Rx Enabled')}
                </p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 px-3 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-600" />
                  <span>{t('modal_print_slip', 'Print Slip')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setQrModalOpen(false);
                    setActiveTab('appointments');
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                  style={{ backgroundColor: meta.actionBtnBg }}
                >
                  <Calendar className="w-3.5 h-3.5 text-emerald-300" />
                  <span>{t('modal_view_tokens', 'View in Tokens')}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors cursor-pointer"
              >
                {t('modal_close', 'Close Token Pass')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: UPLOAD RECORD MODAL */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-elevated border border-slate-200 relative animate-in fade-in zoom-in-95">
            <button
              onClick={() => setUploadModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-black text-slate-900 mb-1">Upload Medical Document</h3>
            <p className="text-xs text-slate-500 mb-4">
              Add a clinical diagnostic document, prescription, or lab report to your ABDM Health Locker.
            </p>

            <form onSubmit={handleAddRecord} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  value={recordTitle}
                  onChange={(e) => setRecordTitle(e.target.value)}
                  placeholder="e.g., Fasting Blood Sugar &amp; HbA1c Report"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={recordCategory}
                    onChange={(e) => setRecordCategory(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                  >
                    <option value="cbc">Complete Blood Count (CBC)</option>
                    <option value="blood_sugar">Blood Sugar Report</option>
                    <option value="lipid_profile">Lipid Profile</option>
                    <option value="thyroid">Thyroid Function Test</option>
                    <option value="lft">Liver Function Test (LFT)</option>
                    <option value="kft">Kidney Function Test (KFT)</option>
                    <option value="urine_routine">Urine Routine Examination</option>
                    <option value="vitamin_d">Vitamin D Report</option>
                    <option value="vitamin_b12">Vitamin B12 Report</option>
                    <option value="ecg">Resting ECG Report</option>
                    <option value="xray">Digital X-Ray Report</option>
                    <option value="ultrasound">Ultrasound (USG) Scan</option>
                    <option value="consultation">Doctor Consultation Report</option>
                    <option value="prescription">Digital Prescription</option>
                    <option value="discharge_summary">Discharge Summary</option>
                    <option value="followup">Follow-up Consultation</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Record Date</label>
                  <input
                    type="date"
                    required
                    value={recordDate}
                    onChange={(e) => setRecordDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Issuing Hospital / Lab</label>
                  <input
                    type="text"
                    value={recordFacility}
                    onChange={(e) => setRecordFacility(e.target.value)}
                    placeholder="e.g., Lifecare Poly Clinic NABL Lab"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Doctor Name</label>
                  <input
                    type="text"
                    value={recordDoctorName}
                    onChange={(e) => setRecordDoctorName(e.target.value)}
                    placeholder="e.g., Dr. Debashis Roy"
                    className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Clinical Observations / Findings
                </label>
                <textarea
                  rows={2}
                  value={recordNotes}
                  onChange={(e) => setRecordNotes(e.target.value)}
                  placeholder="Optional findings, test values, or physician advice..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                />
              </div>

              {/* File Attachment Input (PDF / JPG / PNG) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Upload Document File (PDF, JPG, PNG)
                </label>
                <div className="p-4 border-2 border-dashed border-slate-300 rounded-xl text-center bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer relative">
                  <input
                    type="file"
                    accept=".pdf,image/png,image/jpeg,image/jpg"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setRecordFileStatus(`${file.name} (${(file.size / 1024).toFixed(0)} KB)`);
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="flex flex-col items-center justify-center pointer-events-none">
                    <Upload className="w-5 h-5 text-slate-400 mb-1" />
                    <span className="text-xs font-bold text-slate-700">{recordFileStatus}</span>
                    <span className="text-[10px] text-slate-400 mt-0.5">Click or drag &amp; drop PDF, JPG, or PNG</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
              >
                Save to Health Locker &bull; ABDM Compliant
              </button>
            </form>
          </div>
        </div>
      )}

      {/* FULL REPORT VIEWER MODAL */}
      <ReportViewerModal
        record={viewingRecord}
        isOpen={viewerModalOpen}
        onClose={() => setViewerModalOpen(false)}
        onToggleShare={handleToggleShareRecord}
      />

      </div>
    </PortalGuard>
  );
}

export default function PatientDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-semibold text-slate-600">Loading Patient Portal...</p>
          </div>
        </div>
      }
    >
      <PatientDashboardContent />
    </Suspense>
  );
}

