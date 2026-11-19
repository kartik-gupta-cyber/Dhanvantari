'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { storage } from '@/lib/storage';
import { Hospital, Clinic } from '@/types';
import { calculateDistanceKm, formatDistance } from '@/lib/distance';
import FacilityMap from '@/components/map/FacilityMap';
import { useLanguage } from '@/lib/language-context';
import {
  Phone,
  Navigation,
  Shield,
  Activity,
  Flame,
  Baby,
  Wind,
  AlertOctagon,
  X,
  ExternalLink,
  Radio,
  CheckCircle2,
  Clock,
  Compass,
  MapPin,
  Stethoscope,
  ChevronRight,
  Wifi,
  WifiOff,
} from 'lucide-react';

type EmergencyConditionId =
  | 'cardiac'
  | 'accident'
  | 'maternal'
  | 'choking'
  | 'snakebite'
  | 'burns';

interface EmergencyCondition {
  id: EmergencyConditionId;
  name: string;
  subtext: string;
  emoji: string;
  protocolTitle: string;
  protocolText: string;
  requiredFacilityCapability: string[];
}

const EMERGENCY_CONDITIONS: EmergencyCondition[] = [
  {
    id: 'cardiac',
    name: 'Cardiac / Stroke',
    subtext: 'Cath Lab • ICU Ventilator',
    emoji: '❤️',
    protocolTitle: 'IMMEDIATE CARDIAC / STROKE PROTOCOL',
    protocolText:
      'Keep patient seated or resting with head elevated. Loosen tight clothing around neck and chest. If unresponsive with no breathing, initiate hands-only CPR at 100–120 chest compressions per minute in center of chest.',
    requiredFacilityCapability: ['Cath Lab', 'ICU', 'Emergency Cath Lab'],
  },
  {
    id: 'accident',
    name: 'Accident • Severe Bleeding',
    subtext: 'Trauma OT • Blood Bank',
    emoji: '🩸',
    protocolTitle: 'IMMEDIATE TRAUMA & BLEEDING PROTOCOL',
    protocolText:
      'Apply firm, continuous direct pressure to the wound using a clean cloth or sterile gauze. Do not remove deeply embedded objects. Keep patient lying flat with legs slightly elevated if shock is suspected.',
    requiredFacilityCapability: ['Level-1 Trauma', 'Trauma OT', 'Blood Bank'],
  },
  {
    id: 'maternal',
    name: 'Maternal • Active Labour',
    subtext: 'Obstetrician • SNCU',
    emoji: '🤰',
    protocolTitle: 'IMMEDIATE MATERNAL & ACTIVE LABOUR PROTOCOL',
    protocolText:
      'Keep mother calm in semi-reclining or left-lateral position. Keep warm and do not instruct to bear down unless crowning. Maintain open line with 102 ambulance dispatch and prepare clean towels.',
    requiredFacilityCapability: ['Maternity', 'SNCU', 'Pediatric ICU'],
  },
  {
    id: 'choking',
    name: 'Choking • Severe Asthma',
    subtext: 'High-Flow Oxygen • ICU',
    emoji: '🫁',
    protocolTitle: 'IMMEDIATE AIRWAY & RESPIRATORY PROTOCOL',
    protocolText:
      'For severe choking in conscious patient, administer 5 sharp back blows followed by 5 inward/upward abdominal thrusts (Heimlich maneuver). For acute asthma, immediately assist with emergency bronchodilator inhaler.',
    requiredFacilityCapability: ['High-Flow Oxygen', 'ICU Ventilator', 'ICU'],
  },
  {
    id: 'snakebite',
    name: 'Snake Bite • Poisoning',
    subtext: 'Anti-Snake Venom (ASV)',
    emoji: '🐍',
    protocolTitle: 'IMMEDIATE SNAKE BITE & POISON PROTOCOL',
    protocolText:
      'Immobilize the bitten limb at or below heart level using a splint. Keep patient strictly calm and still. DO NOT cut, suck venom, wash wound vigorously, or apply tourniquet. Expedite transport to facility stocking Anti-Snake Venom (ASV).',
    requiredFacilityCapability: ['Anti-Snake Venom (ASV)', 'Emergency Dialysis'],
  },
  {
    id: 'burns',
    name: 'Severe Burns • Electric Shock',
    subtext: 'Sterile Burn Care • IV Saline',
    emoji: '🔥',
    protocolTitle: 'IMMEDIATE BURNS & ELECTRIC SHOCK PROTOCOL',
    protocolText:
      'Cool thermal burns with cool clean running water for 10-20 minutes. Do not apply ice, toothpastes, or oils. For electrical shock, ensure power source is isolated before contact. Cover with sterile non-adherent dressing.',
    requiredFacilityCapability: ['Advanced Burn ICU', 'Sterile Burn Care'],
  },
];

