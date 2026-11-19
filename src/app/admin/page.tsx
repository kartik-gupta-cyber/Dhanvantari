'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { storage } from '@/lib/storage';
import {
  DoctorProfile,
  Clinic,
  Hospital,
  Appointment,
  ApiEventLog,
  VerificationStatus,
  TokenVerificationAuditLog,
} from '@/types';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Building2,
  Stethoscope,
  Activity,
  FileCheck2,
  Search,
  Filter,
  Layers,
  FileText,
  Database,
  Download,
  AlertTriangle,
  Key,
  Lock,
} from 'lucide-react';
import PortalGuard from '@/components/common/PortalGuard';
import { getAllDemoPatients, getAllDemoRecords, getDemoStats } from '@/lib/demo-patients';

export default function SuperAdminPortalPage() {
  const { user } = useAuth();

  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [apiLogs, setApiLogs] = useState<ApiEventLog[]>([]);
  const [tokenAuditLogs, setTokenAuditLogs] = useState<TokenVerificationAuditLog[]>([]);

  const [activeTab, setActiveTab] = useState<
    'overview' | 'verifications' | 'crossverify' | 'apilogs' | 'demo-analytics' | 'token-audit'
  >('overview');
  const [actionNotice, setActionNotice] = useState('');
  const [demoFilterCategory, setDemoFilterCategory] = useState('all');


  const loadData = () => {
    setDoctors(storage.getDoctors());
    setClinics(storage.getClinics());
    setHospitals(storage.getHospitals());
    setAppointments(storage.getAppointments());
    setApiLogs(storage.getApiLogs());
    setTokenAuditLogs(storage.getTokenAuditLogs());
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle Approve / Reject Provider
  const handleVerify = (
    type: 'doctor' | 'clinic' | 'hospital',
    id: string,
    status: VerificationStatus
  ) => {
    storage.setVerificationStatus(type, id, status);
    loadData();
    setActionNotice(`Successfully marked ${type.toUpperCase()} #${id} as ${status.toUpperCase()}!`);
    setTimeout(() => setActionNotice(''), 3000);
  };

  // Metrics calculation
  const pendingDoctors = doctors.filter((d) => d.verification_status === 'pending');
  const pendingClinics = clinics.filter((c) => c.verification_status === 'pending');
  const pendingHospitals = hospitals.filter((h) => h.verification_status === 'pending');
  const totalPending = pendingDoctors.length + pendingClinics.length + pendingHospitals.length;
  const crossVerifiedCount = appointments.filter((a) => a.status === 'cross_verified').length;

  const demoStats = getDemoStats();
  const allDemoPatients = getAllDemoPatients();
  const allDemoRecords = getAllDemoRecords();
  const filteredDemoPatients =
    demoFilterCategory === 'all'
      ? allDemoPatients
      : allDemoPatients.filter((p) =>
          p.records.some((r) => r.category === demoFilterCategory)
        );

  return (
    <PortalGuard requiredRole="admin">
      <div className="bg-slate-50 min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-purple-900 text-white font-black flex items-center justify-center text-2xl shadow-md shrink-0">
              <ShieldCheck className="w-8 h-8 text-purple-300" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  Super Administrator Oversight Console
                </h1>
                <span className="text-[11px] font-bold bg-purple-100 text-purple-900 px-2 py-0.5 rounded-full">
                  State Health Directorate
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Authorized: {user?.full_name || 'Dr. Rajeshwar Sharma (Director)'} &bull; Security Level: Root Admin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-50 rounded-2xl border border-purple-200 text-xs">
              <span className="text-purple-600 block text-[10px] uppercase font-bold">Pending Approval</span>
              <span className="text-lg font-black text-purple-950">{totalPending} Providers</span>
            </div>
          </div>
        </div>

        {actionNotice && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold flex items-center gap-2 shadow-sm animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="bg-white rounded-2xl p-2 shadow-soft border border-slate-200 flex gap-2 text-xs sm:text-sm font-bold overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-purple-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            📊 Platform Analytics &amp; Infrastructure
          </button>

          <button
            onClick={() => setActiveTab('verifications')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'verifications'
                ? 'bg-purple-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-500" />
            Verification Queue ({totalPending})
          </button>

          <button
            onClick={() => setActiveTab('crossverify')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'crossverify'
                ? 'bg-purple-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileCheck2 className="w-4 h-4 text-emerald-500" />
            Cross-Verification Audit ({crossVerifiedCount})
          </button>

          <button
            onClick={() => setActiveTab('apilogs')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'apilogs'
                ? 'bg-purple-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Activity className="w-4 h-4 text-tealMed-500" />
            Clinic API Ingestion Logs ({apiLogs.length})
          </button>

          <button
            onClick={() => setActiveTab('demo-analytics')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'demo-analytics'
                ? 'bg-purple-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4 text-emerald-400" />
            Demo Data &amp; Health Locker Analytics
          </button>

          <button
            onClick={() => setActiveTab('token-audit')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'token-audit'
                ? 'bg-purple-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Lock className="w-4 h-4 text-amber-400" />
            Token Verification Audit ({tokenAuditLogs.length})
          </button>
        </div>

        {/* TAB 1: OVERVIEW METRICS */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl shadow-soft border border-slate-200">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Registered Hospitals</span>
                <span className="text-3xl font-black text-slate-900 mt-1 block">{hospitals.length}</span>
                <span className="text-[11px] text-emerald-700 font-semibold block mt-1">100% Empanelled</span>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-soft border border-slate-200">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Primary Clinics / PHCs</span>
                <span className="text-3xl font-black text-slate-900 mt-1 block">{clinics.length}</span>
                <span className="text-[11px] text-tealMed-700 font-semibold block mt-1">Dual Integration Active</span>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-soft border border-slate-200">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Certified Doctors</span>
                <span className="text-3xl font-black text-slate-900 mt-1 block">{doctors.length}</span>
                <span className="text-[11px] text-blue-700 font-semibold block mt-1">NMC Council Licensure</span>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-soft border border-slate-200">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Appointments Booked</span>
                <span className="text-3xl font-black text-slate-900 mt-1 block">{appointments.length}</span>
                <span className="text-[11px] text-purple-700 font-semibold block mt-1">Total Network Volume</span>
              </div>
            </div>

            {/* Platform Health Matrix */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4">
              <h3 className="text-base font-black text-slate-900 tracking-tight">
                Health Directorate System Health &amp; ABDM Gateway
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <strong className="block text-slate-900 text-sm mb-1">Database &amp; Schema Integrity</strong>
                  <span className="text-slate-600">PostgreSQL with 21 core tables, Row-Level Security, and immutable audit logs active.</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <strong className="block text-slate-900 text-sm mb-1">Telemedicine Infrastructure</strong>
                  <span className="text-slate-600">WebRTC peer audio/video mesh operational with encrypted patient room tokens.</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <strong className="block text-slate-900 text-sm mb-1">Dual Cross-Verification</strong>
                  <span className="text-slate-600">Separation of clinic QR check-in and patient digital confirmation enforced.</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: VERIFICATION QUEUE */}
        {activeTab === 'verifications' && (
          <div className="space-y-6">
            
            {/* Doctors Awaiting Review */}
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  Doctor Licensure Verification Requests ({doctors.length})
                </h3>
              </div>

              <div className="divide-y divide-slate-100">
                {doctors.map((doc) => (
                  <div key={doc.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{doc.full_name}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                            doc.verification_status === 'verified'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {doc.verification_status}
                        </span>
                      </div>
                      <span className="text-xs text-slate-600 block mt-0.5">
                        {doc.specialisation} &bull; {doc.qualification}
                      </span>
                      <span className="text-xs font-mono text-slate-400 block mt-0.5">
                        Medical Council Reg: {doc.medical_registration_number}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {doc.verification_status !== 'verified' && (
                        <button
                          onClick={() => handleVerify('doctor', doc.id, 'verified')}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors"
                        >
                          Approve Doctor
                        </button>
                      )}
                      {doc.verification_status !== 'rejected' && (
                        <button
                          onClick={() => handleVerify('doctor', doc.id, 'rejected')}
                          className="px-3 py-1.5 border border-red-300 text-red-600 hover:bg-red-50 font-bold text-xs rounded-xl transition-colors"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Clinics Awaiting Review */}
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200">
              <h3 className="text-base font-black text-slate-900 tracking-tight mb-4">
                Clinic &amp; PHC Establishment Licensure ({clinics.length})
              </h3>
              <div className="divide-y divide-slate-100">
                {clinics.map((cl) => (
                  <div key={cl.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{cl.name}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                            cl.verification_status === 'verified'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {cl.verification_status}
                        </span>
                      </div>
                      <span className="text-xs text-slate-600 block mt-0.5">
                        {cl.clinic_type} &bull; {cl.address}
                      </span>
                      <span className="text-xs font-mono text-slate-400 block mt-0.5">
                        Reg: {cl.registration_number} &bull; Coordinates: {cl.latitude}, {cl.longitude}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {cl.verification_status !== 'verified' && (
                        <button
                          onClick={() => handleVerify('clinic', cl.id, 'verified')}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors"
                        >
                          Approve Clinic
                        </button>
                      )}
                      {cl.verification_status !== 'rejected' && (
                        <button
                          onClick={() => handleVerify('clinic', cl.id, 'rejected')}
                          className="px-3 py-1.5 border border-red-300 text-red-600 hover:bg-red-50 font-bold text-xs rounded-xl transition-colors"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hospitals Awaiting Review */}
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200">
              <h3 className="text-base font-black text-slate-900 tracking-tight mb-4">
                Hospital Licensure &amp; Bed Capacity Verification ({hospitals.length})
              </h3>
              <div className="divide-y divide-slate-100">
                {hospitals.map((hosp) => (
                  <div key={hosp.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{hosp.name}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                            hosp.verification_status === 'verified'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {hosp.verification_status}
                        </span>
                      </div>
                      <span className="text-xs text-slate-600 block mt-0.5">
                        {hosp.facility_type} &bull; {hosp.total_beds} Total Beds (ICU: {hosp.icu_beds_total})
                      </span>
                      <span className="text-xs font-mono text-slate-400 block mt-0.5">
                        Reg: {hosp.registration_number} &bull; Emergency Phone: {hosp.emergency_phone}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {hosp.verification_status !== 'verified' && (
                        <button
                          onClick={() => handleVerify('hospital', hosp.id, 'verified')}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-colors"
                        >
                          Approve Hospital
                        </button>
                      )}
                      {hosp.verification_status !== 'rejected' && (
                        <button
                          onClick={() => handleVerify('hospital', hosp.id, 'rejected')}
                          className="px-3 py-1.5 border border-red-300 text-red-600 hover:bg-red-50 font-bold text-xs rounded-xl transition-colors"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: DUAL CROSS-VERIFICATION AUDIT */}
        {activeTab === 'crossverify' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4">
            <div>
              <h3 className="text-lg font-black text-slate-900 tracking-tight">
                Appointment Cross-Verification Audit Trail
              </h3>
              <p className="text-xs text-slate-500">
                Verifies genuine consultations by confirming that clinic check-in AND patient confirmation have independently occurred.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    <th className="py-3 px-3">Code</th>
                    <th className="py-3 px-3">Patient</th>
                    <th className="py-3 px-3">Doctor</th>
                    <th className="py-3 px-3">Clinic Check-in</th>
                    <th className="py-3 px-3">Patient Confirmed</th>
                    <th className="py-3 px-3">Cross-Verified Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50">
                      <td className="py-3 px-3 font-mono font-bold text-slate-800">
                        {apt.appointment_code}
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900">{apt.patient_name}</td>
                      <td className="py-3 px-3 text-slate-600">{apt.doctor_name}</td>
                      <td className="py-3 px-3">
                        {apt.clinic_verified ? (
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            ✓ Verified
                          </span>
                        ) : (
                          <span className="text-slate-400">Pending</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {apt.patient_confirmed ? (
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            ✓ Confirmed
                          </span>
                        ) : (
                          <span className="text-slate-400">Pending</span>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {apt.clinic_verified && apt.patient_confirmed ? (
                          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[10px]">
                            ✓ Cross-Verified Authentic
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-amber-100 text-amber-800 font-bold rounded-full text-[10px]">
                            Awaiting Both Parties
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: API LOGS */}
        {activeTab === 'apilogs' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4">
            <h3 className="text-base font-black text-slate-900 tracking-tight">
              Ingestion REST API Audit Trail
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    <th className="py-2.5 px-3">Client</th>
                    <th className="py-2.5 px-3">Method</th>
                    <th className="py-2.5 px-3">Endpoint</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Payload</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px]">
                  {apiLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-sans font-bold text-slate-800">{log.client_name}</td>
                      <td className="py-2.5 px-3 font-bold text-tealMed-700">{log.http_method}</td>
                      <td className="py-2.5 px-3 text-slate-700">{log.endpoint}</td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                          {log.response_status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 truncate max-w-xs">{log.request_payload}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: DEMO DATA & HEALTH LOCKER ANALYTICS */}
        {activeTab === 'demo-analytics' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Watermark / Disclaimer Banner */}
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm flex items-start gap-3 shadow-sm">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold block mb-0.5">
                  DEMO MEDICAL REPORT — FICTIONAL DATA — NOT FOR CLINICAL USE
                </strong>
                <span>
                  Admin analytics strictly distinguishes demonstration records from real clinical patient data. The platform maintains 20 fictional demonstration patients with simulated clinical documents spanning 16 diagnostic and therapeutic categories.
                </span>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl shadow-soft border border-slate-200">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Demo Patients</span>
                <span className="text-3xl font-black text-purple-950 mt-1 block">20</span>
                <span className="text-[11px] text-emerald-700 font-semibold block mt-1">100% ABHA Profiled</span>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-soft border border-slate-200">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Sample Medical Documents</span>
                <span className="text-3xl font-black text-slate-900 mt-1 block">{allDemoRecords.length}</span>
                <span className="text-[11px] text-purple-700 font-semibold block mt-1">2–4 Reports / Patient</span>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-soft border border-slate-200">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Prescriptions & Consults</span>
                <span className="text-3xl font-black text-emerald-700 mt-1 block">
                  {demoStats.totalPrescriptions + demoStats.totalConsultations}
                </span>
                <span className="text-[11px] text-slate-500 font-semibold block mt-1">Digitally Signed & QR</span>
              </div>

              <div className="bg-white p-5 rounded-2xl shadow-soft border border-slate-200">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider block">Report Categories</span>
                <span className="text-3xl font-black text-tealMed-700 mt-1 block">16</span>
                <span className="text-[11px] text-blue-700 font-semibold block mt-1">CBC, KFT, LFT, ECG, USG, X-Ray</span>
              </div>
            </div>

            {/* Category Breakdown Badges */}
            <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Document Categories Breakdown</h3>
                  <p className="text-xs text-slate-500">Distribution of sample diagnostic, radiological, and clinical records</p>
                </div>
                <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                  Total Demo Files: {allDemoRecords.length}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {Object.entries(demoStats.categoriesCount).map(([cat, count]) => (
                  <button
                    key={cat}
                    onClick={() => setDemoFilterCategory(demoFilterCategory === cat ? 'all' : cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                      demoFilterCategory === cat
                        ? 'bg-purple-900 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    <span className="capitalize">{cat.replace(/_/g, ' ')}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                        demoFilterCategory === cat
                          ? 'bg-purple-800 text-purple-200'
                          : 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Demo Patients Directory & Sample Reports */}
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Demo Patient Master Directory (20 Demo Patients)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Every fictional patient is equipped with 2–4 clinical demonstration documents
                  </p>
                </div>
                <div className="text-xs font-semibold text-slate-500">
                  Showing {filteredDemoPatients.length} Patients
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Patient Name &amp; ID</th>
                      <th className="py-3 px-4">ABHA Number</th>
                      <th className="py-3 px-4">Age / Gender</th>
                      <th className="py-3 px-4">City / State</th>
                      <th className="py-3 px-4">Sample Reports Available</th>
                      <th className="py-3 px-4">Classification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredDemoPatients.map((p) => (
                      <tr key={p.user.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900">
                          {p.user.full_name}
                          <span className="block text-[10px] font-mono text-slate-400 font-normal">
                            {p.user.id}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-tealMed-800">
                          {p.profile.abha_id || '94-8201-9482-1029'}
                        </td>
                        <td className="py-3 px-4 text-slate-600">{p.profile.gender}</td>
                        <td className="py-3 px-4 text-slate-600">
                          {p.profile.city}, {p.profile.state}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1">
                            {p.records.map((r) => (
                              <span
                                key={r.id}
                                className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200"
                                title={r.title}
                              >
                                {r.category.toUpperCase()}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                            DEMO DATA
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: TOKEN VERIFICATION AUDIT LEDGER (SECTION 8) */}
        {activeTab === 'token-audit' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">
                    Security Feature &bull; Section 8 Audit Ledger
                  </span>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">
                    Hash-Based Token Verification Audit Ledger
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Immutable security log recording all successful, invalid, expired, and duplicate token verification attempts. Raw tokens are never logged.
                  </p>
                </div>

                <button
                  onClick={() => setTokenAuditLogs(storage.getTokenAuditLogs())}
                  className="px-4 py-2 bg-purple-50 hover:bg-purple-100 text-purple-900 font-bold text-xs rounded-xl border border-purple-200 transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                >
                  <span>Refresh Ledger</span>
                </button>
              </div>

              {/* Security Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 text-xs">
                  <span className="text-purple-600 block text-[10px] uppercase font-bold">Total Attempts</span>
                  <span className="text-lg font-black text-purple-950">{tokenAuditLogs.length} Events</span>
                </div>
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs">
                  <span className="text-emerald-700 block text-[10px] uppercase font-bold">Successful Check-ins</span>
                  <span className="text-lg font-black text-emerald-950">
                    {tokenAuditLogs.filter((l) => l.event_type === 'verification_success').length}
                  </span>
                </div>
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs">
                  <span className="text-amber-700 block text-[10px] uppercase font-bold">Replay Blocks</span>
                  <span className="text-lg font-black text-amber-950">
                    {tokenAuditLogs.filter((l) => l.event_type === 'already_consumed').length}
                  </span>
                </div>
                <div className="p-3 bg-red-50 rounded-xl border border-red-200 text-xs">
                  <span className="text-red-700 block text-[10px] uppercase font-bold">Rejected / Expired</span>
                  <span className="text-lg font-black text-red-950">
                    {tokenAuditLogs.filter((l) =>
                      ['invalid_token', 'expired_token', 'wrong_clinic'].includes(l.event_type)
                    ).length}
                  </span>
                </div>
              </div>

              {/* Audit Table */}
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Event Type</th>
                      <th className="py-3 px-4">Facility &amp; Staff</th>
                      <th className="py-3 px-4">Appointment Ref</th>
                      <th className="py-3 px-4">Masked Token</th>
                      <th className="py-3 px-4">Audit Status / Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {tokenAuditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                          {new Date(log.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                          <span className="block text-[10px] text-slate-400">
                            {new Date(log.timestamp).toISOString().split('T')[0]}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              log.event_type === 'verification_success'
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                : log.event_type === 'already_consumed'
                                ? 'bg-purple-100 text-purple-800 border border-purple-300'
                                : log.event_type === 'expired_token'
                                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                : 'bg-red-100 text-red-800 border border-red-300'
                            }`}
                          >
                            {log.event_type.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          <span className="font-bold block">{log.clinic_id || 'System'}</span>
                          <span className="text-[10px] font-mono text-slate-500">
                            {log.staff_id || 'N/A'}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono font-semibold text-slate-700">
                          {log.appointment_code || log.appointment_id || 'N/A'}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-slate-800">
                          {log.token_preview}
                        </td>
                        <td className="py-3 px-4 text-slate-600 max-w-xs truncate" title={log.reason}>
                          {log.reason || 'Verified'}
                        </td>
                      </tr>
                    ))}
                    {tokenAuditLogs.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">
                          No token verification attempts recorded yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
    </PortalGuard>
  );
}

