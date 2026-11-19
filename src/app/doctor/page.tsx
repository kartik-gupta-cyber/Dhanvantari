'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { storage } from '@/lib/storage';
import {
  DoctorProfile,
  Appointment,
  Prescription,
  MedicalRecord,
  PrescriptionMedicine,
} from '@/types';
import {
  Stethoscope,
  Calendar,
  Clock,
  Video,
  FileText,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  Send,
  X,
  Search,
  Eye,
  ShieldCheck,
  Lock,
  MessageSquare,
  Filter,
  User,
  Building2,
  Activity,
  Printer,
  ChevronRight,
  ClipboardList,
} from 'lucide-react';
import PortalGuard from '@/components/common/PortalGuard';
import ReportViewerModal from '@/components/records/ReportViewerModal';
import { getAllDemoPatients, DEMO_DISCLAIMER } from '@/lib/demo-patients';

const REPORT_CATEGORIES = [
  { id: 'all', label: 'All Reports' },
  { id: 'cbc', label: 'CBC' },
  { id: 'blood_sugar', label: 'Blood Sugar' },
  { id: 'lipid', label: 'Lipid Profile' },
  { id: 'thyroid', label: 'Thyroid' },
  { id: 'lft', label: 'LFT' },
  { id: 'kft', label: 'KFT' },
  { id: 'urine', label: 'Urine Routine' },
  { id: 'vitamin_d', label: 'Vitamin D' },
  { id: 'vitamin_b12', label: 'Vitamin B12' },
  { id: 'ecg', label: 'ECG' },
  { id: 'xray', label: 'X-Ray' },
  { id: 'ultrasound', label: 'Ultrasound' },
  { id: 'consultation', label: 'Consultation' },
  { id: 'prescription', label: 'Prescription' },
  { id: 'discharge', label: 'Discharge' },
  { id: 'followup', label: 'Follow-up' },
];