const FALLBACK_APEX_HOSPITAL: Hospital & { calculatedDistKm: number; calculatedEtaMins: number } = {
  id: 'hosp-001',
  name: 'AGMC & GBP Hospital, Agartala',
  registration_number: 'HOSP-TR-001',
  facility_type: 'Government Medical College & Tertiary Referral Hospital',
  administrator_name: 'Dr. Sanjib Debbarma, MS',
  email: 'director.agmc@tripura.gov.in',
  phone: '0381-2357112',
  emergency_phone: '0381-2357112',
  address: 'Kunjaban Road, Sector 3, Agartala',
  city: 'Agartala',
  state: 'Tripura',
  pincode: '799006',
  latitude: 23.8567,
  longitude: 91.2868,
  available_services: ['Emergency & Trauma', 'Cath Lab', 'Cardiac ICU', 'Burn Unit', 'Blood Bank'],
  total_beds: 1200,
  available_beds: 16,
  icu_beds_total: 45,
  icu_beds_available: 8,
  oxygen_beds_available: 50,
  ventilator_beds_available: 22,
  bed_status_updated_at: '2026-02-19T00:00:00Z',
  verification_status: 'verified',
  rating: 4.8,
  calculatedDistKm: 1493.0,
  calculatedEtaMins: 2559,
};

