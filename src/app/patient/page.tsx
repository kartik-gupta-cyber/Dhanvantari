'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  ExternalLink,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';

export default function PatientDashboardPage() {
  const router = useRouter();
  const { user, role, patientProfile } = useAuth();

  // Active Tab
  const [activeTab, setActiveTab] = useState<'facilities' | 'doctors' | 'appointments' | 'reports' | 'insurance'>('facilities');

  // Facilities & Filters
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);

  // Search & Filters for Facilities
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>({
    lat: 23.836,
    lng: 91.289,
  });
  const [locationName, setLocationName] = useState('Agartala, West Tripura');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [radiusKm, setRadiusKm] = useState(15);
  const [openNowOnly, setOpenNowOnly] = useState(false);
  const [bedsOnly, setBedsOnly] = useState(false);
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
  const [recordCategory, setRecordCategory] = useState<MedicalRecordCategory>('lab_report');
  const [recordDate, setRecordDate] = useState(new Date().toISOString().split('T')[0]);
  const [recordFacility, setRecordFacility] = useState('');
  const [recordNotes, setRecordNotes] = useState('');

  // Load state from universal storage
  const loadData = () => {
    setHospitals(storage.getHospitals());
    setClinics(storage.getClinics());
    setDoctors(storage.getDoctors());
    setAppointments(storage.getAppointments());
    setMedicalRecords(storage.getMedicalRecords());
  };

  useEffect(() => {
    loadData();
  }, []);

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

  // Filter Facilities by service, beds, radius
  const filteredHospitals = hospitals.filter((h) => {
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
    if (bedsOnly) return false; // Clinics typically don't hold overnight hospital beds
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

  // Open QR Code Modal
  const openQrModal = async (apt: Appointment) => {
    setSelectedAptForQr(apt);
    try {
      const url = await QRCode.toDataURL(
        JSON.stringify({
          appointment_code: apt.appointment_code,
          ref: apt.qr_code_hash,
          patient: apt.patient_name,
          doctor: apt.doctor_name,
          mode: apt.mode,
          timestamp: apt.appointment_date,
        }),
        { width: 260, margin: 2, color: { dark: '#0a3d24', light: '#ffffff' } }
      );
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

  // Handle Add Medical Record
  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recordTitle) return;

    storage.addMedicalRecord({
      patient_id: user?.id || 'patient-001',
      title: recordTitle,
      category: recordCategory,
      record_date: recordDate,
      file_url: '/sample-reports/document.pdf',
      file_type: 'application/pdf',
      file_size_kb: 450,
      facility_name: recordFacility || 'General Lab',
      notes: recordNotes,
      is_abha_synced: true,
      shared_with_doctors: ['doc-001', 'doc-002'],
    });

    loadData();
    setUploadModalOpen(false);
    setRecordTitle('');
    setRecordNotes('');
    alert('Medical record successfully added to your encrypted Health Locker!');
  };

  return (
    <div className="bg-slate-50 min-h-screen py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Patient Profile & Welcome Strip */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-2xl bg-dhanvantari-800 text-white font-extrabold flex items-center justify-center text-xl shadow-md shrink-0">
              {user?.full_name ? user.full_name.substring(0, 2).toUpperCase() : 'BD'}
              <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-[10px] text-white">
                ✓
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  {user?.full_name || 'Biplab Debnath'}
                </h1>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                  ABDM Verified
                </span>
                {patientProfile?.pmjay_id && (
                  <span className="text-[11px] font-bold text-tealMed-800 bg-tealMed-100 px-2 py-0.5 rounded-full">
                    PM-JAY Active
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-3">
                <span>ABHA ID: <strong className="text-slate-700 font-mono">{patientProfile?.abha_id || '94-8201-9482-1029'}</strong></span>
                <span>&bull;</span>
                <span>Blood: <strong className="text-slate-700">{patientProfile?.blood_group || 'B+ Positive'}</strong></span>
                <span>&bull;</span>
                <span>Location: <strong className="text-slate-700">{patientProfile?.city || 'Agartala'}, {patientProfile?.state || 'Tripura'}</strong></span>
              </div>
            </div>
          </div>

          {/* Quick Health Snapshots */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">PM-JAY Cover</span>
              <span className="text-lg font-black text-emerald-900">₹5,00,000</span>
              <span className="text-[10px] text-emerald-600 block">Cashless Ready</span>
            </div>

            <div className="bg-tealMed-50 border border-tealMed-200 rounded-2xl px-4 py-2.5 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 block">Appointments</span>
              <span className="text-lg font-black text-tealMed-900">{appointments.length} Total</span>
              <span className="text-[10px] text-tealMed-600 block">Active Records</span>
            </div>

            <Link
              href="/emergency"
              className="bg-red-600 hover:bg-red-700 text-white rounded-2xl px-4 py-2.5 text-left shadow-sm transition-colors flex items-center gap-2 group animate-pulse"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-300 animate-ping" />
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider block text-red-100">Quick SOS</span>
                <span className="text-sm font-extrabold block">Emergency</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="bg-white rounded-2xl p-2 shadow-soft border border-slate-200 flex overflow-x-auto gap-2 text-xs sm:text-sm font-bold">
          <button
            onClick={() => setActiveTab('facilities')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'facilities'
                ? 'bg-dhanvantari-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Building2 className="w-4 h-4" />
            Find Facilities &amp; Beds
          </button>

          <button
            onClick={() => setActiveTab('doctors')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'doctors'
                ? 'bg-dhanvantari-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Stethoscope className="w-4 h-4" />
            Find Verified Doctors
          </button>

          <button
            onClick={() => setActiveTab('appointments')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'appointments'
                ? 'bg-dhanvantari-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Appointments &amp; Tokens ({appointments.length})
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'reports'
                ? 'bg-dhanvantari-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            Health Locker ({medicalRecords.length})
          </button>

          <button
            onClick={() => setActiveTab('insurance')}
            className={`px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'insurance'
                ? 'bg-dhanvantari-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Shield className="w-4 h-4 text-emerald-500" />
            PM-JAY Ayushman Card
          </button>
        </div>

        {/* TAB 1: FACILITY DISCOVERY & LIVE LEAFLET MAP */}
        {activeTab === 'facilities' && (
          <div className="space-y-6">
            
            {/* Filter Tray */}
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                
                {/* Location Search + GPS */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Location / Village / Pincode
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={locationName}
                      onChange={(e) => setLocationName(e.target.value)}
                      className="w-full pl-3 pr-14 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    />
                    <button
                      type="button"
                      onClick={handleUseGps}
                      className="absolute right-1 px-2.5 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold rounded-lg transition-colors"
                      title="Use device GPS"
                    >
                      GPS
                    </button>
                  </div>
                </div>

                {/* Service Filter */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Required Medical Service
                  </label>
                  <select
                    value={serviceFilter}
                    onChange={(e) => setServiceFilter(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                  >
                    <option value="all">All Medical Services</option>
                    <option value="Emergency">24x7 Emergency / Trauma</option>
                    <option value="ICU">ICU &amp; CCU Beds</option>
                    <option value="Cardiology">Cardiology &amp; Cath Lab</option>
                    <option value="Maternity">Maternity &amp; Antenatal</option>
                    <option value="Pediatrics">Pediatrics &amp; Child Care</option>
                    <option value="General OPD">General OPD &amp; Fever Clinic</option>
                    <option value="PM-JAY">PM-JAY Cashless Facility</option>
                  </select>
                </div>

                {/* Distance Slider */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Distance Radius
                    </label>
                    <span className="text-xs font-bold text-dhanvantari-800">Within {radiusKm} km</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="50"
                    value={radiusKm}
                    onChange={(e) => setRadiusKm(Number(e.target.value))}
                    className="w-full accent-dhanvantari-800 cursor-pointer"
                  />
                </div>

                {/* Real-time Beds Toggle */}
                <div className="flex items-end pb-1 gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={bedsOnly}
                      onChange={(e) => setBedsOnly(e.target.checked)}
                      className="w-4 h-4 text-dhanvantari-800 rounded border-slate-300"
                    />
                    Free Beds Only
                  </label>
                </div>

              </div>
            </div>

            {/* Split Discovery Workspace: Cards on Left, Map on Right */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Column: Facility Cards */}
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <span>
                    Found {filteredHospitals.length + filteredClinics.length} Facilities Nearby
                  </span>
                  <span>Sorted by Nearest</span>
                </div>

                {/* Hospital Cards */}
                {filteredHospitals.map((h) => {
                  const dist = userLocation
                    ? calculateDistanceKm(userLocation.lat, userLocation.lng, h.latitude, h.longitude)
                    : null;

                  return (
                    <div
                      key={h.id}
                      className="bg-white rounded-2xl p-5 shadow-soft border border-slate-200 hover:border-blue-400 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                            🏥 {h.facility_type}
                          </span>
                          {dist !== null && (
                            <span className="text-xs font-bold text-emerald-700">
                              📍 {formatDistance(dist)} away
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-slate-900">{h.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{h.address}</p>

                        {/* Bed Statistics Pill */}
                        <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                          <div>
                            <span className="text-slate-500 block text-[10px]">Free Beds:</span>
                            <span className="font-bold text-slate-900">
                              {h.available_beds} / {h.total_beds}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">ICU Beds:</span>
                            <span className="font-bold text-blue-700">{h.icu_beds_available}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">Oxygen:</span>
                            <span className="font-bold text-emerald-700">{h.oxygen_beds_available}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">Ventilators:</span>
                            <span className="font-bold text-purple-700">{h.ventilator_beds_available}</span>
                          </div>
                        </div>

                        {/* Service Badges */}
                        <div className="mt-3 flex flex-wrap gap-1">
                          {h.available_services.slice(0, 3).map((s, idx) => (
                            <span
                              key={idx}
                              className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded"
                            >
                              {s}
                            </span>
                          ))}
                          {h.available_services.length > 3 && (
                            <span className="text-[10px] font-semibold text-slate-400">
                              +{h.available_services.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <a
                          href={`tel:${h.emergency_phone}`}
                          className="font-bold text-red-600 hover:text-red-700 flex items-center gap-1"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {h.emergency_phone}
                        </a>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${h.latitude},${h.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold flex items-center gap-1 transition-colors"
                        >
                          Directions ↗
                        </a>
                      </div>
                    </div>
                  );
                })}

                {/* Clinic Cards */}
                {filteredClinics.map((c) => {
                  const dist = userLocation
                    ? calculateDistanceKm(userLocation.lat, userLocation.lng, c.latitude, c.longitude)
                    : null;

                  return (
                    <div
                      key={c.id}
                      className="bg-white rounded-2xl p-5 shadow-soft border border-slate-200 hover:border-tealMed-400 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 bg-tealMed-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                            🩺 {c.clinic_type}
                          </span>
                          {dist !== null && (
                            <span className="text-xs font-bold text-emerald-700">
                              📍 {formatDistance(dist)} away
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold text-slate-900">{c.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{c.address}</p>

                        <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                          <div>
                            <span className="text-slate-500 block text-[10px]">Consultation Fee:</span>
                            <span className="font-bold text-slate-900">₹{c.consultation_fee}</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[10px]">Verification:</span>
                            <span className="font-bold text-emerald-700">✓ State Certified</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <a
                          href={`tel:${c.phone}`}
                          className="font-bold text-tealMed-700 hover:text-tealMed-800 flex items-center gap-1"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {c.phone}
                        </a>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${c.latitude},${c.longitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold flex items-center gap-1 transition-colors"
                        >
                          Directions ↗
                        </a>
                      </div>
                    </div>
                  );
                })}

                {filteredHospitals.length === 0 && filteredClinics.length === 0 && (
                  <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-300">
                    <p className="text-sm text-slate-500">No healthcare facilities found within {radiusKm} km radius.</p>
                    <button
                      onClick={() => setRadiusKm(30)}
                      className="mt-3 px-4 py-2 bg-dhanvantari-800 text-white rounded-xl text-xs font-bold"
                    >
                      Expand Radius to 30 km
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Real Interactive Leaflet Map */}
              <div className="lg:col-span-7 sticky top-24">
                <div className="bg-white rounded-3xl p-4 shadow-soft border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Interactive Healthcare Surveillance Map
                      </span>
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500">
                      OpenStreetMap &bull; Leaflet Real-time Tiles
                    </span>
                  </div>

                  <div className="h-[520px] w-full rounded-2xl overflow-hidden">
                    <FacilityMap
                      userLocation={userLocation}
                      hospitals={filteredHospitals}
                      clinics={filteredClinics}
                      radiusKm={radiusKm}
                      onSelectFacility={(f) => setSelectedFacility(f)}
                    />
                  </div>
                </div>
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
                      className="py-2.5 px-3 rounded-xl bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs shadow-sm transition-colors text-center"
                    >
                      Book OPD
                    </button>
                    <button
                      onClick={() => initiateBooking(doc, 'online')}
                      className="py-2.5 px-3 rounded-xl bg-tealMed-600 hover:bg-tealMed-700 text-white font-bold text-xs shadow-sm transition-colors flex items-center justify-center gap-1"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Consult Online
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
                      className="px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <QrCode className="w-4 h-4 text-dhanvantari-800" />
                      View QR Token
                    </button>

                    {/* Online Consultation Room Launcher */}
                    {apt.mode === 'online' && (
                      <Link
                        href={`/consultation/${apt.id}`}
                        className="px-4 py-2 rounded-xl bg-tealMed-600 hover:bg-tealMed-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
                      >
                        <Video className="w-4 h-4" />
                        Join Video Room
                      </Link>
                    )}

                    {/* Patient Confirm Visit Button */}
                    {!apt.patient_confirmed && apt.status !== 'cancelled' && (
                      <button
                        onClick={() => handlePatientConfirmVisit(apt.id)}
                        className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs transition-colors"
                        title="Confirm you attended this consultation"
                      >
                        Confirm Visit
                      </button>
                    )}

                    {apt.patient_confirmed && (
                      <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Patient Confirmed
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

        {/* TAB 4: HEALTH LOCKER & LAB REPORTS */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Encrypted Health Locker</h2>
                <p className="text-xs text-slate-500">
                  ABDM compliant storage for lab reports, radiology scans, and digital prescriptions.
                </p>
              </div>

              <button
                onClick={() => setUploadModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs shadow-sm flex items-center gap-2 transition-colors self-start"
              >
                <Upload className="w-4 h-4" />
                Upload New Health Record
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {medicalRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200 hover:border-emerald-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-800 bg-tealMed-50 px-2.5 py-0.5 rounded-full capitalize">
                        {rec.category.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold">{rec.record_date}</span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 leading-snug">{rec.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{rec.facility_name}</p>

                    {rec.notes && (
                      <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 mt-3 leading-relaxed">
                        {rec.notes}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-[11px] font-mono text-slate-400">PDF &bull; {rec.file_size_kb} KB</span>
                    <button
                      onClick={() => alert(`Opening encrypted record: ${rec.title}`)}
                      className="font-bold text-dhanvantari-800 hover:text-emerald-700 flex items-center gap-1"
                    >
                      View Document ↗
                    </button>
                  </div>
                </div>
              ))}
            </div>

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
                  Your appointment ID has been generated and registered in the DHANVANTRI hospital network.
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

      {/* MODAL 2: QR CODE PASS MODAL */}
      {qrModalOpen && selectedAptForQr && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 sm:p-8 shadow-elevated border border-slate-200 relative text-center">
            <button
              onClick={() => setQrModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest block mb-1">
              Official Consultation Token
            </span>
            <h3 className="text-lg font-black text-slate-900">
              {selectedAptForQr.facility_name}
            </h3>

            <div className="my-5 p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 flex flex-col items-center">
              {qrDataUrl ? (
                <img src={qrDataUrl} alt="Appointment QR Code" className="w-48 h-48 rounded-xl shadow-sm" />
              ) : (
                <div className="w-48 h-48 bg-slate-200 animate-pulse rounded-xl" />
              )}
              <span className="mt-2 text-xs font-mono font-bold text-slate-800">
                {selectedAptForQr.appointment_code}
              </span>
              <span className="text-[10px] text-slate-500">Token #{selectedAptForQr.token_number}</span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed mb-4">
              Present this QR at the reception scanner or clinic check-in desk to record your arrival.
            </p>

            <button
              onClick={() => setQrModalOpen(false)}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl"
            >
              Close Token Pass
            </button>
          </div>
        </div>
      )}

      {/* MODAL 3: UPLOAD RECORD MODAL */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-elevated border border-slate-200 relative">
            <button
              onClick={() => setUploadModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-black text-slate-900 mb-1">Upload Medical Document</h3>
            <p className="text-xs text-slate-500 mb-4">
              Add a clinical record to your end-to-end encrypted ABDM Health Locker.
            </p>

            <form onSubmit={handleAddRecord} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Document Title *</label>
                <input
                  type="text"
                  required
                  value={recordTitle}
                  onChange={(e) => setRecordTitle(e.target.value)}
                  placeholder="e.g., Blood Sugar Fasting &amp; HbA1c"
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
                    <option value="lab_report">Lab Report</option>
                    <option value="prescription">Prescription</option>
                    <option value="radiology">Radiology / X-Ray</option>
                    <option value="discharge_summary">Discharge Summary</option>
                    <option value="vaccination">Vaccination Record</option>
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

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Issuing Hospital / Lab</label>
                <input
                  type="text"
                  value={recordFacility}
                  onChange={(e) => setRecordFacility(e.target.value)}
                  placeholder="e.g., AGMC Pathology Lab"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Clinical Observations / Notes</label>
                <textarea
                  rows={2}
                  value={recordNotes}
                  onChange={(e) => setRecordNotes(e.target.value)}
                  placeholder="Optional doctor remarks or test values"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                />
              </div>

              <div className="p-3 border-2 border-dashed border-slate-300 rounded-xl text-center text-xs text-slate-500">
                📄 File Attachment (PDF / JPG simulated)
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
              >
                Save to Health Locker
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