export default function DoctorPortalPage() {
  const router = useRouter();
  const { user, role, doctorProfile } = useAuth();

  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [patientRecords, setPatientRecords] = useState<MedicalRecord[]>([]);

  // Navigation tab
  const [activeTab, setActiveTab] = useState<'queue' | 'online' | 'records' | 'prescriptions' | 'schedule'>('queue');

  // Medical Records Filtering & Search
  const [selectedPatientFilter, setSelectedPatientFilter] = useState<string>('patient-001');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [recordsSearchQuery, setRecordsSearchQuery] = useState('');

  // Report Viewer Modal State
  const [previewRecord, setPreviewRecord] = useState<MedicalRecord | null>(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);

  // Doctor Clinical Note Modal State
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [selectedRecordForNote, setSelectedRecordForNote] = useState<MedicalRecord | null>(null);
  const [doctorNoteText, setDoctorNoteText] = useState('');

  // Suggest Follow-up Modal State
  const [followupModalOpen, setFollowupModalOpen] = useState(false);
  const [followupPatientName, setFollowupPatientName] = useState('');
  const [followupDate, setFollowupDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  );
  const [followupReason, setFollowupReason] = useState('Routine review and clinical re-assessment');

  // Prescription Modal State
  const [rxModalOpen, setRxModalOpen] = useState(false);
  const [selectedAptForRx, setSelectedAptForRx] = useState<Partial<Appointment> | null>(null);
  const [rxDiagnosis, setRxDiagnosis] = useState('');
  const [rxNotes, setRxNotes] = useState('');
  const [rxMedicines, setRxMedicines] = useState<PrescriptionMedicine[]>([
    {
      name: 'Tab. Paracetamol 650 mg',
      dosage: '650 mg',
      frequency: '1-0-1 (Twice daily after meals)',
      duration: '5 Days',
      instructions: 'Take when fever > 100°F',
    },
  ]);
  const [rxLabTests, setRxLabTests] = useState('Complete Blood Count (CBC)');
  const [rxAdvice, setRxAdvice] = useState('Adequate hydration, warm water gargles, 7-8 hours sleep.');
  const [rxFollowUp, setRxFollowUp] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  );

  const demoPatientsList = getAllDemoPatients();

  const loadData = () => {
    const docs = storage.getDoctors();
    const currentDoc =
      docs.find((d) => d.user_id === user?.id || d.email === user?.email) || docs[0];
    setDoctor(currentDoc);

    const allApts = storage.getAppointments();
    setAppointments(allApts);

    const allRx = storage.getPrescriptions();
    setPrescriptions(allRx);

    const allRecs = storage.getMedicalRecords();
    setPatientRecords(allRecs);
  };

  useEffect(() => {
    loadData();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab');
      if (tab === 'online') setActiveTab('online');
      if (tab === 'records') setActiveTab('records');
      if (tab === 'queue') setActiveTab('queue');
      if (tab === 'prescriptions') setActiveTab('prescriptions');
      if (tab === 'schedule') setActiveTab('schedule');
    }
  }, [user]);

  const onlineAppointments = appointments.filter((apt) => apt.mode === 'online');

  // Simulate an incoming patient online teleconsultation
  const handleSimulateOnlineCall = () => {
    const randomPatient = demoPatientsList[Math.floor(Math.random() * Math.min(demoPatientsList.length, 5))];
    storage.createAppointment({
      appointment_code: `DHANV-TELE-${Math.floor(1000 + Math.random() * 9000)}`,
      patient_id: randomPatient.user.id,
      patient_name: randomPatient.user.full_name,
      patient_phone: randomPatient.user.phone || '+919436100200',
      doctor_id: doctor?.id || 'doc-002',
      doctor_name: doctor?.full_name || 'Dr. Debashis Roy',
      doctor_specialisation: doctor?.specialisation || 'Cardiology & Internal Medicine',
      facility_name: 'Dhanvantari Tele-Consultation Hub',
      appointment_date: new Date().toISOString().split('T')[0],
      appointment_time: 'Now • Waiting in Room',
      mode: 'online',
      token_number: Math.floor(1 + Math.random() * 20),
      symptoms: 'Patient request for urgent video consultation: sudden palpitation & fatigue',
      status: 'confirmed',
      qr_code_hash: `TELE-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      consultation_fee: doctor?.online_consultation_fee || 500,
      payment_status: 'pmjay_cashless',
    });
    loadData();
  };

  const handleCompleteConsultation = (aptId: string) => {
    storage.updateAppointmentStatus(aptId, 'consultation_completed');
    loadData();
  };

  // Add / Remove medicine in prescription form
  const handleAddMedicine = () => {
    setRxMedicines((prev) => [
      ...prev,
      {
        name: '',
        dosage: '',
        frequency: '1-0-1',
        duration: '5 Days',
        instructions: 'After meals',
      },
    ]);
  };

  const handleRemoveMedicine = (index: number) => {
    setRxMedicines((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (
    index: number,
    field: keyof PrescriptionMedicine,
    value: string
  ) => {
    setRxMedicines((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Submit Prescription
  const handleIssuePrescription = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAptForRx || !doctor) return;

    storage.createPrescription({
      appointment_id: selectedAptForRx.id || `direct-${Date.now()}`,
      doctor_id: doctor.id,
      doctor_name: doctor.full_name,
      patient_id: selectedAptForRx.patient_id || 'patient-001',
      patient_name: selectedAptForRx.patient_name || 'Biplab Debnath',
      diagnosis: rxDiagnosis || 'General Clinical Evaluation',
      clinical_notes: rxNotes,
      medicines: rxMedicines.filter((m) => m.name.trim() !== ''),
      lab_tests_recommended: rxLabTests ? rxLabTests.split(',').map((t) => t.trim()) : [],
      diet_lifestyle_advice: rxAdvice,
      follow_up_date: rxFollowUp,
    });

    loadData();
    setRxModalOpen(false);
    alert('Digital Prescription successfully signed and issued to patient!');
  };

  const openPrescriptionModalForApt = (apt: Appointment) => {
    setSelectedAptForRx(apt);
    setRxDiagnosis(apt.symptoms || '');
    setRxModalOpen(true);
  };

  const openPrescriptionModalForPatient = (patientId: string, patientName: string) => {
    setSelectedAptForRx({
      id: `rx-direct-${Date.now()}`,
      appointment_code: `DHANV-RX-${Math.floor(1000 + Math.random() * 9000)}`,
      patient_id: patientId,
      patient_name: patientName,
    });
    setRxDiagnosis('Clinical follow-up review');
    setRxModalOpen(true);
  };

  // Open Clinical Note Modal
  const openNoteModal = (record: MedicalRecord) => {
    setSelectedRecordForNote(record);
    setDoctorNoteText(record.doctor_remarks || '');
    setNoteModalOpen(true);
  };

  // Save Clinical Note
  const handleSaveClinicalNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecordForNote) return;

    storage.updateRecordDoctorRemarks(selectedRecordForNote.id, doctorNoteText);
    loadData();
    setNoteModalOpen(false);
    alert('Clinical observation note saved to patient record!');
  };

  // Filter medical records
  const filteredRecords = patientRecords.filter((rec) => {
    // Patient filter
    if (selectedPatientFilter !== 'all' && rec.patient_id !== selectedPatientFilter) {
      return false;
    }
    // Category filter
    if (selectedCategoryFilter !== 'all' && rec.category !== selectedCategoryFilter) {
      return false;
    }
    // Search query
    if (recordsSearchQuery.trim()) {
      const q = recordsSearchQuery.toLowerCase();
      const matchTitle = rec.title?.toLowerCase().includes(q);
      const matchPatient = rec.patient_name?.toLowerCase().includes(q);
      const matchLab = rec.sample_lab_name?.toLowerCase().includes(q) || rec.facility_name?.toLowerCase().includes(q);
      const matchFindings = rec.findings?.toLowerCase().includes(q) || rec.impression?.toLowerCase().includes(q);
      if (!matchTitle && !matchPatient && !matchLab && !matchFindings) {
        return false;
      }
    }
    return true;
  });

  return (
    <PortalGuard requiredRole="doctor">
      {doctor ? (
        <div className="bg-slate-50 min-h-screen py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            
            {/* Verification Status Banner if Pending */}
            {doctor.verification_status === 'pending' && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm flex items-start gap-3 shadow-sm">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-bold block mb-0.5">Application Pending State Council Verification</strong>
                  <span>
                    Your doctor registration (Reg No: <span className="font-mono font-bold">{doctor.medical_registration_number}</span>) is awaiting review by the Super Admin health panel. You can manage internal consultation templates while verification is in progress.
                  </span>
                </div>
              </div>
            )}

            {/* Doctor Profile Banner */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-tealMed-800 text-white font-black flex items-center justify-center text-xl shadow-md shrink-0">
                  {doctor.full_name.substring(4, 6).toUpperCase()}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                      {doctor.full_name}
                    </h1>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize ${
                        doctor.verification_status === 'verified'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      ● {doctor.verification_status}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-tealMed-50 text-tealMed-800 border border-tealMed-200">
                      ABDM Registered Practitioner
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-700">{doctor.specialisation}</span>
                    <span>&bull;</span>
                    <span className="font-mono text-[11px]">NMC Reg: {doctor.medical_registration_number}</span>
                    <span>&bull;</span>
                    <span>{doctor.qualification}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <div className="bg-tealMed-50 border border-tealMed-200 rounded-2xl px-4 py-2.5 text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 block">Experience</span>
                  <span className="text-lg font-black text-tealMed-900">{doctor.experience_years} Years</span>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5 text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">OPD Fee</span>
                  <span className="text-lg font-black text-emerald-900">₹{doctor.consultation_fee}</span>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 block">Online Fee</span>
                  <span className="text-lg font-black text-slate-900">₹{doctor.online_consultation_fee}</span>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="bg-white rounded-2xl p-2 shadow-soft border border-slate-200 flex flex-wrap gap-2">
              <button
                onClick={() => setActiveTab('queue')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-colors ${
                  activeTab === 'queue'
                    ? 'bg-dhanvantari-800 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>Consultation Queue</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  activeTab === 'queue' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {appointments.length}
                </span>
              </button>

              {/* Online Teleconsultations Tab Button */}
              <button
                type="button"
                onClick={() => setActiveTab('online')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                  activeTab === 'online'
                    ? 'text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
                style={activeTab === 'online' ? { backgroundColor: '#0d9488' } : undefined}
              >
                <Video className={`w-4 h-4 ${activeTab === 'online' ? 'text-teal-200' : 'text-teal-600'}`} />
                <span>Online Teleconsultations</span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  activeTab === 'online' ? 'bg-white/25 text-white' : 'bg-teal-100 text-teal-800'
                }`}>
                  {onlineAppointments.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('records')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-colors ${
                  activeTab === 'records'
                    ? 'bg-dhanvantari-800 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Patient Medical Records (ABDM Locker)</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  activeTab === 'records' ? 'bg-white/20 text-white' : 'bg-tealMed-100 text-tealMed-800'
                }`}>
                  {patientRecords.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('prescriptions')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-colors ${
                  activeTab === 'prescriptions'
                    ? 'bg-dhanvantari-800 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Stethoscope className="w-4 h-4" />
                <span>Issued Prescriptions</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  activeTab === 'prescriptions' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {prescriptions.length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('schedule')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-colors ${
                  activeTab === 'schedule'
                    ? 'bg-dhanvantari-800 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>OPD &amp; Tele-Consult Schedule</span>
              </button>
            </div>

            {/* TAB 1: CONSULTATION QUEUE */}
            {activeTab === 'queue' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Column: Scheduled Appointments & Actions */}
                <div className="lg:col-span-8 space-y-6">
                  <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200">
                    <div className="flex items-center justify-between mb-5">
                      <div>
                        <h2 className="text-lg font-black text-slate-900 tracking-tight">
                          Patient Consultation Queue
                        </h2>
                        <p className="text-xs text-slate-500">
                          Review upcoming appointments, examine shared diagnostic records, initiate video calls, and sign prescriptions.
                        </p>
                      </div>
                      <span className="text-xs font-bold text-dhanvantari-800 bg-emerald-50 px-2.5 py-1 rounded-lg">
                        {appointments.length} Consultations
                      </span>
                    </div>

                    <div className="space-y-4">
                      {appointments.map((apt) => (
                        <div
                          key={apt.id}
                          className="p-5 rounded-2xl border border-slate-200 hover:border-tealMed-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                                {apt.appointment_code}
                              </span>
                              <span className="text-xs font-bold text-tealMed-800">
                                Token #{apt.token_number}
                              </span>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                                  apt.status === 'cross_verified'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : apt.status === 'consultation_completed'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {apt.status.replace('_', ' ')}
                              </span>
                            </div>

                            <h3 className="text-base font-bold text-slate-900">{apt.patient_name}</h3>
                            <p className="text-xs text-slate-500">
                              {apt.appointment_date} at {apt.appointment_time} &bull; Mode:{' '}
                              <span className="font-semibold capitalize text-slate-700">{apt.mode}</span>
                            </p>
                            {apt.symptoms && (
                              <p className="text-xs text-slate-600 mt-1 italic">
                                "{apt.symptoms}"
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {/* View Records Button */}
                            <button
                              onClick={() => {
                                setSelectedPatientFilter(apt.patient_id);
                                setActiveTab('records');
                              }}
                              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-colors"
                              title="Inspect patient digital health records"
                            >
                              <FileText className="w-4 h-4 text-tealMed-700" />
                              View Records
                            </button>

                            {/* Video Consultation launcher */}
                            {apt.mode === 'online' && (
                              <Link
                                href={`/consultation/${apt.id}`}
                                className="px-3 py-2 bg-tealMed-600 hover:bg-tealMed-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-colors"
                              >
                                <Video className="w-4 h-4" />
                                Join Video
                              </Link>
                            )}

                            {/* Author Prescription Button */}
                            <button
                              onClick={() => openPrescriptionModalForApt(apt)}
                              className="px-3.5 py-2 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-colors"
                            >
                              <Stethoscope className="w-4 h-4" />
                              Write Rx
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right Column: Quick Records & Summary */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Quick Patient Shared Documents */}
                  <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200">
                    <div className="flex items-center justify-between mb-2">
                      <h2 className="text-base font-black text-slate-900 tracking-tight">
                        Recently Consented Records
                      </h2>
                      <button
                        onClick={() => setActiveTab('records')}
                        className="text-xs font-bold text-tealMed-700 hover:text-tealMed-800 flex items-center gap-0.5"
                      >
                        All ({patientRecords.length}) <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 mb-4">
                      Clinical reports shared by patients prior to consultation under ABDM framework.
                    </p>

                    <div className="space-y-3">
                      {patientRecords.slice(0, 5).map((rec) => (
                        <div key={rec.id} className="p-3.5 rounded-xl border border-slate-200 text-xs hover:border-tealMed-300 transition-all bg-slate-50/50">
                          <div className="flex justify-between items-start gap-2">
                            <span className="font-bold text-slate-800 line-clamp-1">{rec.title}</span>
                            <span className="text-[10px] text-slate-400 font-mono shrink-0">{rec.record_date}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold text-slate-600 bg-white border px-1.5 py-0.5 rounded capitalize">
                              {rec.patient_name || 'Demo Patient'}
                            </span>
                            <span className="text-[10px] text-tealMed-700 font-bold capitalize">
                              {rec.category.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-100">
                            <button
                              onClick={() => {
                                setPreviewRecord(rec);
                                setPreviewModalOpen(true);
                              }}
                              className="text-[11px] font-bold text-dhanvantari-800 hover:text-emerald-700 flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3" /> Preview Report
                            </button>
                            <button
                              onClick={() => openNoteModal(rec)}
                              className="text-[11px] font-bold text-slate-600 hover:text-tealMed-800 flex items-center gap-1"
                            >
                              <MessageSquare className="w-3 h-3" /> Add Note
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Security Notice */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 text-xs text-emerald-950 space-y-2">
                    <div className="flex items-center gap-2 font-bold text-emerald-900">
                      <ShieldCheck className="w-4 h-4 text-emerald-700" />
                      <span>ABDM Consent &amp; Privacy Enforced</span>
                    </div>
                    <p className="text-emerald-800 leading-relaxed text-[11px]">
                      Access to diagnostic reports and clinical documents is granted strictly under the National Digital Health Mission consent architecture. Unauthorized cross-patient queries are blocked.
                    </p>
                  </div>

                </div>
              </div>
            )}

            {/* TAB: ONLINE TELECONSULTATIONS (REAL-TIME WEBRTC VIDEO CARE) */}
            {activeTab === 'online' && (
              <div className="space-y-6">
                
                {/* Telemedicine Station Header Banner */}
                <div
                  className="rounded-3xl p-6 sm:p-7 text-white shadow-soft relative overflow-hidden"
                  style={{ backgroundColor: '#0c3933', color: '#ffffff' }}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold mb-2 border"
                        style={{
                          backgroundColor: 'rgba(255, 255, 255, 0.12)',
                          borderColor: 'rgba(255, 255, 255, 0.25)',
                          color: '#a7f3d0',
                        }}
                      >
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                        <span>Live Telemedicine &amp; Remote Care Station</span>
                      </div>
                      <h2 className="text-2xl font-black tracking-tight" style={{ color: '#ffffff' }}>
                        Online Video Consultations
                      </h2>
                      <p className="text-xs sm:text-sm max-w-2xl mt-1 text-emerald-100/90 leading-relaxed">
                        High-definition WebRTC encrypted video consultations, real-time in-call chat, digital prescription signing, and instant access to patient diagnostic records.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={handleSimulateOnlineCall}
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-md transition-all cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Simulate Incoming Patient Call</span>
                      </button>
                    </div>
                  </div>

                  {/* 4 Stat Badges */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/15 text-xs">
                    <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10">
                      <span className="text-[10px] text-emerald-200 font-bold block uppercase tracking-wider">Scheduled Online</span>
                      <span className="text-xl font-black text-white">{onlineAppointments.length} Patients</span>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10">
                      <span className="text-[10px] text-emerald-200 font-bold block uppercase tracking-wider">Active Video Rooms</span>
                      <span className="text-xl font-black text-emerald-300">
                        {onlineAppointments.filter((a) => a.status !== 'consultation_completed').length} Active
                      </span>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10">
                      <span className="text-[10px] text-emerald-200 font-bold block uppercase tracking-wider">Completed Calls</span>
                      <span className="text-xl font-black text-white">
                        {onlineAppointments.filter((a) => a.status === 'consultation_completed').length} Done
                      </span>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-xs border border-white/10">
                      <span className="text-[10px] text-emerald-200 font-bold block uppercase tracking-wider">Tele-Consult Fee</span>
                      <span className="text-xl font-black text-yellow-300">₹{doctor?.online_consultation_fee || 500} / session</span>
                    </div>
                  </div>
                </div>

                {/* Online Video Consultations List */}
                <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <Video className="w-5 h-5 text-teal-600" />
                        <span>Active Teleconsultation Waiting Room</span>
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Patients booked for direct audio-video tele-triage. Click &quot;Enter Video Room&quot; to launch the encrypted consultation room.
                      </p>
                    </div>

                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                      {onlineAppointments.length} Tele-Sessions
                    </span>
                  </div>

                  {/* Cards Stack */}
                  <div className="space-y-4">
                    {onlineAppointments.map((apt) => {
                      const isCompleted = apt.status === 'consultation_completed';
                      return (
                        <div
                          key={apt.id}
                          className={`p-5 rounded-2xl border transition-all ${
                            isCompleted
                              ? 'bg-slate-50 border-slate-200 opacity-80'
                              : 'bg-white border-teal-200 shadow-sm hover:border-teal-400 ring-1 ring-teal-500/10'
                          }`}
                        >
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="space-y-2">
                              {/* Top Pills */}
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
                                  {apt.appointment_code}
                                </span>
                                <span className="text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-md">
                                  Token #{apt.token_number}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                                  <Video className="w-3 h-3 text-teal-700" />
                                  <span>Online Tele-Consult</span>
                                </span>
                                {isCompleted ? (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                                    Consultation Completed
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping" />
                                    <span>Ready to Join</span>
                                  </span>
                                )}
                              </div>

                              {/* Patient Name & Details */}
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-teal-800 text-white font-bold flex items-center justify-center text-sm shadow-xs">
                                  {apt.patient_name.substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <h4 className="text-base font-black text-slate-900 leading-tight">
                                    {apt.patient_name}
                                  </h4>
                                  <div className="text-xs text-slate-500 flex flex-wrap items-center gap-2 mt-0.5">
                                    <span>{apt.patient_phone}</span>
                                    <span>&bull;</span>
                                    <span>Slot: <strong className="text-slate-700">{apt.appointment_time}</strong></span>
                                    <span>&bull;</span>
                                    <span>Date: {apt.appointment_date}</span>
                                    <span>&bull;</span>
                                    <span className="text-emerald-700 font-bold font-mono text-[11px]">ABHA: 94-8201-9482-1029</span>
                                  </div>
                                </div>
                              </div>

                              {/* Chief Complaint / Symptoms */}
                              {apt.symptoms && (
                                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700">
                                  <strong className="text-slate-900 font-bold block mb-0.5">Chief Complaint &amp; Reason:</strong>
                                  <span className="italic font-medium">&quot;{apt.symptoms}&quot;</span>
                                </div>
                              )}
                            </div>

                            {/* Actions Column */}
                            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-2 shrink-0">
                              {/* Enter Video Room */}
                              <Link
                                href={`/consultation/${apt.id}`}
                                className="px-4 py-2.5 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all hover:opacity-95 cursor-pointer"
                                style={{ backgroundColor: '#0d9488' }}
                              >
                                <Video className="w-4 h-4 text-teal-200" />
                                <span>Enter Video Room 🎥</span>
                              </Link>

                              {/* Inspect Patient Records */}
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedPatientFilter(apt.patient_id);
                                  setActiveTab('records');
                                }}
                                className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                                title="Inspect patient shared records"
                              >
                                <FileText className="w-4 h-4 text-teal-700" />
                                <span>Inspect Records</span>
                              </button>

                              {/* Write Rx */}
                              <button
                                type="button"
                                onClick={() => openPrescriptionModalForApt(apt)}
                                className="px-3.5 py-2.5 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                                style={{ backgroundColor: '#0e4d44' }}
                              >
                                <Stethoscope className="w-4 h-4 text-emerald-300" />
                                <span>Write Rx</span>
                              </button>

                              {/* Mark Complete */}
                              {!isCompleted && (
                                <button
                                  type="button"
                                  onClick={() => handleCompleteConsultation(apt.id)}
                                  className="px-3 py-2.5 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer"
                                  title="Mark consultation completed"
                                >
                                  <span>Mark Done ✓</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {onlineAppointments.length === 0 && (
                      <div className="p-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-3">
                        <Video className="w-12 h-12 text-slate-300 mx-auto" />
                        <h4 className="text-base font-bold text-slate-800">No Online Teleconsultations Booked Yet</h4>
                        <p className="text-xs text-slate-500 max-w-md mx-auto">
                          When patients request an online consultation from the patient portal, their video sessions will appear here in real time.
                        </p>
                        <button
                          type="button"
                          onClick={handleSimulateOnlineCall}
                          className="mt-2 px-4 py-2 bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs rounded-xl transition-colors shadow-xs"
                        >
                          Simulate Incoming Teleconsultation Call
                        </button>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: PATIENT MEDICAL RECORDS (SECTION 18.D COMPLIANT) */}
            {activeTab === 'records' && (
              <div className="space-y-6">
                
                {/* Demo Watermark Notice */}
                <div className="bg-amber-500 text-slate-950 font-black text-center py-2.5 px-4 rounded-2xl text-xs sm:text-sm tracking-wide uppercase flex items-center justify-center gap-2 shadow-sm">
                  <AlertTriangle className="w-4 h-4 text-slate-950 shrink-0" />
                  <span>{DEMO_DISCLAIMER}</span>
                  <AlertTriangle className="w-4 h-4 text-slate-950 shrink-0" />
                </div>

                {/* Filter and Search Bar */}
                <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200 space-y-4">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                        <FileText className="w-5 h-5 text-dhanvantari-800" />
                        Patient Medical Records &amp; Diagnostic Reports
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Examine CBC, LFT, KFT, ECG, imaging, and digital prescriptions shared by patients with consent.
                      </p>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                      {/* Patient Dropdown Filter */}
                      <div className="w-full md:w-72">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                          Select Patient Profile
                        </label>
                        <select
                          value={selectedPatientFilter}
                          onChange={(e) => setSelectedPatientFilter(e.target.value)}
                          className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-dhanvantari-800 focus:outline-none"
                        >
                          {demoPatientsList.map((dp) => {
                            const count = patientRecords.filter((r) => r.patient_id === dp.user.id).length;
                            return (
                              <option key={dp.user.id} value={dp.user.id}>
                                {dp.user.full_name} ({dp.profile.gender ? dp.profile.gender[0] : 'U'}) — {count} Personal Reports
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Search and Category Filter Chips */}
                  <div className="flex flex-col sm:flex-row items-center gap-3 pt-2 border-t border-slate-100">
                    <div className="relative w-full sm:w-80">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={recordsSearchQuery}
                        onChange={(e) => setRecordsSearchQuery(e.target.value)}
                        placeholder="Search tests, lab, impressions..."
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-dhanvantari-800 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto w-full py-1 text-xs">
                      {REPORT_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedCategoryFilter(cat.id)}
                          className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-bold text-[11px] transition-colors shrink-0 ${
                            selectedCategoryFilter === cat.id
                              ? 'bg-dhanvantari-800 text-white'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Records Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredRecords.map((rec) => {
                    const isShared = rec.shared_with_doctors?.includes(doctor.id) || rec.is_demo;

                    return (
                      <div
                        key={rec.id}
                        className="bg-white rounded-3xl p-5 shadow-soft border border-slate-200 hover:border-tealMed-400 transition-all flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-3">
                          {/* Card Header */}
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                              {rec.report_id || rec.id}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase bg-tealMed-50 text-tealMed-800 border border-tealMed-200">
                              {rec.category.replace('_', ' ')}
                            </span>
                          </div>

                          {/* Title and Patient */}
                          <div>
                            <h3 className="text-base font-bold text-slate-900 line-clamp-1">{rec.title}</h3>
                            <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                              <User className="w-3.5 h-3.5 text-slate-400" />
                              <span className="font-semibold text-slate-800">{rec.patient_name || 'Demo Patient'}</span>
                              <span>&bull;</span>
                              <span>{rec.patient_age_gender || 'Adult'}</span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                              <Calendar className="w-3 h-3 text-slate-400" />
                              <span>{rec.record_date}</span>
                              <span>&bull;</span>
                              <span className="truncate">{rec.sample_lab_name || rec.facility_name}</span>
                            </div>
                          </div>

                          {/* Clinical Findings / Impression snippet */}
                          {rec.impression && (
                            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-700">
                              <span className="font-bold text-slate-900 block mb-0.5">Impression:</span>
                              <p className="line-clamp-2">{rec.impression}</p>
                            </div>
                          )}

                          {/* Existing Doctor Remarks */}
                          {rec.doctor_remarks ? (
                            <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-[11px] text-emerald-950">
                              <span className="font-bold text-emerald-900 block mb-0.5">Doctor's Observation:</span>
                              <p className="line-clamp-2">{rec.doctor_remarks}</p>
                            </div>
                          ) : (
                            <div className="p-2 rounded-xl bg-slate-50 text-[11px] text-slate-400 italic text-center">
                              No doctor clinical observations added yet.
                            </div>
                          )}
                        </div>

                        {/* Card Actions */}
                        <div className="pt-3 border-t border-slate-100 space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                              <ShieldCheck className="w-3.5 h-3.5" /> Consented
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {rec.file_type.includes('pdf') ? 'PDF Report' : 'Digital Record'}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <button
                              onClick={() => {
                                setPreviewRecord(rec);
                                setPreviewModalOpen(true);
                              }}
                              className="w-full py-2 px-3 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5"
                            >
                              <Eye className="w-3.5 h-3.5" /> Preview Report
                            </button>

                            <button
                              onClick={() => openNoteModal(rec)}
                              className="w-full py-2 px-3 bg-tealMed-50 hover:bg-tealMed-100 text-tealMed-900 border border-tealMed-200 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5"
                            >
                              <MessageSquare className="w-3.5 h-3.5" /> Add Note
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => openPrescriptionModalForPatient(rec.patient_id, rec.patient_name || 'Patient')}
                              className="w-full py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] rounded-lg transition-colors flex items-center justify-center gap-1"
                            >
                              <Stethoscope className="w-3 h-3 text-dhanvantari-800" /> Write Rx
                            </button>

                            <button
                              onClick={() => {
                                setFollowupPatientName(rec.patient_name || 'Demo Patient');
                                setFollowupModalOpen(true);
                              }}
                              className="w-full py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-[11px] rounded-lg transition-colors flex items-center justify-center gap-1"
                            >
                              <Calendar className="w-3 h-3 text-tealMed-700" /> Suggest Follow-up
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {filteredRecords.length === 0 && (
                  <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
                    <FileText className="w-10 h-10 text-slate-300 mx-auto" />
                    <h3 className="text-base font-bold text-slate-700">No medical records match the active filter</h3>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto">
                      Try selecting "All Patients" or clearing the category and search criteria.
                    </p>
                    <button
                      onClick={() => {
                        setSelectedPatientFilter('all');
                        setSelectedCategoryFilter('all');
                        setRecordsSearchQuery('');
                      }}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors"
                    >
                      Reset Filters
                    </button>
                  </div>
                )}

              </div>
            )}

            {/* TAB 3: AUTHORIZED PRESCRIPTIONS */}
            {activeTab === 'prescriptions' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-black text-slate-900 tracking-tight">
                      Digitally Signed Prescriptions ({prescriptions.length})
                    </h2>
                    <p className="text-xs text-slate-500">
                      All prescriptions authorized with cryptographic verification hash and ABDM compliance.
                    </p>
                  </div>
                  <button
                    onClick={() => openPrescriptionModalForPatient('patient-001', 'Biplab Debnath')}
                    className="px-4 py-2.5 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow-sm flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> New Prescription
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {prescriptions.map((rx) => (
                    <div key={rx.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 text-sm">{rx.patient_name}</span>
                        <span className="text-[11px] text-slate-500 font-mono">{rx.issued_at.split('T')[0]}</span>
                      </div>

                      <div className="space-y-1">
                        <div className="text-slate-700 font-semibold">
                          Diagnosis: <span className="text-slate-900">{rx.diagnosis}</span>
                        </div>
                        {rx.clinical_notes && (
                          <div className="text-slate-500 italic text-[11px]">
                            "{rx.clinical_notes}"
                          </div>
                        )}
                      </div>

                      <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                          Prescribed Medicines ({rx.medicines.length})
                        </span>
                        {rx.medicines.map((m, idx) => (
                          <div key={idx} className="flex justify-between text-slate-700 text-[11px]">
                            <span className="font-semibold">{m.name}</span>
                            <span className="text-slate-500">{m.frequency} &bull; {m.duration}</span>
                          </div>
                        ))}
                      </div>

                      {rx.lab_tests_recommended && rx.lab_tests_recommended.length > 0 && (
                        <div className="text-[11px] text-slate-600">
                          <strong className="text-slate-700">Lab Tests:</strong> {rx.lab_tests_recommended.join(', ')}
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[10px] font-mono text-emerald-800">
                        <span>Hash: {rx.digital_signature_hash}</span>
                        <span className="bg-emerald-100 text-emerald-900 font-bold px-2 py-0.5 rounded">Signed</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: SCHEDULE */}
            {activeTab === 'schedule' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-6">
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">
                    Clinical OPD &amp; Tele-Consult Schedule
                  </h2>
                  <p className="text-xs text-slate-500">
                    Manage routine in-person consultation hours at affiliated clinics and evening digital video slots.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                      <Building2 className="w-4 h-4 text-dhanvantari-800" />
                      <span>Morning In-Person OPD</span>
                    </div>
                    <p className="text-xs text-slate-500">
                      AGMC &amp; GBP Hospital / Arogya Community Health Clinic
                    </p>
                    <div className="p-3 bg-white rounded-xl border border-slate-200 font-mono text-xs text-slate-800 space-y-1">
                      <div>Monday – Friday: 09:00 AM – 01:00 PM</div>
                      <div>Max Tokens per session: 25</div>
                      <div>Avg Consultation Time: 12 mins</div>
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-tealMed-50 border border-tealMed-200 space-y-3">
                    <div className="flex items-center gap-2 font-bold text-tealMed-900 text-sm">
                      <Video className="w-4 h-4 text-tealMed-700" />
                      <span>Evening Telemedicine</span>
                    </div>
                    <p className="text-xs text-tealMed-800">
                      DHANVANTARI WebRTC Secure Video Room
                    </p>
                    <div className="p-3 bg-white rounded-xl border border-tealMed-200 font-mono text-xs text-tealMed-950 space-y-1">
                      <div>Monday – Saturday: 05:00 PM – 08:00 PM</div>
                      <div>Max Video slots: 15 per day</div>
                      <div>E-Prescription Auto-Delivery Enabled</div>
                    </div>
                  </div>

                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                      <Calendar className="w-4 h-4 text-slate-700" />
                      <span>Weekend Clinical Review</span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Follow-ups &amp; Emergency Pre-Operative Assessments
                    </p>
                    <div className="p-3 bg-white rounded-xl border border-slate-200 font-mono text-xs text-slate-800 space-y-1">
                      <div>Saturday: 10:00 AM – 02:00 PM</div>
                      <div>Sunday: Emergency On-Call Duty</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* REPORT VIEWER MODAL */}
          <ReportViewerModal
            record={previewRecord}
            isOpen={previewModalOpen}
            onClose={() => {
              setPreviewModalOpen(false);
              setPreviewRecord(null);
            }}
            isDoctorView={true}
          />

          {/* DOCTOR CLINICAL OBSERVATION NOTE MODAL */}
          {noteModalOpen && selectedRecordForNote && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-elevated border border-slate-200 relative">
                <button
                  onClick={() => setNoteModalOpen(false)}
                  className="absolute top-5 right-5 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="border-b border-slate-100 pb-3 mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 block">
                    Doctor Clinical Observation
                  </span>
                  <h3 className="text-lg font-black text-slate-900">
                    {selectedRecordForNote.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Patient: {selectedRecordForNote.patient_name || 'Demo Patient'} &bull; Category: {selectedRecordForNote.category}
                  </p>
                </div>

                <form onSubmit={handleSaveClinicalNote} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Clinical Observations &amp; Diagnostic Review Notes *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={doctorNoteText}
                      onChange={(e) => setDoctorNoteText(e.target.value)}
                      placeholder="e.g., Blood sugar levels show improved glycaemic control. Continue current metformin dosage and repeat HbA1c in 3 months."
                      className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setNoteModalOpen(false)}
                      className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="w-1/2 py-2.5 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl transition-colors shadow-sm"
                    >
                      Save Observation
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* SUGGEST FOLLOW-UP MODAL */}
          {followupModalOpen && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-elevated border border-slate-200 relative space-y-4">
                <button
                  onClick={() => setFollowupModalOpen(false)}
                  className="absolute top-5 right-5 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>

                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 block">
                    Patient Care Continuity
                  </span>
                  <h3 className="text-lg font-black text-slate-900">
                    Suggest Follow-up Appointment
                  </h3>
                  <p className="text-xs text-slate-500">
                    Patient: {followupPatientName}
                  </p>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Recommended Date</label>
                    <input
                      type="date"
                      value={followupDate}
                      onChange={(e) => setFollowupDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs border rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Clinical Reason</label>
                    <input
                      type="text"
                      value={followupReason}
                      onChange={(e) => setFollowupReason(e.target.value)}
                      className="w-full px-3 py-2 text-xs border rounded-xl"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setFollowupModalOpen(false);
                    alert(`Follow-up suggestion sent to ${followupPatientName} for ${followupDate}!`);
                  }}
                  className="w-full py-2.5 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl transition-colors shadow-sm"
                >
                  Confirm &amp; Notify Patient
                </button>
              </div>
            </div>
          )}

          {/* PRESCRIPTION WRITER MODAL */}
          {rxModalOpen && selectedAptForRx && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-elevated border border-slate-200 relative max-h-[90vh] overflow-y-auto">
                <button
                  onClick={() => setRxModalOpen(false)}
                  className="absolute top-5 right-5 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>

                <div className="border-b border-slate-100 pb-3 mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 block">
                    Official Digital Prescription
                  </span>
                  <h3 className="text-xl font-black text-slate-900">
                    Patient: {selectedAptForRx.patient_name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Doctor: {doctor.full_name} &bull; Reg No: {doctor.medical_registration_number}
                  </p>
                </div>

                <form onSubmit={handleIssuePrescription} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Clinical Diagnosis *</label>
                    <input
                      type="text"
                      required
                      value={rxDiagnosis}
                      onChange={(e) => setRxDiagnosis(e.target.value)}
                      placeholder="e.g., Acute Viral Bronchitis, Essential Hypertension"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Clinical Findings / Notes</label>
                    <textarea
                      rows={2}
                      value={rxNotes}
                      onChange={(e) => setRxNotes(e.target.value)}
                      placeholder="Pulse regular, Chest clear, BP 120/80 mmHg"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                    />
                  </div>

                  {/* Medicines List */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs font-bold text-slate-700">Prescribed Medications</label>
                      <button
                        type="button"
                        onClick={handleAddMedicine}
                        className="text-xs font-bold text-tealMed-700 hover:text-tealMed-800 flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Medicine
                      </button>
                    </div>

                    <div className="space-y-2">
                      {rxMedicines.map((med, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 p-2 bg-slate-50 rounded-xl border border-slate-200 text-xs items-center">
                          <div className="col-span-5">
                            <input
                              type="text"
                              required
                              placeholder="Medicine name & dosage"
                              value={med.name}
                              onChange={(e) => handleMedicineChange(index, 'name', e.target.value)}
                              className="w-full p-1.5 border rounded-lg bg-white"
                            />
                          </div>
                          <div className="col-span-3">
                            <input
                              type="text"
                              placeholder="Freq (e.g. 1-0-1)"
                              value={med.frequency}
                              onChange={(e) => handleMedicineChange(index, 'frequency', e.target.value)}
                              className="w-full p-1.5 border rounded-lg bg-white"
                            />
                          </div>
                          <div className="col-span-3">
                            <input
                              type="text"
                              placeholder="Duration (5 Days)"
                              value={med.duration}
                              onChange={(e) => handleMedicineChange(index, 'duration', e.target.value)}
                              className="w-full p-1.5 border rounded-lg bg-white"
                            />
                          </div>
                          <div className="col-span-1 text-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveMedicine(index)}
                              className="text-red-500 hover:text-red-700 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommended Lab Tests */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Recommended Diagnostic / Lab Tests</label>
                    <input
                      type="text"
                      value={rxLabTests}
                      onChange={(e) => setRxLabTests(e.target.value)}
                      placeholder="e.g., Serum Electrolytes, Lipid Profile"
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                    />
                  </div>

                  {/* Advice */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Dietary &amp; Lifestyle Advice</label>
                    <input
                      type="text"
                      value={rxAdvice}
                      onChange={(e) => setRxAdvice(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                    />
                  </div>

                  {/* Follow up date */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Follow-up Date</label>
                    <input
                      type="date"
                      value={rxFollowUp}
                      onChange={(e) => setRxFollowUp(e.target.value)}
                      className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 mt-4"
                  >
                    <Send className="w-4 h-4" /> Sign &amp; Issue Digital Prescription
                  </button>
                </form>
              </div>
            </div>
          )}

        </div>
      ) : (
        <div className="min-h-[60vh] flex items-center justify-center text-slate-500 font-semibold">
          Loading doctor clinical profile...
        </div>
      )}
    </PortalGuard>
  );
}