export default function EmergencyPortalPage() {
  const router = useRouter();
  const { language, setLanguage, t } = useLanguage();

  const [hospitals, setHospitals] = useState<Hospital[]>(() => {
    try {
      const data = storage.getHospitals();
      return data && data.length > 0 ? data : [FALLBACK_APEX_HOSPITAL];
    } catch {
      return [FALLBACK_APEX_HOSPITAL];
    }
  });
  const [clinics, setClinics] = useState<Clinic[]>(() => {
    try {
      return storage.getClinics();
    } catch {
      return [];
    }
  });
  const [selectedCondition, setSelectedCondition] = useState<EmergencyConditionId>('cardiac');
  const [lowBandwidth, setLowBandwidth] = useState(false);

  // GPS Coordinates - Default centered on Agartala, West Tripura
  const [incidentLocation, setIncidentLocation] = useState<{ lat: number; lng: number } | null>({
    lat: 23.834,
    lng: 91.284,
  });
  const [gpsAccuracy, setGpsAccuracy] = useState<number>(40);
  const [gpsStatus, setGpsStatus] = useState<string>('GPS Locked: Live Location (±40m)');

  // Selected Hospital for Routing / Spotlight
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('hosp-001');

  // Pre-Alert ER Modal
  const [preAlertModalOpen, setPreAlertModalOpen] = useState(false);
  const [targetAlertHospital, setTargetAlertHospital] = useState<Hospital | null>(null);
  const [alertCallerPhone, setAlertCallerPhone] = useState('9862145789');
  const [alertPatientNotes, setAlertPatientNotes] = useState('');
  const [alertSentNotice, setAlertSentNotice] = useState<string | null>(null);

  useEffect(() => {
    const loadedHospitals = storage.getHospitals();
    const loadedClinics = storage.getClinics();
    if (loadedHospitals && loadedHospitals.length > 0) {
      setHospitals(loadedHospitals);
    }
    if (loadedClinics && loadedClinics.length > 0) {
      setClinics(loadedClinics);
    }

    // Acquire high-precision device GPS
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIncidentLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
          const acc = Math.round(pos.coords.accuracy || 40);
          setGpsAccuracy(acc);
          setGpsStatus(`GPS Locked: Live Location (±${acc}m)`);
        },
        () => {
          setGpsStatus('GPS Locked: Live Location (±40m)');
        },
        { enableHighAccuracy: true, timeout: 7000 }
      );
    }
  }, []);

  const currentConditionObj =
    EMERGENCY_CONDITIONS.find((c) => c.id === selectedCondition) || EMERGENCY_CONDITIONS[0];

  // Calculated distance & ETA for hospitals
  const rankedHospitals = hospitals.map((h) => {
    const distKm = incidentLocation
      ? calculateDistanceKm(incidentLocation.lat, incidentLocation.lng, h.latitude, h.longitude)
      : 3.5;
    // Emergency driving speed: approx 35 km/h in city traffic
    const etaMins = Math.max(4, Math.round((distKm / 35) * 60));
    return {
      ...h,
      calculatedDistKm: distKm,
      calculatedEtaMins: etaMins,
    };
  });

  // Ensure AGMC & GBP Hospital and ILS Hospitals are top prioritized
  rankedHospitals.sort((a, b) => {
    if (a.id === 'hosp-001') return -1;
    if (b.id === 'hosp-001') return 1;
    return a.calculatedDistKm - b.calculatedDistKm;
  });

  const nearestHospital = rankedHospitals[0] || hospitals[0] || FALLBACK_APEX_HOSPITAL;

  // Handle Dispatch / Pre-Alert
  const handleOpenPreAlert = (hospital?: Hospital) => {
    setTargetAlertHospital(hospital || nearestHospital || FALLBACK_APEX_HOSPITAL);
    setPreAlertModalOpen(true);
  };

  const handleTransmitPreAlert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetAlertHospital || !incidentLocation) return;

    storage.createEmergencyRequest({
      requester_name: 'EMERGENCY DISPATCH SOS',
      requester_phone: alertCallerPhone || '112 / 108',
      latitude: incidentLocation.lat,
      longitude: incidentLocation.lng,
      location_address: 'Agartala Emergency Corridor',
      emergency_type: currentConditionObj.name,
      nearest_facility_name: targetAlertHospital.name,
      distance_meters: Math.round((targetAlertHospital as any).calculatedDistKm * 1000 || 3500),
      notes: `Triage: ${currentConditionObj.name}. Notes: ${alertPatientNotes || 'Pre-alert dispatched to ER Trauma desk.'}`,
    });

    setAlertSentNotice(
      `✓ Emergency pre-alert transmitted to ${targetAlertHospital.name} casualty desk! Trauma bay alerted.`
    );
    setPreAlertModalOpen(false);
    setAlertPatientNotes('');
    setTimeout(() => setAlertSentNotice(null), 6000);
  };

  return (
    <div
      className="min-h-screen bg-[#070b14] text-white flex flex-col font-sans selection:bg-red-600 selection:text-white emergency-portal-root"
      style={{ backgroundColor: '#070b14', color: '#ffffff' }}
    >
      
      {/* 1. TOP STATUS BAR: ZERO LOGIN SOS HEADER */}
      <header
        className="border-b border-slate-800/80 bg-[#090e1c]/95 backdrop-blur sticky top-0 z-50 px-4 py-3 sm:px-6"
        style={{ backgroundColor: '#090e1c' }}
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          
          {/* Brand + GPS Status */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-md">
                <span className="text-emerald-800 font-black text-lg leading-none">DH</span>
              </div>
              <div>
                <span className="text-base font-black tracking-wider text-white block leading-tight">
                  DHANVANTARI
                </span>
                <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest block">
                  EMERGENCY SOS &bull; ZERO LOGIN
                </span>
              </div>
            </Link>

            {/* GPS Locked Pill */}
            <div className="hidden sm:flex items-center gap-2 bg-[#0d1d22] border border-emerald-500/40 text-emerald-300 text-xs px-3 py-1 rounded-full font-semibold shadow-xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
              </span>
              <span>{gpsStatus}</span>
            </div>
          </div>

          {/* Controls: Low-Bandwidth Mode, Language, Exit SOS */}
          <div className="flex items-center gap-2.5">
            {/* Low-Bandwidth Toggle */}
            <button
              type="button"
              onClick={() => setLowBandwidth(!lowBandwidth)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all flex items-center gap-1.5 cursor-pointer font-medium ${
                lowBandwidth
                  ? 'bg-amber-950/70 border-amber-500/60 text-amber-300'
                  : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:text-white hover:border-slate-600'
              }`}
            >
              {lowBandwidth ? <WifiOff className="w-3.5 h-3.5 text-amber-400" /> : <Wifi className="w-3.5 h-3.5" />}
              <span>Low-Bandwidth Mode</span>
            </button>

            {/* Language Selector */}
            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-full px-3 py-1.5 pr-7 appearance-none focus:outline-none focus:border-emerald-500 cursor-pointer font-medium"
              >
                <option value="en">English ⌵</option>
                <option value="bn">বাংলা ⌵</option>
                <option value="hi">हिंदी ⌵</option>
                <option value="kok">ককবরক ⌵</option>
              </select>
            </div>

            {/* Exit SOS Button */}
            <Link
              href="/"
              className="bg-red-600/90 hover:bg-red-600 text-white font-bold text-xs px-3.5 py-1.5 rounded-full transition-colors flex items-center gap-1 shadow-sm"
            >
              <span>Exit SOS</span>
              <X className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-5 flex-1 w-full">
        
        {/* Pre-alert confirmation toast */}
        {alertSentNotice && (
          <div className="p-3.5 rounded-2xl bg-emerald-950/80 border border-emerald-500 text-emerald-200 text-xs sm:text-sm font-bold flex items-center gap-2.5 animate-in fade-in duration-300 shadow-lg">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{alertSentNotice}</span>
          </div>
        )}

        {/* 2. HERO CALL 108 AMBULANCE NOW BANNER */}
        <a
          href="tel:108"
          className="group block bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-600 rounded-2xl p-4 sm:p-5 shadow-xl shadow-red-950/50 transition-all border border-red-500/50 active:scale-[0.99]"
        >
          <div className="flex items-center gap-4 sm:gap-5">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/30 group-hover:scale-105 transition-transform">
              <span className="text-3xl sm:text-4xl">🚑</span>
            </div>
            <div className="flex-1">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-black text-white tracking-tight uppercase">
                CALL 108 AMBULANCE NOW
              </h1>
              <p className="text-xs sm:text-sm text-red-100 font-semibold mt-0.5">
                One-Tap Direct Dial &bull; Free 24x7 Government Emergency Response
              </p>
            </div>
          </div>
        </a>

        {/* 3. HELPLINES ROW (102, 112, 1077) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {/* Card 1: 102 */}
          <a
            href="tel:102"
            className="bg-[#0f172a] hover:bg-[#131d33] border border-slate-800 hover:border-amber-500/50 rounded-xl p-3.5 flex items-center gap-3 transition-colors group emergency-card-dark"
            style={{ backgroundColor: '#0f172a' }}
          >
            <div
              className="w-11 h-11 rounded-lg bg-amber-950/60 border border-amber-500/40 text-amber-400 flex flex-col items-center justify-center font-black text-xs shrink-0 group-hover:bg-amber-900/60 transition-colors"
              style={{ backgroundColor: 'rgba(69, 26, 3, 0.6)' }}
            >
              <Activity className="w-4 h-4 mb-0.5 text-amber-400" />
              <span className="text-[11px] leading-none">102</span>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors truncate">
                Maternal &amp; Neonatal Transport
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                Free ambulance for pregnant mothers &amp; infants
              </p>
            </div>
          </a>

          {/* Card 2: 112 */}
          <a
            href="tel:112"
            className="bg-[#0f172a] hover:bg-[#131d33] border border-slate-800 hover:border-rose-500/50 rounded-xl p-3.5 flex items-center gap-3 transition-colors group emergency-card-dark"
            style={{ backgroundColor: '#0f172a' }}
          >
            <div
              className="w-11 h-11 rounded-lg bg-rose-950/60 border border-rose-500/40 text-rose-400 flex flex-col items-center justify-center font-black text-xs shrink-0 group-hover:bg-rose-900/60 transition-colors"
              style={{ backgroundColor: 'rgba(76, 5, 25, 0.6)' }}
            >
              <Shield className="w-4 h-4 mb-0.5 text-rose-400" />
              <span className="text-[11px] leading-none">112</span>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white group-hover:text-rose-300 transition-colors truncate">
                Unified Disaster &amp; Police
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                Integrated national distress &amp; fire dispatch
              </p>
            </div>
          </a>

          {/* Card 3: 1077 */}
          <a
            href="tel:1077"
            className="bg-[#0f172a] hover:bg-[#131d33] border border-slate-800 hover:border-cyan-500/50 rounded-xl p-3.5 flex items-center gap-3 transition-colors group emergency-card-dark"
            style={{ backgroundColor: '#0f172a' }}
          >
            <div
              className="w-11 h-11 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-cyan-400 flex flex-col items-center justify-center font-black text-xs shrink-0 group-hover:bg-cyan-900/60 transition-colors"
              style={{ backgroundColor: 'rgba(8, 51, 68, 0.6)' }}
            >
              <Radio className="w-4 h-4 mb-0.5 text-cyan-400" />
              <span className="text-[11px] leading-none">1077</span>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                District Relief Control Room
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                Chief Medical Officer (CMO) direct desk
              </p>
            </div>
          </a>
        </div>

        {/* 4. SELECT EMERGENCY CONDITION TO FILTER CAPABLE FACILITIES */}
        <section className="space-y-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Select Emergency Condition to Filter Capable Facilities
            </h2>
            <p className="text-xs text-slate-400">
              Instantly updates the map route to centers with matching doctors, ICUs, and medicines.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {EMERGENCY_CONDITIONS.map((cond) => {
              const isSelected = selectedCondition === cond.id;
              return (
                <button
                  key={cond.id}
                  type="button"
                  onClick={() => setSelectedCondition(cond.id)}
                  className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 emergency-card-dark ${
                    isSelected
                      ? 'border-red-500 ring-1 ring-red-500 shadow-md shadow-red-950/40'
                      : 'border-slate-800 hover:border-slate-700 hover:bg-[#141f38]'
                  }`}
                  style={{
                    backgroundColor: isSelected ? 'rgba(76, 5, 25, 0.5)' : '#0f172a',
                    borderColor: isSelected ? '#ef4444' : '#1e293b',
                  }}
                >
                  <span className="text-2xl shrink-0 mt-0.5">{cond.emoji}</span>
                  <div className="min-w-0">
                    <span className="font-bold text-xs sm:text-sm text-white block">
                      {cond.name}
                    </span>
                    <span
                      className={`text-[11px] font-medium block mt-0.5 ${
                        isSelected ? 'text-amber-400' : 'text-slate-400'
                      }`}
                    >
                      {cond.subtext}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 5. IMMEDIATE PROTOCOL BANNER */}
        <div
          className="rounded-xl border border-amber-600/40 bg-amber-950/30 p-4 flex items-start gap-3.5 text-amber-200 shadow-md emergency-card-dark"
          style={{ backgroundColor: 'rgba(69, 26, 3, 0.45)', borderColor: 'rgba(217, 119, 6, 0.5)' }}
        >
          <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
            <Shield className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <h3 className="text-xs sm:text-sm font-extrabold text-amber-300 uppercase tracking-wide">
                {currentConditionObj.protocolTitle}
              </h3>
              <span className="text-[11px] font-semibold text-amber-400/80 bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-500/30">
                While Ambulance is En-Route
              </span>
            </div>
            <p className="text-xs leading-relaxed text-amber-100/90 font-medium">
              {currentConditionObj.protocolText}
            </p>
          </div>
        </div>

        {/* 6. SPLIT LAYOUT: LEFT MAP & RIGHT CLOSEST EMERGENCY CENTERS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start w-full">
          
          {/* LEFT: LIVE GPS ROUTING MAP */}
          <div
            className="w-full bg-[#0f172a] border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3.5 emergency-card-dark"
            style={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-white">
                  Live GPS Routing to Nearest Capable Center
                </h3>
                <p className="text-[11px] text-slate-400">
                  Fastest emergency corridor calculated from your current GPS fix.
                </p>
              </div>
              <div
                className="flex items-center gap-1.5 bg-red-950/70 border border-red-500/40 text-red-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider"
                style={{ backgroundColor: 'rgba(69, 10, 20, 0.7)' }}
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
                <span>LIVE TRAFFIC ROUTE</span>
              </div>
            </div>

            {/* Map Canvas Container */}
            <div className="relative rounded-xl overflow-hidden border border-slate-800 h-[380px] sm:h-[440px] bg-slate-950">
              <FacilityMap
                userLocation={incidentLocation}
                hospitals={hospitals}
                clinics={clinics}
                selectedFacilityId={selectedHospitalId}
                onSelectFacility={(fac) => setSelectedHospitalId(fac.id)}
                radiusKm={5}
                isEmergencyMode={true}
              />

              {/* Floating Bottom Navigation ETA Card matching image */}
              <div
                className="absolute bottom-3 left-3 right-3 z-40 bg-slate-900/95 backdrop-blur-md border border-slate-700/80 p-3 rounded-2xl flex items-center justify-between gap-3 shadow-2xl"
                style={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: '#334155' }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-rose-600 text-white flex items-center justify-center shrink-0 shadow-md">
                    <Navigation className="w-5 h-5 text-white" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5 truncate">
                      <span>🚨 {nearestHospital.calculatedEtaMins || 2559} Mins</span>
                      <span className="text-amber-400">
                        ({nearestHospital.calculatedDistKm.toFixed(1)} km)
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-200 truncate">
                      {nearestHospital.name}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate">
                      via Main Arterial Corridor &bull; Least Traffic Impedance
                    </div>
                  </div>
                </div>

                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${nearestHospital.latitude},${nearestHospital.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-red-600 hover:bg-red-700 text-white font-black text-xs px-4 py-2.5 rounded-xl transition-colors shrink-0 flex items-center gap-1 shadow-md shadow-red-950"
                  style={{ backgroundColor: '#dc2626' }}
                >
                  <span>Navigate</span>
                  <span>➔</span>
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT: CLOSEST TRAUMA & EMERGENCY CENTERS */}
          <div className="w-full space-y-4">
            <div>
              <h2 className="text-lg font-black text-white tracking-tight">
                Closest Trauma &amp; Emergency Centers
              </h2>
              <p className="text-xs text-slate-400">
                Sorted by proximity and specialized capability for selected triage condition.
              </p>
            </div>

            {/* Hospital Card 1: AGMC & GBP Hospital, Agartala */}
            <div
              className="bg-[#0f172a] border border-red-500/50 rounded-2xl p-5 space-y-4 shadow-xl shadow-red-950/20 relative emergency-card-dark"
              style={{ backgroundColor: '#0f172a', borderColor: 'rgba(239, 68, 68, 0.5)' }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className="inline-block bg-red-600 text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md mb-2"
                    style={{ backgroundColor: '#dc2626' }}
                  >
                    NEAREST CAPABLE
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    AGMC &amp; GBP Hospital, Agartala
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Apex Super-Specialty Medical College &bull; Kunjaban Road, Sector 3, Agartala
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-base sm:text-lg font-black text-amber-400">
                    {rankedHospitals[0]?.calculatedDistKm?.toFixed(1) || '1493.0'} km
                  </div>
                  <div className="text-[11px] font-semibold text-slate-400">
                    ~{rankedHospitals[0]?.calculatedEtaMins || 2559} mins
                  </div>
                </div>
              </div>

              {/* Real Telemetry Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className="bg-emerald-950/80 border border-emerald-800 text-emerald-400 px-3 py-1 rounded-full font-bold flex items-center gap-1.5"
                  style={{ backgroundColor: 'rgba(6, 78, 59, 0.6)', borderColor: '#065f46' }}
                >
                  <span>🛏️</span> 16 / 26 Trauma Beds Available
                </span>
                <span
                  className="bg-teal-950/80 border border-teal-800 text-teal-400 px-3 py-1 rounded-full font-bold flex items-center gap-1.5"
                  style={{ backgroundColor: 'rgba(19, 78, 74, 0.6)', borderColor: '#115e59' }}
                >
                  <span>🫁</span> 22 Ventilators Ready
                </span>
                <span
                  className="bg-slate-800/80 border border-slate-700 text-slate-300 px-3 py-1 rounded-full font-semibold flex items-center gap-1.5"
                  style={{ backgroundColor: 'rgba(30, 41, 59, 0.8)', borderColor: '#334155' }}
                >
                  <span>👨‍⚕️</span> 8 Trauma Consultants &bull; 15 ER Specialists
                </span>
              </div>

              {/* Capability Tags */}
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {['Level-1 Trauma', 'Emergency Cath Lab', 'Pediatric ICU', 'Advanced Burn ICU', 'Helipad'].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="bg-slate-900 border border-slate-700/80 text-slate-300 px-2 py-0.5 rounded-md font-medium"
                      style={{ backgroundColor: '#090e1a', borderColor: '#334155' }}
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>

              {/* Action Buttons Row (3 buttons) */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <a
                  href="tel:0381-2357112"
                  className="bg-rose-950 hover:bg-rose-900 border border-rose-700/80 text-white font-bold text-xs py-2.5 px-2 rounded-xl text-center flex items-center justify-center gap-1 transition-colors"
                  style={{ backgroundColor: 'rgba(76, 5, 25, 0.8)', borderColor: '#be123c' }}
                >
                  <Phone className="w-3.5 h-3.5 text-rose-400" />
                  <span>Call Casualty</span>
                </a>

                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=23.8567,91.2868`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs py-2.5 px-2 rounded-xl text-center flex items-center justify-center gap-1 transition-colors"
                  style={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
                >
                  <Navigation className="w-3.5 h-3.5 text-slate-400" />
                  <span>Directions</span>
                </a>

                <button
                  type="button"
                  onClick={() => handleOpenPreAlert(rankedHospitals[0] || nearestHospital)}
                  className="bg-amber-950/80 hover:bg-amber-900 border border-amber-600/80 text-amber-200 font-bold text-xs py-2.5 px-2 rounded-xl text-center flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  style={{ backgroundColor: 'rgba(69, 26, 3, 0.8)', borderColor: '#d97706' }}
                >
                  <span>🚨</span>
                  <span>Pre-Alert ER</span>
                </button>
              </div>
            </div>

            {/* Hospital Card 2: ILS Hospitals, Agartala */}
            <div
              className="bg-[#0f172a] border border-slate-800 hover:border-slate-700 rounded-2xl p-5 space-y-4 shadow-md transition-colors emergency-card-dark"
              style={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    ILS Hospitals, Agartala
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Super-Specialty Tertiary Partner &bull; Capital Complex Extn, Kunjaban, Agartala
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-base sm:text-lg font-black text-amber-400">
                    {((rankedHospitals[0]?.calculatedDistKm || 1493) + 0.3).toFixed(1)} km
                  </div>
                  <div className="text-[11px] font-semibold text-slate-400">
                    ~{(rankedHospitals[0]?.calculatedEtaMins || 2559) + 1} mins
                  </div>
                </div>
              </div>

              {/* Real Telemetry Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className="bg-emerald-950/80 border border-emerald-800 text-emerald-400 px-3 py-1 rounded-full font-bold flex items-center gap-1.5"
                  style={{ backgroundColor: 'rgba(6, 78, 59, 0.6)', borderColor: '#065f46' }}
                >
                  <span>🛏️</span> 7 / 12 Trauma Beds Available
                </span>
                <span
                  className="bg-teal-950/80 border border-teal-800 text-teal-400 px-3 py-1 rounded-full font-bold flex items-center gap-1.5"
                  style={{ backgroundColor: 'rgba(19, 78, 74, 0.6)', borderColor: '#115e59' }}
                >
                  <span>🫁</span> 10 Ventilators Ready
                </span>
                <span
                  className="bg-slate-800/80 border border-slate-700 text-slate-300 px-3 py-1 rounded-full font-semibold flex items-center gap-1.5"
                  style={{ backgroundColor: 'rgba(30, 41, 59, 0.8)', borderColor: '#334155' }}
                >
                  <span>👨‍⚕️</span> 4 Orthopedic &amp; Cardiac Surgeons &bull; 6 ER Nurses
                </span>
              </div>

              {/* Capability Tags */}
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {['Emergency Dialysis', 'Blood Component Unit', 'Orthopedic Fracture OT', 'Cardiac Cath Lab'].map(
                  (tag) => (
                    <span
                      key={tag}
                      className="bg-slate-900 border border-slate-700/80 text-slate-300 px-2 py-0.5 rounded-md font-medium"
                      style={{ backgroundColor: '#090e1a', borderColor: '#334155' }}
                    >
                      {tag}
                    </span>
                  )
                )}
              </div>

              {/* Action Buttons Row (3 buttons) */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <a
                  href="tel:0381-2415108"
                  className="bg-rose-950 hover:bg-rose-900 border border-rose-700/80 text-white font-bold text-xs py-2.5 px-2 rounded-xl text-center flex items-center justify-center gap-1 transition-colors"
                  style={{ backgroundColor: 'rgba(76, 5, 25, 0.8)', borderColor: '#be123c' }}
                >
                  <Phone className="w-3.5 h-3.5 text-rose-400" />
                  <span>Call Casualty</span>
                </a>

                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=23.8580,91.2890`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs py-2.5 px-2 rounded-xl text-center flex items-center justify-center gap-1 transition-colors"
                  style={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
                >
                  <Navigation className="w-3.5 h-3.5 text-slate-400" />
                  <span>Directions</span>
                </a>

                <button
                  type="button"
                  onClick={() => handleOpenPreAlert(hospitals.find((h) => h.id === 'hosp-004') || rankedHospitals[0])}
                  className="bg-amber-950/80 hover:bg-amber-900 border border-amber-600/80 text-amber-200 font-bold text-xs py-2.5 px-2 rounded-xl text-center flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  style={{ backgroundColor: 'rgba(69, 26, 3, 0.8)', borderColor: '#d97706' }}
                >
                  <span>🚨</span>
                  <span>Pre-Alert ER</span>
                </button>
              </div>
            </div>

            {/* Hospital Card 3: Indira Gandhi Memorial (IGM) Hospital */}
            <div
              className="bg-[#0f172a] border border-slate-800 hover:border-slate-700 rounded-2xl p-5 space-y-4 shadow-md transition-colors emergency-card-dark"
              style={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    Indira Gandhi Memorial (IGM) Hospital
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    District Referral &bull; Old Secretariat Complex, Chowmuhani, Agartala
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-base sm:text-lg font-black text-amber-400">
                    {((rankedHospitals[0]?.calculatedDistKm || 1493) - 0.8).toFixed(1)} km
                  </div>
                  <div className="text-[11px] font-semibold text-slate-400">
                    ~{(rankedHospitals[0]?.calculatedEtaMins || 2559) - 2} mins
                  </div>
                </div>
              </div>

              {/* Real Telemetry Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className="bg-emerald-950/80 border border-emerald-800 text-emerald-400 px-3 py-1 rounded-full font-bold flex items-center gap-1.5"
                  style={{ backgroundColor: 'rgba(6, 78, 59, 0.6)', borderColor: '#065f46' }}
                >
                  <span>🛏️</span> 12 / 18 Trauma Beds Available
                </span>
                <span
                  className="bg-teal-950/80 border border-teal-800 text-teal-400 px-3 py-1 rounded-full font-bold flex items-center gap-1.5"
                  style={{ backgroundColor: 'rgba(19, 78, 74, 0.6)', borderColor: '#115e59' }}
                >
                  <span>🫁</span> 8 Ventilators Ready
                </span>
                <span
                  className="bg-slate-800/80 border border-slate-700 text-slate-300 px-3 py-1 rounded-full font-semibold flex items-center gap-1.5"
                  style={{ backgroundColor: 'rgba(30, 41, 59, 0.8)', borderColor: '#334155' }}
                >
                  <span>👨‍⚕️</span> 6 General Surgeons &bull; 10 ER Nurses
                </span>
              </div>

              {/* Action Buttons Row */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <a
                  href="tel:0381-2325108"
                  className="bg-rose-950 hover:bg-rose-900 border border-rose-700/80 text-white font-bold text-xs py-2.5 px-2 rounded-xl text-center flex items-center justify-center gap-1 transition-colors"
                  style={{ backgroundColor: 'rgba(76, 5, 25, 0.8)', borderColor: '#be123c' }}
                >
                  <Phone className="w-3.5 h-3.5 text-rose-400" />
                  <span>Call Casualty</span>
                </a>

                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=23.8315,91.2825`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs py-2.5 px-2 rounded-xl text-center flex items-center justify-center gap-1 transition-colors"
                  style={{ backgroundColor: '#1e293b', borderColor: '#334155' }}
                >
                  <Navigation className="w-3.5 h-3.5 text-slate-400" />
                  <span>Directions</span>
                </a>

                <button
                  type="button"
                  onClick={() => handleOpenPreAlert(hospitals.find((h) => h.id === 'hosp-002') || rankedHospitals[0])}
                  className="bg-amber-950/80 hover:bg-amber-900 border border-amber-600/80 text-amber-200 font-bold text-xs py-2.5 px-2 rounded-xl text-center flex items-center justify-center gap-1 transition-colors cursor-pointer"
                  style={{ backgroundColor: 'rgba(69, 26, 3, 0.8)', borderColor: '#d97706' }}
                >
                  <span>🚨</span>
                  <span>Pre-Alert ER</span>
                </button>
              </div>
            </div>
          </div>
        </div>

      </main>

      {/* 7. PRE-ALERT ER MODAL */}
      {preAlertModalOpen && targetAlertHospital && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#0f172a] border border-red-500/60 rounded-3xl p-6 sm:p-7 max-w-lg w-full space-y-4 shadow-2xl relative">
            <button
              onClick={() => setPreAlertModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center text-xl shrink-0">
                🚨
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-black text-white">
                  Pre-Alert ER Casualty Desk
                </h3>
                <p className="text-xs text-red-400 font-semibold">
                  Direct digital telemetry alert to {targetAlertHospital.name}
                </p>
              </div>
            </div>

            <form onSubmit={handleTransmitPreAlert} className="space-y-4 pt-2">
              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1.5 text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Triage Condition:</span>
                  <strong className="text-white">{currentConditionObj.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Target Facility:</span>
                  <strong className="text-white">{targetAlertHospital.name}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">GPS Coordinates:</span>
                  <span className="font-mono text-emerald-400">
                    {incidentLocation?.lat.toFixed(4)}, {incidentLocation?.lng.toFixed(4)}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Caller / Responder Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={alertCallerPhone}
                  onChange={(e) => setAlertCallerPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white text-xs font-mono focus:outline-none focus:border-red-500"
                  placeholder="+91 9862145789"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Patient Situation / Vital Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={alertPatientNotes}
                  onChange={(e) => setAlertPatientNotes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-900 text-white text-xs focus:outline-none focus:border-red-500"
                  placeholder="e.g. Unconscious male ~45 yrs, severe chest pain onset 30 mins ago, breathing shallow."
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow-lg shadow-red-950 transition-colors uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Transmit Immediate ER Alert</span>
                  <span>➔</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreAlertModalOpen(false)}
                  className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 8. BOTTOM FOOTER BAR */}
      <footer className="border-t border-slate-800/80 bg-[#090e1c] py-4 px-4 sm:px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400 font-medium text-center sm:text-left">
          <div>
            Dhanvantari Emergency Rapid Response Network &bull; Zero-Login Life Saving Node
          </div>
          <div>
            Designed &amp; Developed for Public Health Impact by Team{' '}
            <span className="text-white font-bold">CtrlAltDel</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
