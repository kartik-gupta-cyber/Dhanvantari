'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { storage } from '@/lib/storage';
import { Hospital, Appointment, IntegrationLog } from '@/types';
import { maskSecretKey } from '@/lib/api-emr';
import {
  Building2,
  Calendar,
  Clock,
  Phone,
  AlertTriangle,
  RefreshCw,
  CheckCircle2,
  MapPin,
  Save,
  QrCode,
  Search,
  Key,
  Webhook,
  Activity,
  Code,
  Play,
  Copy,
  ShieldCheck,
  UserCheck,
  Stethoscope,
  Eye,
  EyeOff,
  Check,
  Radio,
  Server,
  Zap,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import PortalGuard from '@/components/common/PortalGuard';

export default function HospitalPortalPage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [integrationLogs, setIntegrationLogs] = useState<IntegrationLog[]>([]);

  // Navigation tab
  const [activeTab, setActiveTab] = useState<'queue' | 'method1' | 'method2' | 'beds'>('queue');

  // Method 1: Manual code / QR search / admission state
  const [inputCode, setInputCode] = useState('');
  const [searchedApt, setSearchedApt] = useState<Appointment | null>(null);
  const [checkinMessage, setCheckinMessage] = useState('');

  // Method 2: Hospital HMIS / EMR Webhook state
  const [integrationMode, setIntegrationMode] = useState<'live' | 'demo'>('live');
  const [showApiKey, setShowApiKey] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [testConnLoading, setTestConnLoading] = useState(false);
  const [testConnResult, setTestConnResult] = useState<{
    status: number;
    latency: number;
    data: any;
  } | null>(null);

  const [simAptCode, setSimAptCode] = useState('DHANV-2026-8921');
  const [simAction, setSimAction] = useState<'admit' | 'checkin' | 'discharge'>('admit');
  const [useIdempotency, setUseIdempotency] = useState(true);
  const [simResponse, setSimResponse] = useState<any>(null);
  const [simLoading, setSimLoading] = useState(false);
  const [logFilterQuery, setLogFilterQuery] = useState('');

  // Bed counts editor state
  const [availableBeds, setAvailableBeds] = useState(142);
  const [icuAvailable, setIcuAvailable] = useState(14);
  const [oxygenAvailable, setOxygenAvailable] = useState(85);
  const [ventilatorAvailable, setVentilatorAvailable] = useState(12);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const loadData = () => {
    const list = storage.getHospitals();
    const current =
      list.find((h) => h.user_id === user?.id || h.email === user?.email) || list[0];
    setHospital(current);

    if (current) {
      setAvailableBeds(current.available_beds);
      setIcuAvailable(current.icu_beds_available);
      setOxygenAvailable(current.oxygen_beds_available);
      setVentilatorAvailable(current.ventilator_beds_available);

      const logs = storage.getIntegrationLogs(current.id);
      setIntegrationLogs(logs);
    }

    const apts = storage.getAppointments();
    setAppointments(apts);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Method 1: Search Patient by Appointment Code / ABHA
  const handleSearchAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckinMessage('');
    const code = inputCode.trim().toUpperCase();
    const apt = appointments.find(
      (a) =>
        a.appointment_code.toUpperCase() === code ||
        a.qr_code_hash.toUpperCase() === code ||
        a.patient_id.toUpperCase() === code
    );
    if (apt) {
      setSearchedApt(apt);
    } else {
      setSearchedApt(null);
      setCheckinMessage('No patient admission record found matching this code.');
    }
  };

  // Method 1: Perform Inpatient Admission or OPD Check-In
  const handlePerformCheckin = (aptId: string, type: 'admit' | 'opd') => {
    const nextStatus = type === 'admit' ? 'consultation_in_progress' : 'clinic_checked_in';
    const updated = storage.updateAppointmentStatus(aptId, nextStatus, {
      clinic_verified: true,
      doctor_confirmed: type === 'admit' ? true : false,
    });
    if (updated) {
      setSearchedApt(updated);
      setCheckinMessage(
        type === 'admit'
          ? `Patient ${updated.patient_name} admitted to Inpatient Ward / ICU with verified ABHA & PM-JAY pass.`
          : `Patient ${updated.patient_name} verified for Hospital OPD Consultation.`
      );
      loadData();
    }
  };

  // Method 1: Discharge or Complete Consultation
  const handlePerformComplete = (aptId: string) => {
    const updated = storage.updateAppointmentStatus(aptId, 'consultation_completed', {
      doctor_confirmed: true,
    });
    if (updated) {
      setSearchedApt(updated);
      setCheckinMessage(`Patient ${updated.patient_name} successfully discharged. Treatment recorded.`);
      loadData();
    }
  };

  // Test Hospital Connection (Requirement 3)
  const handleTestConnection = async () => {
    if (!hospital) return;
    setTestConnLoading(true);
    setTestConnResult(null);
    const start = performance.now();
    try {
      const res = await fetch('/api/v1/hospital/test-connection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': hospital.api_key || '',
        },
      });
      const latency = Math.round(performance.now() - start);
      const data = await res.json();
      setTestConnResult({
        status: res.status,
        latency,
        data,
      });
      loadData();
    } catch (err: any) {
      setTestConnResult({
        status: 500,
        latency: 0,
        data: { error: err?.message || 'Connection test failed' },
      });
    } finally {
      setTestConnLoading(false);
    }
  };

  const handleCopySecretKey = () => {
    if (!hospital?.api_key) return;
    navigator.clipboard.writeText(hospital.api_key);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  // Method 2: Simulate Hospital HMIS / EMR Webhook Dispatch (Live vs Demo)
  const handleRunApiSimulation = async () => {
    setSimLoading(true);
    const targetCode = simAptCode.trim().toUpperCase();
    const endpointPath = `/api/v1/hospital/${simAction}`;

    if (integrationMode === 'live') {
      const start = performance.now();
      try {
        const payload = {
          appointment_code: targetCode,
          event_id: `evt_hosp_live_${Date.now()}`,
          idempotency_key: useIdempotency ? `idemp_hosp_${targetCode}_${simAction}` : undefined,
        };

        const res = await fetch(endpointPath, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': hospital?.api_key || '',
          },
          body: JSON.stringify(payload),
        });

        const latency = Math.round(performance.now() - start);
        const data = await res.json();

        setSimResponse({
          _integration_mode: 'LIVE_HOSPITAL_HMIS_SYNC',
          _target_endpoint: endpointPath,
          _http_status_code: res.status,
          _roundtrip_latency_ms: `${latency} ms`,
          _executed_at: new Date().toISOString(),
          server_response: data,
        });

        loadData();
      } catch (err: any) {
        setSimResponse({
          _integration_mode: 'LIVE_HMIS_ERROR',
          _target_endpoint: endpointPath,
          _error: err?.message || 'Failed to dispatch request to live hospital endpoint.',
        });
      } finally {
        setSimLoading(false);
      }
    } else {
      setTimeout(() => {
        const targetApt = appointments.find((a) => a.appointment_code === targetCode);
        setSimResponse({
          _integration_mode: 'DEMO_MODE_SIMULATOR',
          _watermark_disclaimer: '⚠️ DEMO MODE: Sandbox mock simulation for presentation purposes only. No external HMIS network requests dispatched.',
          _simulated_http_status: targetApt ? 200 : 404,
          simulated_payload: {
            hospital_id: hospital?.id,
            hospital_name: hospital?.name,
            event: `mock.hmis.${simAction}`,
            appointment_code: targetCode,
            simulated_timestamp: new Date().toISOString(),
          },
        });
        setSimLoading(false);
      }, 500);
    }
  };

  // Bed Telemetry Save
  const handleSaveBeds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospital) return;
    storage.updateHospitalBeds(hospital.id, {
      available_beds: Number(availableBeds),
      icu_beds_available: Number(icuAvailable),
      oxygen_beds_available: Number(oxygenAvailable),
      ventilator_beds_available: Number(ventilatorAvailable),
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
    loadData();
  };

  const filteredLogs = integrationLogs.filter((log) => {
    if (!logFilterQuery.trim()) return true;
    const q = logFilterQuery.toLowerCase();
    return (
      log.event_id?.toLowerCase().includes(q) ||
      log.appointment_code?.toLowerCase().includes(q) ||
      log.event_type?.toLowerCase().includes(q) ||
      log.status?.toLowerCase().includes(q)
    );
  });

  return (
    <PortalGuard requiredRole="hospital">
      {hospital ? (
        <div className="bg-slate-50 min-h-screen py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Verification Status Banner */}
        {hospital.verification_status === 'pending' && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm flex items-start gap-3 shadow-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold block mb-0.5">Hospital Licensure In Review</strong>
              <span>
                Your hospital registry record is currently awaiting clearance by the State Directorate of Health Services.
              </span>
            </div>
          </div>
        )}

        {/* Hospital Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-dhanvantari-800 text-white font-black flex items-center justify-center text-xl shadow-md shrink-0">
              <Building2 className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  {hospital.name}
                </h1>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full capitalize ${
                    hospital.verification_status === 'verified'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  ● {hospital.verification_status}
                </span>
                <span className="text-[11px] font-bold bg-blue-50 text-blue-800 px-2 py-0.5 rounded-full">
                  {hospital.facility_type}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                <span>{hospital.address}</span>
                <span>&bull;</span>
                <span className="font-mono text-[11px]">Reg: {hospital.registration_number}</span>
                <span>&bull;</span>
                <span>Administrator: {hospital.administrator_name}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">General Beds</span>
              <span className="text-lg font-black text-emerald-900">{availableBeds} / {hospital.total_beds}</span>
            </div>
            <div className="bg-tealMed-50 border border-tealMed-200 rounded-2xl px-4 py-2.5 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 block">ICU &amp; Ventilator</span>
              <span className="text-lg font-black text-tealMed-900">{icuAvailable} ICU &bull; {ventilatorAvailable} Vent</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-2xl p-2 shadow-soft border border-slate-200 flex gap-2 text-xs sm:text-sm font-bold overflow-x-auto">
          <button
            onClick={() => setActiveTab('queue')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'queue'
                ? 'bg-dhanvantari-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            📋 {t('hosp_tab_queue', "Verified Admissions & OPD Queue")} ({appointments.length})
          </button>

          <button
            onClick={() => setActiveTab('method1')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'method1'
                ? 'bg-dhanvantari-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <QrCode className="w-4 h-4" />
            {t('hosp_tab_method1', 'Method 1: Web QR & Admission Desk')}
          </button>

          <button
            onClick={() => setActiveTab('method2')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'method2'
                ? 'bg-dhanvantari-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Webhook className="w-4 h-4 text-blue-500" />
            {t('hosp_tab_method2', 'Method 2: Hospital EMR / HMIS API Sync')}
          </button>

          <button
            onClick={() => setActiveTab('beds')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'beds'
                ? 'bg-dhanvantari-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Activity className="w-4 h-4 text-emerald-500" />
            {t('hosp_tab_beds', 'Bed & ICU Telemetry Census')}
          </button>
        </div>

        {/* TAB 1: HOSPITAL QUEUE & VERIFIED ADMISSIONS */}
        {activeTab === 'queue' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">
                  {t('hosp_tab_queue', "Hospital Inpatient & OPD Admission Queue")}
                </h2>
                <p className="text-xs text-slate-500">
                  Patients verified via frontline Web QR Scanner or automated HMIS Webhook synchronization.
                </p>
              </div>
              <button
                onClick={loadData}
                className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 hover:bg-slate-50 text-slate-700 flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh Admissions
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-3">Token</th>
                    <th className="py-3 px-3">Appointment Code</th>
                    <th className="py-3 px-3">Patient Name</th>
                    <th className="py-3 px-3">Department / Doctor</th>
                    <th className="py-3 px-3">Admission Pipeline</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {appointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50">
                      <td className="py-3 px-3 font-black text-dhanvantari-800 text-sm">
                        #{apt.token_number}
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-slate-700">
                        {apt.appointment_code}
                      </td>
                      <td className="py-3 px-3 font-bold text-slate-900">
                        {apt.patient_name}
                      </td>
                      <td className="py-3 px-3 text-slate-600">
                        {apt.doctor_name}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                              apt.clinic_verified
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            Desk Verified {apt.clinic_verified ? '✓' : '—'}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                              apt.doctor_confirmed
                                ? 'bg-blue-50 text-blue-800 border-blue-300'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            Physician {apt.doctor_confirmed ? '✓' : '—'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                            apt.status === 'cross_verified'
                              ? 'bg-emerald-100 text-emerald-800'
                              : apt.status === 'consultation_in_progress'
                              ? 'bg-purple-100 text-purple-800'
                              : apt.status === 'consultation_completed'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {apt.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right space-x-1.5">
                        {!apt.clinic_verified && (
                          <button
                            onClick={() => handlePerformCheckin(apt.id, 'admit')}
                            className="px-2.5 py-1 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                          >
                            Admit to Ward
                          </button>
                        )}
                        {apt.clinic_verified && !apt.doctor_confirmed && (
                          <button
                            onClick={() => handlePerformComplete(apt.id)}
                            className="px-2.5 py-1 bg-tealMed-600 hover:bg-tealMed-700 text-white font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                          >
                            Discharge
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: METHOD 1 — FRONT DESK WEB QR SCANNER */}
        {activeTab === 'method1' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-6">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                  Method 1 Verification Desk
                </span>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  {t('hosp_method1_title', 'Method 1: Frontline Web QR Code & Admission Desk')}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {t(
                    'hosp_method1_subtitle',
                    'Scan patient physical QR pass or enter Appointment / ABHA ID upon arrival at the hospital reception.'
                  )}
                </p>
              </div>

              <form onSubmit={handleSearchAppointment} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {t('hosp_search_placeholder', 'Enter Appointment Code or ABHA ID (e.g. DHANV-2026-8921)...')}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="e.g., DHANV-2026-8921"
                      value={inputCode}
                      onChange={(e) => setInputCode(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-dhanvantari-800 uppercase bg-white"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Search className="w-4 h-4" />
                      {t('hosp_search_btn', 'Verify Patient')}
                    </button>
                  </div>
                </div>
              </form>

              {checkinMessage && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800">
                  {checkinMessage}
                </div>
              )}

              {searchedApt && (
                <div className="p-6 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-emerald-900">
                      {searchedApt.appointment_code}
                    </span>
                    <span className="text-xs font-bold text-dhanvantari-800 bg-white px-2 py-0.5 rounded-full border border-emerald-200">
                      Token #{searchedApt.token_number}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-lg font-black text-slate-900">{searchedApt.patient_name}</h4>
                    <span className="text-xs text-slate-600 block">
                      Department: <strong className="text-slate-800">{searchedApt.doctor_name}</strong> ({searchedApt.doctor_specialisation})
                    </span>
                    <span className="text-xs text-slate-500 block mt-0.5">
                      Scheduled: {searchedApt.appointment_date} at {searchedApt.appointment_time}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-emerald-200 flex flex-wrap gap-2">
                    <button
                      onClick={() => handlePerformCheckin(searchedApt.id, 'admit')}
                      className="px-4 py-2 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow-sm transition-colors cursor-pointer"
                    >
                      ✓ {t('hosp_btn_admit_ward', 'Admit to Inpatient Ward / ICU')}
                    </button>
                    <button
                      onClick={() => handlePerformCheckin(searchedApt.id, 'opd')}
                      className="px-4 py-2 bg-tealMed-600 hover:bg-tealMed-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors cursor-pointer"
                    >
                      ✓ {t('hosp_btn_verify_opd', 'Verify for OPD Consultation')}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="md:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4 text-center">
              <h3 className="font-bold text-slate-900 text-base">Live Camera Scanner</h3>
              <p className="text-xs text-slate-500">
                Point hardware scanner or mobile camera at patient's digital QR pass.
              </p>

              <div className="w-full h-56 rounded-2xl bg-slate-900 relative overflow-hidden flex flex-col items-center justify-center text-white border-2 border-dashed border-emerald-500/50">
                <div className="w-36 h-36 border-2 border-emerald-400 rounded-xl relative flex items-center justify-center">
                  <div className="w-full h-0.5 bg-emerald-400 absolute top-0 animate-bounce" />
                  <QrCode className="w-12 h-12 text-emerald-400/60" />
                </div>
                <span className="text-[11px] text-emerald-300 font-mono mt-2">
                  Ready to scan QR token
                </span>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: METHOD 2 — HOSPITAL EMR / HMIS REST API SYNC */}
        {activeTab === 'method2' && (
          <div className="space-y-6">
            
            {/* HMIS API Credentials Card (Masked Key & Test Connection) */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 block">
                    Method 2 Integration &bull; State HMIS Grid
                  </span>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">
                    {t('hosp_method2_title', 'Method 2: Authorized Hospital EMR / HMIS REST API Sync')}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t(
                      'hosp_method2_subtitle',
                      'Automated integration for state hospital HMIS (NIC e-Hospital, MedSys, AyushEMR). Inpatient bed admissions and discharges sync automatically via secure webhooks.'
                    )}
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleTestConnection}
                    disabled={testConnLoading}
                    className="px-4 py-2 bg-tealMed-600 hover:bg-tealMed-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <Radio className={`w-3.5 h-3.5 ${testConnLoading ? 'animate-spin' : ''}`} />
                    {testConnLoading ? 'Pinging Gateway...' : 'Test Connection'}
                  </button>
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full w-fit">
                    HMIS Active
                  </span>
                </div>
              </div>

              {testConnResult && (
                <div
                  className={`p-4 rounded-2xl text-xs font-medium border flex items-start gap-3 transition-all ${
                    testConnResult.status === 200
                      ? 'bg-emerald-50/80 border-emerald-300 text-emerald-900'
                      : 'bg-red-50 border-red-300 text-red-900'
                  }`}
                >
                  {testConnResult.status === 200 ? (
                    <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <strong className="font-bold">
                        {testConnResult.status === 200
                          ? 'HMIS Connection Test Successful: 200 OK'
                          : `HMIS Connection Failed: HTTP ${testConnResult.status}`}
                      </strong>
                      <span className="font-mono text-[11px] font-bold">
                        Latency: {testConnResult.latency}ms
                      </span>
                    </div>
                    <p className="text-slate-600">
                      {testConnResult.data?.message || 'Server responded cleanly.'}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* Masked Secret Key */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      {t('hosp_api_key_label', 'Hospital Secret API Key (Bearer Token)')}
                    </span>
                    <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      🔒 Secret Masked
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-mono text-xs text-slate-800 font-bold bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="select-all">
                      {showApiKey ? (hospital.api_key || 'dhanv_hosp_live_agmc_948f21e0') : maskSecretKey(hospital.api_key || 'dhanv_hosp_live_agmc_948f21e0')}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      <button
                        onClick={() => setShowApiKey(!showApiKey)}
                        className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                        title={showApiKey ? 'Hide secret key' : 'Reveal secret key'}
                      >
                        {showApiKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={handleCopySecretKey}
                        className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Copy API Key"
                      >
                        {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Never expose this key in public client-side scripts or unencrypted logs.
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    {t('hosp_webhook_label', 'Hospital Ingestion Endpoints')}
                  </span>
                  <div className="font-mono text-xs text-slate-800 font-bold bg-white p-2.5 rounded-xl border border-slate-200 space-y-1">
                    <div className="text-emerald-800 truncate">POST /api/v1/hospital/admit</div>
                    <div className="text-blue-800 truncate">POST /api/v1/hospital/discharge</div>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Authenticates via Header: <code className="bg-slate-200 px-1 rounded">x-api-key: &lt;API_KEY&gt;</code>
                  </span>
                </div>
              </div>
            </div>

            {/* Mode Selector (LIVE vs DEMO) */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Code className="w-5 h-5 text-tealMed-600" />
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">
                      Hospital HMIS Webhook Event Dispatcher
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Dispatch real-time admission and discharge webhooks to the Dhanvantari network.
                  </p>
                </div>

                <div className="bg-slate-100 p-1 rounded-2xl flex items-center gap-1 border border-slate-200 text-xs font-bold self-start sm:self-auto">
                  <button
                    onClick={() => {
                      setIntegrationMode('live');
                      setSimResponse(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                      integrationMode === 'live'
                        ? 'bg-dhanvantari-800 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Server className="w-3.5 h-3.5" />
                    🟢 Live Integration
                  </button>
                  <button
                    onClick={() => {
                      setIntegrationMode('demo');
                      setSimResponse(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                      integrationMode === 'demo'
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    🟡 Demo Mode
                  </button>
                </div>
              </div>

              {integrationMode === 'live' ? (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2.5">
                  <Server className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <strong className="font-bold">LIVE HOSPITAL INTEGRATION ACTIVE:</strong> Real HTTP network requests will be dispatched to <code className="bg-emerald-100/70 px-1 py-0.5 rounded font-mono font-bold">/api/v1/hospital/...</code> with real status codes and audit logs.
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-center gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <div>
                    <strong className="font-bold">DEMO MODE SIMULATOR (Sandbox Mock):</strong> This mode runs in isolated local browser memory for visual demonstration only.
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                <div className="md:col-span-5 space-y-4 p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Appointment / Case Code</label>
                    <input
                      type="text"
                      value={simAptCode}
                      onChange={(e) => setSimAptCode(e.target.value)}
                      placeholder="e.g. DHANV-2026-8921"
                      className="w-full p-2.5 border rounded-xl font-mono text-xs bg-white text-slate-900 font-bold uppercase"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">HMIS Webhook Action</label>
                    <select
                      value={simAction}
                      onChange={(e) => setSimAction(e.target.value as any)}
                      className="w-full p-2.5 border rounded-xl bg-white font-bold text-slate-800 text-xs cursor-pointer"
                    >
                      <option value="admit">POST /api/v1/hospital/admit (Admit to Ward)</option>
                      <option value="checkin">POST /api/v1/hospital/checkin (OPD Desk Check-In)</option>
                      <option value="discharge">POST /api/v1/hospital/discharge (Complete &amp; Discharge)</option>
                    </select>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={useIdempotency}
                      onChange={(e) => setUseIdempotency(e.target.checked)}
                      className="rounded text-dhanvantari-800 focus:ring-dhanvantari-800"
                    />
                    <span className="text-[11px] font-bold text-slate-700">
                      Enable Idempotency Protection
                    </span>
                  </label>

                  <button
                    onClick={handleRunApiSimulation}
                    disabled={simLoading}
                    className="w-full py-2.5 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-70 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {simLoading
                      ? 'Dispatching Request...'
                      : integrationMode === 'live'
                      ? 'Dispatch Live Hospital Webhook'
                      : 'Run Sandbox Mock Simulation'}
                  </button>
                </div>

                <div className="md:col-span-7 bg-slate-900 text-tealMed-400 rounded-2xl p-4 font-mono text-xs overflow-x-auto min-h-[220px] relative border border-slate-800 shadow-inner">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5">
                      {integrationMode === 'live' ? (
                        <span className="text-emerald-400 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          [LIVE SERVER HMIS RESPONSE]
                        </span>
                      ) : (
                        <span className="text-amber-400 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-400" />
                          [DEMO SIMULATOR MOCK — CLIENT ONLY]
                        </span>
                      )}
                    </span>
                    {simResponse && (
                      <span className="text-[10px] text-slate-400">
                        {new Date().toLocaleTimeString()}
                      </span>
                    )}
                  </div>

                  {simResponse ? (
                    <pre className="text-[11px] leading-relaxed whitespace-pre-wrap">
                      {JSON.stringify(simResponse, null, 2)}
                    </pre>
                  ) : (
                    <div className="text-slate-500 pt-12 text-center italic space-y-1">
                      <p>Click "Dispatch Live Hospital Webhook" or "Run Sandbox Mock Simulation"</p>
                      <p className="text-[10px] text-slate-600">The server HTTP headers, status code, and JSON will render here.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Integration Logs Section */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    Hospital HMIS Integration Audit Trail
                  </h3>
                  <p className="text-xs text-slate-500">
                    Real-time immutable ledger capturing all incoming hospital webhook events, idempotency keys, and processing results.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Search Event ID / Code..."
                    value={logFilterQuery}
                    onChange={(e) => setLogFilterQuery(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-mono bg-white text-slate-800 placeholder-slate-400"
                  />
                  <button
                    onClick={loadData}
                    className="p-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
                    title="Refresh Logs"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-2.5 px-3">Event ID</th>
                      <th className="py-2.5 px-3">Appointment Ref</th>
                      <th className="py-2.5 px-3">Event Type</th>
                      <th className="py-2.5 px-3">Received Timestamp</th>
                      <th className="py-2.5 px-3">Processing Status</th>
                      <th className="py-2.5 px-3">Error Message</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                    {filteredLogs.length > 0 ? (
                      filteredLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-bold text-slate-800 flex items-center gap-1">
                            <span className="truncate max-w-[130px]">{log.event_id}</span>
                            <button
                              onClick={() => navigator.clipboard.writeText(log.event_id)}
                              className="text-slate-400 hover:text-slate-700 cursor-pointer"
                              title="Copy Event ID"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </td>
                          <td className="py-2.5 px-3 font-semibold text-slate-900">
                            {log.appointment_code || '—'}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                log.event_type.includes('admit')
                                  ? 'bg-purple-50 text-purple-800 border border-purple-200'
                                  : log.event_type.includes('discharge')
                                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              }`}
                            >
                              {log.event_type}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                            {new Date(log.received_at).toLocaleDateString()} {new Date(log.received_at).toLocaleTimeString()}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                log.status === 'success'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : log.status === 'duplicate'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {log.status.toUpperCase()} ({log.http_status})
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 max-w-xs truncate font-sans text-xs">
                            {log.error_message ? (
                              <span className="text-red-700 bg-red-50 px-1.5 py-0.5 rounded border border-red-200 text-[11px] block truncate">
                                {log.error_message}
                              </span>
                            ) : (
                              <span className="text-emerald-700 text-[11px]">✓ Processed cleanly</span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400 italic">
                          No integration logs found matching query.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 4: REAL-TIME BED & CRITICAL CARE AVAILABILITY PUBLISHING FORM */}
        {activeTab === 'beds' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                  {t('hosp_telemetry_badge', 'Real-Time Resource Telemetry & Census')}
                </span>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  {t('hosp_telemetry_title', 'Hospital Bed & Critical Care Availability Status')}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {t(
                    'hosp_telemetry_subtitle',
                    'Hospital administrators must publish accurate counts. Every update records a verified timestamp visible to emergency responders and the public.'
                  )}
                </p>
              </div>

              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">
                  Last Synchronized Timestamp
                </span>
                <span className="text-xs font-mono font-bold text-slate-700 flex items-center gap-1 justify-end">
                  <Clock className="w-3.5 h-3.5 text-emerald-600" />
                  {new Date(hospital.bed_status_updated_at).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}{' '}
                  (Today)
                </span>
              </div>
            </div>

            {saveSuccess && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs sm:text-sm flex items-center gap-3 shadow-sm animate-fade-in">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <strong className="font-bold block">Hospital Bed Telemetry Published Successfully</strong>
                  <span>Your counts are now live on the Dhanvantari state rural health map and 112 emergency grid.</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSaveBeds} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50/70 to-white border-2 border-emerald-200/80 shadow-xs">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-emerald-900 mb-2">
                    🛏️ {t('hosp_lbl_general_beds', 'General Inpatient Beds')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={hospital.total_beds}
                    value={availableBeds}
                    onChange={(e) => setAvailableBeds(Number(e.target.value))}
                    className="w-full text-2xl font-black text-emerald-950 p-2.5 rounded-xl border border-emerald-300 bg-white"
                  />
                  <div className="text-[11px] font-semibold text-emerald-700 mt-2">
                    Total Capacity: {hospital.total_beds} Beds
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-50/70 to-white border-2 border-purple-200/80 shadow-xs">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-purple-900 mb-2">
                    🏥 {t('hosp_lbl_icu_beds', 'ICU Critical Care Beds')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={hospital.icu_beds_total}
                    value={icuAvailable}
                    onChange={(e) => setIcuAvailable(Number(e.target.value))}
                    className="w-full text-2xl font-black text-purple-950 p-2.5 rounded-xl border border-purple-300 bg-white"
                  />
                  <div className="text-[11px] font-semibold text-purple-700 mt-2">
                    Total Capacity: {hospital.icu_beds_total} ICU Beds
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-50/70 to-white border-2 border-cyan-200/80 shadow-xs">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-cyan-900 mb-2">
                    💨 {t('hosp_lbl_oxygen_beds', 'Oxygen Supported Beds')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={hospital.total_beds}
                    value={oxygenAvailable}
                    onChange={(e) => setOxygenAvailable(Number(e.target.value))}
                    className="w-full text-2xl font-black text-cyan-950 p-2.5 rounded-xl border border-cyan-300 bg-white"
                  />
                  <div className="text-[11px] font-semibold text-cyan-700 mt-2">
                    Manifold Liquid O2 Active
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-50/70 to-white border-2 border-amber-200/80 shadow-xs">
                  <label className="block text-[11px] font-black uppercase tracking-wider text-amber-900 mb-2">
                    🫁 {t('hosp_lbl_ventilator_beds', 'Ventilator Operational')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={hospital.icu_beds_total}
                    value={ventilatorAvailable}
                    onChange={(e) => setVentilatorAvailable(Number(e.target.value))}
                    className="w-full text-2xl font-black text-amber-950 p-2.5 rounded-xl border border-amber-300 bg-white"
                  />
                  <div className="text-[11px] font-semibold text-amber-700 mt-2">
                    Invasive &amp; NIV Units
                  </div>
                </div>

              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="submit"
                  className="px-6 py-3 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  {t('hosp_btn_publish_census', 'Publish Telemetry to Emergency Grid')}
                </button>
              </div>
            </form>
          </div>
        )}

          </div>
        </div>
      ) : (
        <div className="min-h-[60vh] flex items-center justify-center text-slate-500 font-semibold">
          Loading hospital operations profile...
        </div>
      )}
    </PortalGuard>
  );
}
