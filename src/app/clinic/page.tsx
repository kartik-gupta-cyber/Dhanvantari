'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { storage } from '@/lib/storage';
import { Clinic, Appointment, ApiEventLog } from '@/types';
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
} from 'lucide-react';

export default function ClinicPortalPage() {
  const { user, clinicProfile } = useAuth();

  const [clinic, setClinic] = useState<Clinic | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [apiLogs, setApiLogs] = useState<ApiEventLog[]>([]);

  // Method 1: Manual code search / check-in
  const [inputCode, setInputCode] = useState('');
  const [searchedApt, setSearchedApt] = useState<Appointment | null>(null);
  const [checkinMessage, setCheckinMessage] = useState('');

  // Method 2: Interactive API Simulator
  const [simAptCode, setSimAptCode] = useState('DHANV-2026-8921');
  const [simAction, setSimAction] = useState<'checkin' | 'complete'>('checkin');
  const [simResponse, setSimResponse] = useState<any>(null);
  const [simLoading, setSimLoading] = useState(false);

  // Active tab
  const [activeTab, setActiveTab] = useState<'queue' | 'method1' | 'method2'>('queue');

  const loadData = () => {
    const clinics = storage.getClinics();
    const current =
      clinics.find((c) => c.user_id === user?.id || c.email === user?.email) || clinics[0];
    setClinic(current);

    const apts = storage.getAppointments();
    setAppointments(apts);

    const logs = storage.getApiLogs();
    setApiLogs(logs);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Method 1: Manual Appointment Code Lookup
  const handleSearchAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckinMessage('');
    const code = inputCode.trim().toUpperCase();
    const apt = appointments.find(
      (a) => a.appointment_code.toUpperCase() === code || a.qr_code_hash.toUpperCase() === code
    );
    if (apt) {
      setSearchedApt(apt);
    } else {
      setSearchedApt(null);
      setCheckinMessage('No appointment found matching this code.');
    }
  };

  // Method 1: Perform check-in
  const handlePerformCheckin = (aptId: string) => {
    const updated = storage.updateAppointmentStatus(aptId, 'clinic_checked_in', {
      clinic_verified: true,
    });
    if (updated) {
      setSearchedApt(updated);
      setCheckinMessage(`Patient ${updated.patient_name} successfully checked in at clinic desk!`);
      loadData();
    }
  };

  // Method 1: Complete consultation
  const handlePerformComplete = (aptId: string) => {
    const updated = storage.updateAppointmentStatus(aptId, 'consultation_completed', {
      clinic_verified: true,
    });
    if (updated) {
      setSearchedApt(updated);
      setCheckinMessage(`Consultation completed for ${updated.patient_name}.`);
      loadData();
    }
  };

  // Method 2: Simulate API Webhook Call
  const handleRunApiSimulation = () => {
    setSimLoading(true);
    setTimeout(() => {
      const targetApt = appointments.find((a) => a.appointment_code === simAptCode);
      if (targetApt) {
        const nextStatus =
          simAction === 'checkin' ? 'clinic_checked_in' : 'consultation_completed';
        const updated = storage.updateAppointmentStatus(targetApt.id, nextStatus, {
          clinic_verified: true,
        });

        const resPayload = {
          success: true,
          status: 200,
          event: `appointment.${simAction}`,
          appointment_code: simAptCode,
          patient_name: targetApt.patient_name,
          updated_status: nextStatus,
          timestamp: new Date().toISOString(),
          cross_verified: updated?.status === 'cross_verified',
        };

        storage.addApiLog({
          client_name: clinic?.name || 'Clinic EMR',
          endpoint: `/api/v1/clinic/${simAction}`,
          http_method: 'POST',
          request_payload: JSON.stringify({ appointment_code: simAptCode }),
          response_status: 200,
        });

        setSimResponse(resPayload);
        loadData();
      } else {
        const errPayload = {
          success: false,
          status: 404,
          error: 'APPOINTMENT_NOT_FOUND',
          message: `Code ${simAptCode} does not exist in Dhanvantari registry.`,
          timestamp: new Date().toISOString(),
        };

        storage.addApiLog({
          client_name: clinic?.name || 'Clinic EMR',
          endpoint: `/api/v1/clinic/${simAction}`,
          http_method: 'POST',
          request_payload: JSON.stringify({ appointment_code: simAptCode }),
          response_status: 404,
        });

        setSimResponse(errPayload);
      }
      setSimLoading(false);
    }, 600);
  };

  if (!clinic) return null;

  return (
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
              <span className="text-lg font-black text-tealMed-900">REST v1 Active</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-2xl p-2 shadow-soft border border-slate-200 flex gap-2 text-xs sm:text-sm font-bold overflow-x-auto">
          <button
            onClick={() => setActiveTab('queue')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap ${
              activeTab === 'queue'
                ? 'bg-dhanvantari-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            📋 Today's Queue &amp; Check-ins ({appointments.length})
          </button>

          <button
            onClick={() => setActiveTab('method1')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'method1'
                ? 'bg-dhanvantari-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <QrCode className="w-4 h-4" />
            Method 1: Web QR &amp; Code Check-in
          </button>

          <button
            onClick={() => setActiveTab('method2')}
            className={`px-4 py-2.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 ${
              activeTab === 'method2'
                ? 'bg-dhanvantari-800 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Webhook className="w-4 h-4 text-emerald-500" />
            Method 2: Existing Clinic EMR API Sync
          </button>
        </div>

        {/* TAB 1: CLINIC QUEUE */}
        {activeTab === 'queue' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200">
            <h2 className="text-lg font-black text-slate-900 tracking-tight mb-4">
              Patient Queue Status at Reception
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                    <th className="py-3 px-3">Token</th>
                    <th className="py-3 px-3">Appointment Code</th>
                    <th className="py-3 px-3">Patient Name</th>
                    <th className="py-3 px-3">Doctor</th>
                    <th className="py-3 px-3">Date / Slot</th>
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
                      <td className="py-3 px-3 text-slate-500">
                        {apt.appointment_date} ({apt.appointment_time})
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                            apt.status === 'cross_verified'
                              ? 'bg-emerald-100 text-emerald-800'
                              : apt.status === 'consultation_completed'
                              ? 'bg-blue-100 text-blue-800'
                              : apt.status === 'clinic_checked_in'
                              ? 'bg-tealMed-100 text-tealMed-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {apt.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right space-x-1.5">
                        {apt.status !== 'clinic_checked_in' &&
                          apt.status !== 'consultation_completed' &&
                          apt.status !== 'cross_verified' && (
                            <button
                              onClick={() => handlePerformCheckin(apt.id)}
                              className="px-2.5 py-1 bg-tealMed-600 hover:bg-tealMed-700 text-white font-bold text-[10px] rounded-lg transition-colors"
                            >
                              Check In
                            </button>
                          )}
                        {apt.status === 'clinic_checked_in' && (
                          <button
                            onClick={() => handlePerformComplete(apt.id)}
                            className="px-2.5 py-1 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-[10px] rounded-lg transition-colors"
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

        {/* TAB 2: METHOD 1 — WEB QR & CODE CHECK-IN */}
        {activeTab === 'method1' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            <div className="md:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-6">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                  Method 1 Integration
                </span>
                <h2 className="text-xl font-black text-slate-900 tracking-tight">
                  Frontline Reception QR &amp; Code Scanner
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  When a patient arrives, scan their QR token or input their alphanumeric Appointment ID to record their physical presence in the queue.
                </p>
              </div>

              {/* Code Input Form */}
              <form onSubmit={handleSearchAppointment} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Enter Appointment ID or QR Reference
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="e.g., DHANV-2026-8921"
                      value={inputCode}
                      onChange={(e) => setInputCode(e.target.value)}
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-dhanvantari-800 uppercase"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2.5 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
                    >
                      <Search className="w-4 h-4" />
                      Verify Token
                    </button>
                  </div>
                </div>
              </form>

              {checkinMessage && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800">
                  {checkinMessage}
                </div>
              )}

              {/* Searched Appointment Result Card */}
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
                      Consulting: <strong className="text-slate-800">{searchedApt.doctor_name}</strong> ({searchedApt.doctor_specialisation})
                    </span>
                    <span className="text-xs text-slate-500 block mt-0.5">
                      Scheduled: {searchedApt.appointment_date} at {searchedApt.appointment_time}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-emerald-200 flex flex-wrap gap-2">
                    <button
                      onClick={() => handlePerformCheckin(searchedApt.id)}
                      disabled={searchedApt.status === 'clinic_checked_in'}
                      className="px-4 py-2 bg-tealMed-600 hover:bg-tealMed-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
                    >
                      ✓ Confirm Patient Check-In
                    </button>
                    <button
                      onClick={() => handlePerformComplete(searchedApt.id)}
                      className="px-4 py-2 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
                    >
                      ✓ Mark Visit Completed
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Camera QR Scanner Simulation */}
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

              <div className="text-xs text-slate-500">
                Tip: Click <strong>"📋 Today's Queue"</strong> to test one-click check-ins instantly.
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: METHOD 2 — EXISTING CLINIC SOFTWARE REST API SYNC */}
        {activeTab === 'method2' && (
          <div className="space-y-6">
            
            {/* API Credentials Card */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 block">
                    Method 2 Integration
                  </span>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">
                    External Clinic EMR Software API Credentials
                  </h2>
                  <p className="text-xs text-slate-500">
                    Use these authorized credentials to connect your existing clinic desktop software or hospital EMR via HTTPS Webhooks.
                  </p>
                </div>
                <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-full w-fit">
                  API Key Active
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Live API Secret Key
                  </span>
                  <div className="flex items-center justify-between font-mono text-xs text-slate-800 font-bold bg-white p-2 rounded-xl border border-slate-200">
                    <span>{clinic.api_key || 'dhanv_live_arogya_89a7f32bc0'}</span>
                    <button
                      onClick={() => alert('API Key copied to clipboard')}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                    Configured Webhook URL
                  </span>
                  <div className="font-mono text-xs text-slate-800 font-bold bg-white p-2 rounded-xl border border-slate-200 truncate">
                    {clinic.api_webhook_url || 'https://api.dhanvantari.in/v1/clinic/events'}
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive API Tester & Simulator */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-6">
              <div className="flex items-center gap-2">
                <Code className="w-5 h-5 text-tealMed-600" />
                <h3 className="text-lg font-black text-slate-900 tracking-tight">
                  Interactive Webhook Event Simulator
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Simulate your third-party clinic software sending check-in and visit-completed webhook payloads directly to Dhanvantari.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                
                {/* Simulator Controls */}
                <div className="md:col-span-5 space-y-4 p-5 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Appointment Code</label>
                    <input
                      type="text"
                      value={simAptCode}
                      onChange={(e) => setSimAptCode(e.target.value)}
                      className="w-full p-2 border rounded-xl font-mono bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Webhook Action</label>
                    <select
                      value={simAction}
                      onChange={(e) => setSimAction(e.target.value as any)}
                      className="w-full p-2 border rounded-xl bg-white"
                    >
                      <option value="checkin">POST /api/v1/clinic/checkin</option>
                      <option value="complete">POST /api/v1/clinic/complete</option>
                    </select>
                  </div>

                  <button
                    onClick={handleRunApiSimulation}
                    disabled={simLoading}
                    className="w-full py-2.5 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-70"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {simLoading ? 'Executing Request...' : 'Trigger Webhook API Event'}
                  </button>
                </div>

                {/* Response Payload Viewer */}
                <div className="md:col-span-7 bg-slate-900 text-emerald-400 rounded-2xl p-4 font-mono text-xs overflow-x-auto min-h-[190px]">
                  <div className="text-slate-400 text-[10px] uppercase border-b border-slate-800 pb-1 mb-2">
                    Live Server JSON Response
                  </div>
                  {simResponse ? (
                    <pre>{JSON.stringify(simResponse, null, 2)}</pre>
                  ) : (
                    <div className="text-slate-500 pt-8 text-center italic">
                      Click "Trigger Webhook API Event" to inspect server-side JSON response.
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* API Event Audit Logs Table */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4">
              <h3 className="text-base font-black text-slate-900 tracking-tight">
                Method 2 API Ingestion Audit Trail ({apiLogs.length})
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-3">Method</th>
                      <th className="py-2.5 px-3">Endpoint</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Payload Sample</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                    {apiLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50">
                        <td className="py-2.5 px-3 text-slate-500">
                          {log.created_at.split('T')[1].substring(0, 8)}
                        </td>
                        <td className="py-2.5 px-3 font-bold text-tealMed-700">{log.http_method}</td>
                        <td className="py-2.5 px-3 text-slate-800 font-semibold">{log.endpoint}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              log.response_status === 200
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {log.response_status} OK
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 truncate max-w-xs">
                          {log.request_payload || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
