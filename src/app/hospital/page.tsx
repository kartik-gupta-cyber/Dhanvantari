'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { storage } from '@/lib/storage';
import { Hospital, Appointment } from '@/types';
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
} from 'lucide-react';

export default function HospitalPortalPage() {
  const { user } = useAuth();

  const [hospital, setHospital] = useState<Hospital | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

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

    setAvailableBeds(current.available_beds);
    setIcuAvailable(current.icu_beds_available);
    setOxygenAvailable(current.oxygen_beds_available);
    setVentilatorAvailable(current.ventilator_beds_available);

    const apts = storage.getAppointments();
    setAppointments(apts);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Handle Bed Updates
  const handleUpdateBeds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospital) return;

    storage.updateHospitalBeds(hospital.id, {
      available_beds: Number(availableBeds),
      icu_beds_available: Number(icuAvailable),
      oxygen_beds_available: Number(oxygenAvailable),
      ventilator_beds_available: Number(ventilatorAvailable),
    });

    setSaveSuccess(true);
    loadData();
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  if (!hospital) return null;

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Verification Status Banner if Pending */}
        {hospital.verification_status === 'pending' && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm flex items-start gap-3 shadow-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold block mb-0.5">Hospital Credential Verification Pending</strong>
              <span>
                Your hospital institutional registration is under review by State Medical Administrators. Real-time emergency bed feeds will be marked verified once approved.
              </span>
            </div>
          </div>
        )}

        {/* Hospital Header */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-700 text-white font-black flex items-center justify-center text-3xl shadow-md shrink-0">
              🏥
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
                <span>Superintendent: {hospital.administrator_name}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-2.5 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-700 block">
                24x7 Emergency Desk
              </span>
              <a
                href={`tel:${hospital.emergency_phone}`}
                className="text-base font-black text-red-900 hover:underline flex items-center gap-1"
              >
                <Phone className="w-3.5 h-3.5" />
                {hospital.emergency_phone}
              </a>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-2xl px-4 py-2.5 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 block">Total Campus Beds</span>
              <span className="text-lg font-black text-blue-900">{hospital.total_beds} Beds</span>
            </div>
          </div>
        </div>

        {/* Real-time Bed & Resource Publishing Form */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                Real-Time Resource Telemetry
              </span>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">
                Hospital Bed &amp; Critical Care Availability Status
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Hospital administrators must publish accurate counts. Every update records a verified timestamp visible to emergency responders and the public.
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
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Bed status synchronized successfully! Live patient map updated immediately.</span>
            </div>
          )}

          <form onSubmit={handleUpdateBeds} className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Available General Beds
                </label>
                <input
                  type="number"
                  min="0"
                  max={hospital.total_beds}
                  value={availableBeds}
                  onChange={(e) => setAvailableBeds(Number(e.target.value))}
                  className="w-full text-2xl font-black text-slate-900 p-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                />
                <span className="text-[10px] text-slate-400 mt-1 block">Total: {hospital.total_beds} beds</span>
              </div>

              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200">
                <label className="block text-xs font-bold text-blue-900 mb-1">
                  Available ICU Beds
                </label>
                <input
                  type="number"
                  min="0"
                  max={hospital.icu_beds_total}
                  value={icuAvailable}
                  onChange={(e) => setIcuAvailable(Number(e.target.value))}
                  className="w-full text-2xl font-black text-blue-900 p-2 rounded-xl border border-blue-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <span className="text-[10px] text-blue-500 mt-1 block">Total ICU: {hospital.icu_beds_total} beds</span>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                <label className="block text-xs font-bold text-emerald-900 mb-1">
                  Oxygen Supported Beds
                </label>
                <input
                  type="number"
                  min="0"
                  value={oxygenAvailable}
                  onChange={(e) => setOxygenAvailable(Number(e.target.value))}
                  className="w-full text-2xl font-black text-emerald-900 p-2 rounded-xl border border-emerald-300 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <span className="text-[10px] text-emerald-600 mt-1 block">With centralized O2</span>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200">
                <label className="block text-xs font-bold text-purple-900 mb-1">
                  Ventilator Supported Beds
                </label>
                <input
                  type="number"
                  min="0"
                  value={ventilatorAvailable}
                  onChange={(e) => setVentilatorAvailable(Number(e.target.value))}
                  className="w-full text-2xl font-black text-purple-900 p-2 rounded-xl border border-purple-300 bg-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
                <span className="text-[10px] text-purple-500 mt-1 block">Invasive / Non-invasive</span>
              </div>

            </div>

            <button
              type="submit"
              className="py-3 px-6 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Publish Verified Bed Counts
            </button>
          </form>
        </div>

        {/* Hospital Departments & Medical Services */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4">
            <h3 className="text-base font-black text-slate-900 tracking-tight">
              Hospital Departments &amp; Specialities
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 font-semibold text-slate-800">
                🚨 Emergency &amp; Trauma (24x7)
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 font-semibold text-slate-800">
                ❤️ Cardiology &amp; Cath Lab
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 font-semibold text-slate-800">
                🤰 Obstetrics &amp; Gynecology
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 font-semibold text-slate-800">
                👶 Pediatrics &amp; Neonatology
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 font-semibold text-slate-800">
                🦴 Orthopedics &amp; Trauma Surgery
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 font-semibold text-slate-800">
                🩸 Nephrology &amp; Hemodialysis
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 space-y-4">
            <h3 className="text-base font-black text-slate-900 tracking-tight">
              Ayushman Bharat PM-JAY Empanelment
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              This hospital is an empanelled cashless healthcare provider under the National Health Authority (NHA). Dedicated Ayushman Mitra desks are operational at the main entrance for patient claim assistance.
            </p>
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs text-emerald-900 space-y-1">
              <div>• <strong>Package Coverage:</strong> Secondary &amp; Tertiary Surgical Packages</div>
              <div>• <strong>Helpdesk Contact:</strong> 0381-2357005 (Ext: 104)</div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
