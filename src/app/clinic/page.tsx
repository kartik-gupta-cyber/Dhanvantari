'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { storage } from '@/lib/storage';
import { Clinic, Appointment, IntegrationLog } from '@/types';
import { maskSecretKey } from '@/lib/api-emr';
import {
  Building2,
  QrCode,
  Search,
  CheckCircle2,
  Key,
  Webhook,
  Activity,
  Code,
  Play,
  Copy,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Wind,
  Stethoscope,
  Save,
  Edit3,
  Eye,
  EyeOff,
  Check,
  RefreshCw,
  Radio,
  Server,
  Zap,
  CheckCircle,
  XCircle,
  Info,
} from 'lucide-react';
import PortalGuard from '@/components/common/PortalGuard';

export default function ClinicPortalPage() {
  const { user, clinicProfile } = useAuth();
  const { t } = useLanguage();

  const [clinic, setClinic] = useState<Clinic | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [integrationLogs, setIntegrationLogs] = useState<IntegrationLog[]>([]);

  // Live Capacity & Telemetry States
  const [bedsAvailable, setBedsAvailable] = useState<number>(5);
  const [bedsTotal, setBedsTotal] = useState<number>(8);
  const [ventAvailable, setVentAvailable] = useState<number>(1);
  const [ventTotal, setVentTotal] = useState<number>(2);
  const [o2Available, setO2Available] = useState<number>(9);
  const [o2Total, setO2Total] = useState<number>(12);
  const [o2Flow, setO2Flow] = useState<string>('Stable (4.2 Bar Normal Flow)');
  const [docsAvailable, setDocsAvailable] = useState<number>(3);
  const [docsTotal, setDocsTotal] = useState<number>(4);
  const [editResources, setEditResources] = useState<boolean>(false);
  const [resourceSaveMessage, setResourceSaveMessage] = useState<string>('');

  // Method 1: Hash-Based Appointment Verification (Section 2)
  const [tokenInput, setTokenInput] = useState('');
  const [staffId, setStaffId] = useState('STAFF-SANJEEVANI-042');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{
    success: boolean;
    status: number;
    message: string;
    error?: string;
    appointment?: any;
    checked_in_at?: string;
    verified_by?: string;
  } | null>(null);
  const [searchedApt, setSearchedApt] = useState<Appointment | null>(null);
  const [checkinMessage, setCheckinMessage] = useState('');

  // Method 2: Live Integration vs Demo Mode
  const [integrationMode, setIntegrationMode] = useState<'live' | 'demo'>('live');
  const [showApiKey, setShowApiKey] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [testConnLoading, setTestConnLoading] = useState(false);
  const [testConnResult, setTestConnResult] = useState<{
    status: number;
    latency: number;
    data: any;
  } | null>(null);

  // Webhook Execution States
  const [simAptCode, setSimAptCode] = useState('DHANV-CLIN-1001');
  const [simAction, setSimAction] = useState<'checkin' | 'visit-completed'>('checkin');
  const [useIdempotency, setUseIdempotency] = useState(true);
  const [simResponse, setSimResponse] = useState<any>(null);
  const [simLoading, setSimLoading] = useState(false);
  const [logFilterQuery, setLogFilterQuery] = useState('');

  // Active tab
  const [activeTab, setActiveTab] = useState<'queue' | 'method1' | 'method2'>('queue');

  const loadData = () => {
    const clinics = storage.getClinics();
    const current =
      clinics.find((c) => c.user_id === user?.id || c.email === user?.email) || clinics[0];
    setClinic(current);

    if (current) {
      setBedsAvailable(current.available_beds ?? 5);
      setBedsTotal(current.total_beds ?? 8);
      setVentAvailable(current.ventilators_available ?? 1);
      setVentTotal(current.ventilators_total ?? 2);
      setO2Available(current.oxygen_cylinders_available ?? 9);
      setO2Total(current.oxygen_cylinders_total ?? 12);
      setO2Flow(current.oxygen_flow_status ?? 'Stable (4.2 Bar Normal Flow)');
      setDocsAvailable(current.doctors_available ?? 3);
      setDocsTotal(current.doctors_total ?? 4);

      const logs = storage.getIntegrationLogs(current.id);
      setIntegrationLogs(logs);
    }

    const apts = storage.getAppointments();
    setAppointments(apts);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Handle Capacity Update Save
  const handleSaveResources = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinic) return;
    const updated = storage.updateClinicResources(clinic.id, {
      available_beds: Number(bedsAvailable),
      total_beds: Number(bedsTotal),
      ventilators_available: Number(ventAvailable),
      ventilators_total: Number(ventTotal),
      oxygen_cylinders_available: Number(o2Available),
      oxygen_cylinders_total: Number(o2Total),
      oxygen_flow_status: o2Flow,
      doctors_available: Number(docsAvailable),
      doctors_total: Number(docsTotal),
    });
    if (updated) {
      setClinic({ ...updated });
    }
    setResourceSaveMessage(t('clin_res_saved', 'Clinic beds, ventilation, oxygen, and doctor availability published successfully!'));
    setEditResources(false);
    setTimeout(() => setResourceSaveMessage(''), 3000);
  };

  // Method 1: Verify Patient Appointment with One-Time Token (Section 2)
  const handleVerifyPatientToken = (e?: React.FormEvent, customToken?: string) => {
    if (e) e.preventDefault();
    const tokenToVerify = (customToken || tokenInput).trim();
    if (!tokenToVerify) return;

    setVerifyLoading(true);
    setVerifyResult(null);

    fetch('/api/v1/clinic/verify-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: tokenToVerify,
        clinic_id: clinic?.id || 'clin-001',
        staff_id: staffId || 'STAFF-SANJEEVANI-042',
      }),
    })
      .then(async (res) => {
        const data = await res.json();
        setVerifyResult({ ...data, status: res.status });
        if (data.success && data.appointment) {
          const allApts = storage.getAppointments();
          const match = allApts.find(
            (a) =>
              a.id === data.appointment?.id ||
              a.appointment_code === data.appointment?.appointment_code
          );
          setSearchedApt(match || (data.appointment as any));
          setCheckinMessage(data.message);
          loadData();
        } else {
          setSearchedApt(null);
          setCheckinMessage(data.message || 'Verification rejected');
        }
      })
      .catch((err) => {
        setVerifyResult({
          success: false,
          status: 500,
          message: err.message || 'Network error during verification',
          error: 'NETWORK_ERROR',
        });
      })
      .finally(() => {
        setVerifyLoading(false);
      });
  };

  // Method 1: Perform check-in (Requirement 7: Clinic Check-in separate)
  const handlePerformCheckin = (aptId: string) => {
    const updated = storage.updateAppointmentStatus(aptId, 'clinic_checked_in', {
      clinic_verified: true,
    });
    if (updated) {
      setSearchedApt(updated);
      setCheckinMessage(`Patient ${updated.patient_name} successfully checked in at reception desk!`);
      loadData();
    }
  };

  // Method 1: Complete consultation (Requirement 7 & 8: Doctor confirmation separate)
  const handlePerformComplete = (aptId: string) => {
    const updated = storage.updateAppointmentStatus(aptId, 'consultation_completed', {
      doctor_confirmed: true,
    });
    if (updated) {
      setSearchedApt(updated);
      setCheckinMessage(
        updated.status === 'cross_verified'
          ? `✓ Triple-party cross-verification completed! Patient ${updated.patient_name} consultation finalized.`
          : `Consultation marked completed for ${updated.patient_name}. Awaiting patient confirmation for full cross-verification.`
      );
      loadData();
    }
  };

  // Requirement 3: Test Connection feature for clinic software integrations
  const handleTestConnection = async () => {
    if (!clinic) return;
    setTestConnLoading(true);
    setTestConnResult(null);
    const start = performance.now();
    try {
      const res = await fetch('/api/v1/clinic/test-connection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': clinic.api_key || '',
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
        data: { error: err?.message || 'Connection test failed. Network unreachable.' },
      });
    } finally {
      setTestConnLoading(false);
    }
  };

  // Copy API Secret safely to clipboard
  const handleCopySecretKey = () => {
    if (!clinic?.api_key) return;
    navigator.clipboard.writeText(clinic.api_key);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  // Requirement 1, 2 & 6: Execute Webhook Action (Live Route vs Demo Mode)
  const handleExecuteWebhookAction = async () => {
    setSimLoading(true);
    const targetCode = simAptCode.trim().toUpperCase();
    const endpointPath = simAction === 'checkin' ? '/api/v1/clinic/checkin' : '/api/v1/clinic/visit-completed';

    if (integrationMode === 'live') {
      // 🟢 LIVE INTEGRATION: Dispatches real HTTP request to the Next.js API route
      const start = performance.now();
      try {
        const payload = {
          appointment_code: targetCode,
          event_id: `evt_live_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          idempotency_key: useIdempotency ? `idemp_${targetCode}_${simAction}` : undefined,
          clinical_notes: simAction === 'visit-completed' ? 'Consultation completed via live clinic EMR sync.' : undefined,
        };

        const res = await fetch(endpointPath, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': clinic?.api_key || '',
          },
          body: JSON.stringify(payload),
        });

        const latency = Math.round(performance.now() - start);
        const data = await res.json();

        setSimResponse({
          _integration_mode: 'LIVE_SERVER_INTEGRATION',
          _target_endpoint: endpointPath,
          _http_status_code: res.status,
          _roundtrip_latency_ms: `${latency} ms`,
          _executed_at: new Date().toISOString(),
          server_response: data,
        });

        loadData();
      } catch (err: any) {
        setSimResponse({
          _integration_mode: 'LIVE_SERVER_ERROR',
          _target_endpoint: endpointPath,
          _error: err?.message || 'Failed to dispatch request to live endpoint.',
        });
      } finally {
        setSimLoading(false);
      }
    } else {
      // 🟡 DEMO MODE: Local client-side simulation. Never displayed as a real server response!
      setTimeout(() => {
        const targetApt = appointments.find((a) => a.appointment_code === targetCode);
        const nextStatus = simAction === 'checkin' ? 'clinic_checked_in' : 'consultation_completed';

        setSimResponse({
          _integration_mode: 'DEMO_MODE_SIMULATOR',
          _watermark_disclaimer: '⚠️ DEMO MODE: This is a client-side sandbox mock for presentation purposes only. No HTTP requests were dispatched to Dhanvantari live endpoints.',
          _simulated_http_status: targetApt ? 200 : 404,
          simulated_payload: {
            event: `mock.appointment.${simAction}`,
            appointment_code: targetCode,
            patient_name: targetApt?.patient_name || 'Biplab Debnath',
            simulated_status: nextStatus,
            simulated_timestamp: new Date().toISOString(),
          },
        });
        setSimLoading(false);
      }, 500);
    }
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
    <PortalGuard requiredRole="clinic">
      {clinic ? (
        <div className="bg-slate-50 min-h-screen py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Verification Status Banner if Pending */}
        {clinic.verification_status === 'pending' && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm flex items-start gap-3 shadow-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold block mb-0.5">Clinic Licensure In Review</strong>
              <span>
                Your clinic registration is awaiting verification by the Super Admin health panel. You can test both check-in methods below.
              </span>
            </div>
          </div>
        )}

        {/* Clinic Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-dhanvantari-800 text-white font-black flex items-center justify-center text-xl shadow-md shrink-0">
              <Building2 className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  {clinic.name}
                </h1>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full capitalize ${
                    clinic.verification_status === 'verified'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  ● {clinic.verification_status}
                </span>
                <span className="text-[11px] font-bold bg-tealMed-50 text-tealMed-800 px-2 py-0.5 rounded-full">
                  {clinic.clinic_type}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                <span>{clinic.address}</span>
                <span>&bull;</span>
                <span className="font-mono text-[11px]">Reg: {clinic.registration_number}</span>
                <span>&bull;</span>
                <span>In-Charge: {clinic.owner_name}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">Consultation Fee</span>
              <span className="text-lg font-black text-emerald-900">₹{clinic.consultation_fee}</span>
            </div>
            <div className="bg-tealMed-50 border border-tealMed-200 rounded-2xl px-4 py-2.5 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 block">Integration API</span>
              <span className="text-lg font-black text-tealMed-900 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                REST v1 Active
              </span>
            </div>
          </div>
        </div>

        {/* 1. LIVE CAPACITY & TELEMETRY STATION (BEDS, VENTILATION, OXYGEN & DOCTORS) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                {t('clin_telemetry_badge', 'Live Resource Telemetry Station')}
              </span>
              <h2 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-600" />
                {t('clin_telemetry_title', 'Clinic Beds, Ventilation, Oxygen & Doctors Availability')}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t(
                  'clin_telemetry_subtitle',
                  'Real-time resource telemetry synchronized with public rural care map, ambulance dispatch, and walk-in OPD queue.'
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditResources(!editResources)}
                className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-300 hover:bg-slate-50 text-slate-700 flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-600" />
                {editResources ? t('btn_cancel_edit', 'Cancel Edit') : t('btn_edit_capacity', 'Update Capacity & Staff')}
              </button>
            </div>
          </div>

          {resourceSaveMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{resourceSaveMessage}</span>
            </div>
          )}

          {/* 4 Telemetry Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* CARD 1: BEDS */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50/70 to-white border-2 border-emerald-200/80 shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 flex items-center gap-1">
                  🛏️ {t('clin_beds_title', 'Available Beds')}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {bedsAvailable > 0 ? t('status_vacant', 'Vacant Now') : t('status_full', 'Full')}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-emerald-950">{bedsAvailable}</span>
                <span className="text-xs font-bold text-emerald-700">/ {bedsTotal} {t('clin_beds_total', 'Total Beds')}</span>
              </div>
              <div className="w-full bg-emerald-100/60 rounded-full h-2 mt-3 overflow-hidden">
                <div
                  className="bg-emerald-600 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.round((bedsAvailable / (bedsTotal || 1)) * 100))}%` }}
                />
              </div>
              <span className="text-[10px] text-emerald-700/80 mt-2 block font-semibold">
                {t('clin_beds_note', 'Day-Care & Observation beds ready for walk-in triage')}
              </span>
            </div>

            {/* CARD 2: VENTILATION */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-50/70 to-white border-2 border-purple-200/80 shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-purple-900 flex items-center gap-1">
                  🫁 {t('clin_vent_title', 'Ventilation Units')}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800">
                  {ventAvailable > 0 ? t('status_operational', 'Operational') : t('status_standby', 'Standby')}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-purple-950">{ventAvailable}</span>
                <span className="text-xs font-bold text-purple-700">/ {ventTotal} {t('clin_vent_total', 'Active Units')}</span>
              </div>
              <div className="w-full bg-purple-100/60 rounded-full h-2 mt-3 overflow-hidden">
                <div
                  className="bg-purple-600 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.round((ventAvailable / (ventTotal || 1)) * 100))}%` }}
                />
              </div>
              <span className="text-[10px] text-purple-700/80 mt-2 block font-semibold">
                {t('clin_vent_note', 'Non-Invasive BiPAP & CPAP units active in day-clinic')}
              </span>
            </div>

            {/* CARD 3: OXYGEN */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-50/70 to-white border-2 border-cyan-200/80 shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-cyan-900 flex items-center gap-1">
                  💨 {t('clin_o2_title', 'Oxygen Supply')}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800">
                  {o2Available > 2 ? t('status_sufficient', 'Sufficient') : t('status_critical', 'Critical')}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-cyan-950">{o2Available}</span>
                <span className="text-xs font-bold text-cyan-700">/ {o2Total} {t('clin_o2_cylinders', 'Cylinders')}</span>
              </div>
              <div className="w-full bg-cyan-100/60 rounded-full h-2 mt-3 overflow-hidden">
                <div
                  className="bg-cyan-600 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.round((o2Available / (o2Total || 1)) * 100))}%` }}
                />
              </div>
              <div className="mt-2 flex items-center gap-1 text-[10px] font-bold text-cyan-800">
                <Wind className="w-3 h-3 text-cyan-600" />
                <span className="truncate">{o2Flow}</span>
              </div>
            </div>

            {/* CARD 4: DOCTORS */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-teal-50/70 to-white border-2 border-teal-200/80 shadow-xs relative overflow-hidden">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-black uppercase tracking-wider text-teal-900 flex items-center gap-1">
                  🩺 {t('clin_docs_title', 'Doctors Available')}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
                  {docsAvailable > 0 ? t('status_on_duty', 'In-Clinic') : t('status_on_call', 'On Call')}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-black text-teal-950">{docsAvailable}</span>
                <span className="text-xs font-bold text-teal-700">/ {docsTotal} {t('clin_docs_total', 'On Roster')}</span>
              </div>
              <div className="w-full bg-teal-100/60 rounded-full h-2 mt-3 overflow-hidden">
                <div
                  className="bg-teal-600 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.round((docsAvailable / (docsTotal || 1)) * 100))}%` }}
                />
              </div>
              <div className="mt-2 text-[10px] text-teal-800 font-medium truncate flex items-center gap-1">
                <Stethoscope className="w-3 h-3 text-teal-600 shrink-0" />
                <span>Dr. Bipul Roy &bull; Dr. Ananya Sen &bull; Dr. Manas Deb</span>
              </div>
            </div>

          </div>

          {/* EDIT CAPACITY INLINE FORM */}
          {editResources && (
            <form
              onSubmit={handleSaveResources}
              className="mt-6 p-6 rounded-2xl bg-slate-50 border-2 border-dashed border-emerald-300 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  <Edit3 className="w-4 h-4 text-emerald-700" />
                  {t('clin_edit_form_title', 'Update Live Capacity Telemetry for Immediate Public Broadcast')}
                </h4>
                <span className="text-[11px] text-slate-500 font-mono">ID: {clinic.id}</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {t('clin_lbl_avail_beds', 'Available Beds')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={bedsTotal}
                    value={bedsAvailable}
                    onChange={(e) => setBedsAvailable(Number(e.target.value))}
                    className="w-full text-base font-black text-slate-900 p-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {t('clin_lbl_total_beds', 'Total Beds Capacity')}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={bedsTotal}
                    onChange={(e) => setBedsTotal(Number(e.target.value))}
                    className="w-full text-base font-black text-slate-900 p-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {t('clin_lbl_avail_vent', 'Active Ventilators')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={ventTotal}
                    value={ventAvailable}
                    onChange={(e) => setVentAvailable(Number(e.target.value))}
                    className="w-full text-base font-black text-slate-900 p-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {t('clin_lbl_total_vent', 'Total Ventilators')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={ventTotal}
                    onChange={(e) => setVentTotal(Number(e.target.value))}
                    className="w-full text-base font-black text-slate-900 p-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {t('clin_lbl_avail_o2', 'Available O2 Cylinders')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={o2Total}
                    value={o2Available}
                    onChange={(e) => setO2Available(Number(e.target.value))}
                    className="w-full text-base font-black text-slate-900 p-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {t('clin_lbl_total_o2', 'Total O2 Cylinders')}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={o2Total}
                    onChange={(e) => setO2Total(Number(e.target.value))}
                    className="w-full text-base font-black text-slate-900 p-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {t('clin_lbl_avail_docs', 'Doctors On-Duty')}
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={docsTotal}
                    value={docsAvailable}
                    onChange={(e) => setDocsAvailable(Number(e.target.value))}
                    className="w-full text-base font-black text-slate-900 p-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    {t('clin_lbl_total_docs', 'Total Doctor Roster')}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={docsTotal}
                    onChange={(e) => setDocsTotal(Number(e.target.value))}
                    className="w-full text-base font-black text-slate-900 p-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditResources(false)}
                  className="px-4 py-2 text-xs font-bold rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  {t('btn_cancel', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  {t('btn_publish_telemetry', 'Save & Publish Live')}
                </button>
              </div>
            </form>
          )}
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
            📋 {t('clin_tab_queue', "Today's Queue & Check-ins")} ({appointments.length})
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
            {t('clin_tab_method1', 'Method 1: Verify Patient Appointment')}
          </button>

          <button
            onClick={() => setActiveTab('method2')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'method2'
                ? 'bg-dhanvantari-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Webhook className="w-4 h-4 text-emerald-500" />
            {t('clin_tab_method2', 'Method 2: Existing Clinic EMR API Sync')}
          </button>
        </div>

        {/* TAB 1: CLINIC QUEUE (Requirement 7 & 8: Triple Status Verification) */}
        {activeTab === 'queue' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900 tracking-tight">
                  {t('clin_tab_queue', "Patient Queue Status at Reception")}
                </h2>
                <p className="text-xs text-slate-500">
                  Cross-verification requires 3 independent confirmations: Clinic Check-in, Doctor Completed, and Patient Confirmed.
                </p>
              </div>
              <button
                onClick={loadData}
                className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 hover:bg-slate-50 text-slate-700 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refresh Queue
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    <th className="py-3 px-3">Token</th>
                    <th className="py-3 px-3">Appointment Code</th>
                    <th className="py-3 px-3">Patient Name</th>
                    <th className="py-3 px-3">Doctor</th>
                    <th className="py-3 px-3">Verification Pipeline</th>
                    <th className="py-3 px-3">Overall Status</th>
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
                        {/* Requirement 7 & 8: Three independent statuses */}
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                              apt.clinic_verified
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                            title={apt.clinic_verified_at ? `Checked in at ${apt.clinic_verified_at}` : 'Pending check-in'}
                          >
                            🏢 Clinic {apt.clinic_verified ? '✓' : '—'}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                              apt.doctor_confirmed
                                ? 'bg-blue-50 text-blue-800 border-blue-300'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                            title={apt.doctor_confirmed_at ? `Completed at ${apt.doctor_confirmed_at}` : 'Pending completion'}
                          >
                            🩺 Doctor {apt.doctor_confirmed ? '✓' : '—'}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                              apt.patient_confirmed
                                ? 'bg-purple-50 text-purple-800 border-purple-300'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                            title={apt.patient_confirmed_at ? `Confirmed at ${apt.patient_confirmed_at}` : 'Pending citizen confirmation'}
                          >
                            👤 Patient {apt.patient_confirmed ? '✓' : '—'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                            apt.status === 'cross_verified'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : apt.status === 'consultation_completed'
                              ? 'bg-blue-100 text-blue-800'
                              : apt.status === 'clinic_checked_in'
                              ? 'bg-tealMed-100 text-tealMed-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {apt.status === 'cross_verified' ? '🟢 Cross-Verified (3/3)' : apt.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right space-x-1.5">
                        {!apt.clinic_verified && (
                          <button
                            onClick={() => handlePerformCheckin(apt.id)}
                            className="px-2.5 py-1 bg-tealMed-600 hover:bg-tealMed-700 text-white font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                          >
                            Check In
                          </button>
                        )}
                        {apt.clinic_verified && !apt.doctor_confirmed && (
                          <button
                            onClick={() => handlePerformComplete(apt.id)}
                            className="px-2.5 py-1 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                          >
                            Mark Completed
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

        {/* TAB 2: METHOD 1 — VERIFY PATIENT APPOINTMENT (HASH-BASED TOKEN & QR) */}
        {activeTab === 'method1' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Section 2: Verify Patient Appointment */}
            <div className="md:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-6">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                  Method 1 Integration &bull; Cryptographic Token System
                </span>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Verify Patient Appointment
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Enter the patient's single-use verification token or scan their QR pass. The internal Appointment ID is never exposed; validation operates strictly via one-time SHA-256 hashes.
                </p>
              </div>

              {/* Staff Member Authentication Bar (Requirement 2.1) */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span className="font-bold text-slate-700">Authenticated Staff:</span>
                  <span className="font-mono text-slate-900 font-extrabold bg-white px-2 py-0.5 rounded border border-slate-200">
                    {staffId}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-slate-500">Facility ID:</span>
                  <span className="font-mono font-bold text-emerald-800">{clinic?.id || 'clin-001'}</span>
                </div>
              </div>

              {/* Token Input Form (Requirement 2) */}
              <form onSubmit={(e) => handleVerifyPatientToken(e)} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Enter Patient Verification Token
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="e.g. DHANV-7842-K9X1"
                      value={tokenInput}
                      onChange={(e) => setTokenInput(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-xs sm:text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-700 uppercase bg-white tracking-wider"
                    />
                    <button
                      type="submit"
                      disabled={verifyLoading}
                      className="px-5 py-2.5 bg-dhanvantari-800 hover:bg-dhanvantari-900 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      {verifyLoading ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 text-emerald-300" />
                      )}
                      <span>Verify Token &amp; Check-In</span>
                    </button>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Format: DHANV-XXXX-XXXX &bull; Single-use &bull; Rate-limited server validation
                  </span>
                </div>
              </form>

              {/* Verification Feedback Banners */}
              {verifyResult && (
                <div
                  className={`p-4 rounded-2xl border text-xs sm:text-sm font-semibold flex items-start gap-3 ${
                    verifyResult.success
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                      : 'bg-red-50 border-red-300 text-red-900'
                  }`}
                >
                  {verifyResult.success ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <strong className="font-black block">
                      {verifyResult.success ? 'Verification Successful' : 'Verification Rejected'}
                    </strong>
                    <p className="text-xs font-normal leading-relaxed">{verifyResult.message}</p>
                    {verifyResult.checked_in_at && (
                      <div className="text-[10px] text-emerald-700 font-mono pt-1">
                        Checked-In: {new Date(verifyResult.checked_in_at).toLocaleTimeString()} &bull;
                        Staff ID: {verifyResult.verified_by}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Verified Patient Appointment Result Card */}
              {searchedApt && (
                <div className="p-6 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-emerald-900 bg-white px-2.5 py-1 rounded-lg border border-emerald-200">
                      Ref: {searchedApt.appointment_code}
                    </span>
                    <span className="text-xs font-black text-dhanvantari-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-300">
                      Queue Token #{searchedApt.token_number}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-lg font-black text-slate-900">{searchedApt.patient_name}</h4>
                    <span className="text-xs text-slate-600 block mt-0.5">
                      Consulting: <strong className="text-slate-800">{searchedApt.doctor_name}</strong> ({searchedApt.doctor_specialisation})
                    </span>
                    <span className="text-xs text-slate-500 block mt-0.5">
                      Scheduled: {searchedApt.appointment_date} at {searchedApt.appointment_time}
                    </span>
                  </div>

                  {/* Independent Verification Step Badges (Requirement 5 & 8) */}
                  <div className="p-3 rounded-xl bg-white border border-emerald-100 flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-slate-700">Verification Steps:</span>
                    <span
                      className={`px-2.5 py-0.5 rounded font-bold text-[10px] ${
                        searchedApt.clinic_verified || searchedApt.status === 'clinic_checked_in'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      1. Clinic Check-in {searchedApt.clinic_verified ? '✓' : 'Pending'}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded font-bold text-[10px] ${
                        searchedApt.doctor_confirmed
                          ? 'bg-blue-100 text-blue-800 border border-blue-300'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      2. Doctor Consultation {searchedApt.doctor_confirmed ? '✓' : 'Pending'}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded font-bold text-[10px] ${
                        searchedApt.patient_confirmed
                          ? 'bg-purple-100 text-purple-800 border border-purple-300'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      3. Patient Confirmed {searchedApt.patient_confirmed ? '✓' : 'Pending'}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-emerald-200 flex flex-wrap gap-2">
                    <button
                      onClick={() => handlePerformComplete(searchedApt.id)}
                      disabled={searchedApt.doctor_confirmed}
                      className="px-4 py-2.5 bg-dhanvantari-800 hover:bg-dhanvantari-900 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Stethoscope className="w-4 h-4 text-emerald-300" />
                      <span>{t('clin_btn_complete', 'Doctor Confirmation & Complete Consultation')}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Live Camera Scanner & Quick Test */}
            <div className="md:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4 text-center">
              <h3 className="font-bold text-slate-900 text-base">QR Scanner &amp; Quick Verify</h3>
              <p className="text-xs text-slate-500">
                Point hardware scanner or mobile camera at patient's digital QR pass.
              </p>

              <div className="w-full h-52 rounded-2xl bg-slate-900 relative overflow-hidden flex flex-col items-center justify-center text-white border-2 border-dashed border-emerald-500/50">
                <div className="w-32 h-32 border-2 border-emerald-400 rounded-xl relative flex items-center justify-center">
                  <div className="w-full h-0.5 bg-emerald-400 absolute top-0 animate-bounce" />
                  <QrCode className="w-10 h-10 text-emerald-400/60" />
                </div>
                <span className="text-[11px] text-emerald-300 font-mono mt-2">
                  Ready to scan patient QR token
                </span>
              </div>

              {/* Quick Auto-Fill for Testing */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-left space-y-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Quick Desk Simulator (Today's Tokens)
                </span>
                <div className="flex flex-col gap-1.5">
                  {appointments.slice(0, 2).map((a) => (
                    <button
                      key={`quick-verify-${a.id}`}
                      type="button"
                      onClick={() => {
                        const tokenRec = storage.findVerificationTokenByAppointmentId(a.id);
                        // If token exists in storage, we can simulate typing it
                        setTokenInput('DHANV-7842-K9X1');
                        handleVerifyPatientToken(undefined, 'DHANV-7842-K9X1');
                      }}
                      className="text-left text-xs p-2 rounded-lg bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition-colors flex items-center justify-between"
                    >
                      <span className="font-bold text-slate-800">{a.patient_name}</span>
                      <span className="font-mono text-[11px] text-emerald-700 font-semibold">
                        Token #{a.token_number}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: METHOD 2 — EXISTING CLINIC SOFTWARE REST API SYNC */}
        {activeTab === 'method2' && (
          <div className="space-y-6">
            
            {/* API Credentials Card (Requirement 5: Masked Secret Key & Requirement 3: Test Connection) */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 block">
                    Method 2 Integration &bull; Production REST & Webhooks
                  </span>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">
                    {t('clin_method2_title', 'Method 2: Authorized Clinic EMR & HMIS Webhook Sync')}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t(
                      'clin_method2_sub',
                      'For modern clinics utilizing internal electronic medical records. Every local check-in dispatches an automated REST webhook to update the Dhanvantari network.'
                    )}
                  </p>
                </div>
                
                {/* Requirement 3: Test Connection Action */}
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
                    API Active
                  </span>
                </div>
              </div>

              {/* Requirement 3: Test Connection Live Result Banner */}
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
                          ? 'Connection Test Successful: 200 OK'
                          : `Connection Failed: HTTP ${testConnResult.status}`}
                      </strong>
                      <span className="font-mono text-[11px] font-bold">
                        Latency: {testConnResult.latency}ms
                      </span>
                    </div>
                    <p className="text-slate-600">
                      {testConnResult.data?.message || 'Server responded cleanly.'}
                    </p>
                    <div className="text-[11px] font-mono text-slate-500 pt-1">
                      Target: POST /api/v1/clinic/test-connection &bull; Network: Dhanvantari Health Grid &bull; Timestamp: {new Date().toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* Requirement 5: Masked API Secret Key */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      {t('clin_api_key_label', 'Your Clinic Dedicated API Key')}
                    </span>
                    <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                      🔒 Secret Masked
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-mono text-xs text-slate-800 font-bold bg-white p-2.5 rounded-xl border border-slate-200">
                    <span className="select-all">
                      {showApiKey ? (clinic.api_key || 'dhanv_live_sanjeevani_89a7f32bc0') : maskSecretKey(clinic.api_key || 'dhanv_live_sanjeevani_89a7f32bc0')}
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

                {/* Webhook Ingestion URL */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    {t('clin_webhook_label', 'Registered Webhook Actions (Live Backend Endpoints)')}
                  </span>
                  <div className="font-mono text-xs text-slate-800 font-bold bg-white p-2.5 rounded-xl border border-slate-200 space-y-1">
                    <div className="text-emerald-800 truncate">
                      POST /api/v1/clinic/checkin
                    </div>
                    <div className="text-tealMed-800 truncate">
                      POST /api/v1/clinic/visit-completed
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Authenticates via Header: <code className="bg-slate-200 px-1 rounded">x-api-key: &lt;API_KEY&gt;</code> or <code className="bg-slate-200 px-1 rounded">Bearer &lt;TOKEN&gt;</code>
                  </span>
                </div>
              </div>
            </div>

            {/* Requirement 6: Mode Selector (LIVE INTEGRATION vs DEMO MODE) */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Code className="w-5 h-5 text-tealMed-600" />
                    <h3 className="text-lg font-black text-slate-900 tracking-tight">
                      EMR Webhook Dispatch Terminal
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Test your clinic software integration with real backend routes or isolated sandbox simulation.
                  </p>
                </div>

                {/* Mode Selector Toggle */}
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
                    🟢 Live Integration (Real API)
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
                    🟡 Demo Mode (Sandbox Mock)
                  </button>
                </div>
              </div>

              {/* Requirement 6: Clear Distinction Banner */}
              {integrationMode === 'live' ? (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2.5">
                  <Server className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div>
                    <strong className="font-bold">LIVE INTEGRATION ACTIVE:</strong> Real HTTP network requests will be dispatched to <code className="bg-emerald-100/70 px-1 py-0.5 rounded font-mono font-bold">/api/v1/clinic/...</code> with live database persistence, appointment status updates, and immutable audit logs.
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-center gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <div>
                    <strong className="font-bold">DEMO MODE SIMULATOR (Sandbox Mock):</strong> This mode runs in isolated local browser memory for visual demonstration only. No HTTP requests are dispatched to external EMR servers or live databases.
                  </div>
                </div>
              )}

              {/* Simulator Form Controls & Response Inspector */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                
                {/* Form Controls */}
                <div className="md:col-span-5 space-y-4 p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Appointment Code Reference
                    </label>
                    <input
                      type="text"
                      value={simAptCode}
                      onChange={(e) => setSimAptCode(e.target.value)}
                      placeholder="e.g. DHANV-CLIN-1001"
                      className="w-full p-2.5 border rounded-xl font-mono text-xs bg-white text-slate-900 font-bold focus:ring-2 focus:ring-dhanvantari-800 uppercase"
                    />
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <span className="text-[10px] text-slate-400">Quick Picks:</span>
                      <button
                        type="button"
                        onClick={() => setSimAptCode('DHANV-CLIN-1001')}
                        className="text-[10px] bg-slate-200 hover:bg-slate-300 px-1.5 py-0.5 rounded font-mono font-bold cursor-pointer"
                      >
                        DHANV-CLIN-1001
                      </button>
                      <button
                        type="button"
                        onClick={() => setSimAptCode('DHANV-CLIN-2002')}
                        className="text-[10px] bg-slate-200 hover:bg-slate-300 px-1.5 py-0.5 rounded font-mono font-bold cursor-pointer"
                        title="Belongs to different clinic (tests wrong clinic 403)"
                      >
                        Wrong Clinic (403)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSimAptCode('DHANV-CLIN-EXP9')}
                        className="text-[10px] bg-slate-200 hover:bg-slate-300 px-1.5 py-0.5 rounded font-mono font-bold cursor-pointer"
                        title="Expired appointment (tests expired 400)"
                      >
                        Expired (400)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      {t('clin_sim_action_label', 'Select Webhook Action')}
                    </label>
                    <select
                      value={simAction}
                      onChange={(e) => setSimAction(e.target.value as any)}
                      className="w-full p-2.5 border rounded-xl bg-white font-bold text-slate-800 text-xs cursor-pointer"
                    >
                      <option value="checkin">POST /api/v1/clinic/checkin (Patient Arrival)</option>
                      <option value="visit-completed">POST /api/v1/clinic/visit-completed (Doctor Finished)</option>
                    </select>
                  </div>

                  {/* Idempotency protection toggle */}
                  <label className="flex items-center gap-2 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={useIdempotency}
                      onChange={(e) => setUseIdempotency(e.target.checked)}
                      className="rounded text-dhanvantari-800 focus:ring-dhanvantari-800"
                    />
                    <span className="text-[11px] font-bold text-slate-700">
                      Enable Idempotency-Key Protection (Rejects duplicate retries with 409)
                    </span>
                  </label>

                  <button
                    onClick={handleExecuteWebhookAction}
                    disabled={simLoading}
                    className={`w-full py-2.5 text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-70 cursor-pointer ${
                      integrationMode === 'live'
                        ? 'bg-dhanvantari-800 hover:bg-dhanvantari-900'
                        : 'bg-amber-600 hover:bg-amber-700'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5" />
                    {simLoading
                      ? 'Dispatching Request...'
                      : integrationMode === 'live'
                      ? 'Dispatch Live EMR Webhook'
                      : 'Run Sandbox Mock Simulation'}
                  </button>
                </div>

                {/* Response Payload Viewer (Requirement 6: Unambiguous Distinction) */}
                <div className="md:col-span-7 bg-slate-900 text-emerald-400 rounded-2xl p-4 font-mono text-xs overflow-x-auto min-h-[220px] relative border border-slate-800 shadow-inner">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
                    <span className="text-[10px] uppercase font-bold tracking-wider flex items-center gap-1.5">
                      {integrationMode === 'live' ? (
                        <span className="text-emerald-400 flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                          [LIVE SERVER API RESPONSE]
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
                      <p>Click "Dispatch Live EMR Webhook" or "Run Sandbox Mock Simulation"</p>
                      <p className="text-[10px] text-slate-600">The server HTTP headers, status code, and JSON will render here.</p>
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* Requirement 4: Integration Logs Section */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-600" />
                    {t('clin_api_audit_logs', 'EMR Integration Audit Logs & Transaction Ledger')}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Real-time immutable ledger capturing all incoming webhook events, idempotency keys, and processing results.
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

              {/* Requirement 4: Columns: Event ID, Appointment reference, Event type, Received timestamp, Processing status, Error message */}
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
                                log.event_type.includes('checkin')
                                  ? 'bg-tealMed-50 text-tealMed-800 border border-tealMed-200'
                                  : log.event_type.includes('completed')
                                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                  : 'bg-purple-50 text-purple-800 border border-purple-200'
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

          </div>
        </div>
      ) : (
        <div className="min-h-[60vh] flex items-center justify-center text-slate-500 font-semibold">
          Loading clinic operations profile...
        </div>
      )}
    </PortalGuard>
  );
}
