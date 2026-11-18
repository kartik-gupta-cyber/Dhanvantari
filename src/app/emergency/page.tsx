'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { storage } from '@/lib/storage';
import { Hospital, Clinic } from '@/types';
import { calculateDistanceKm, formatDistance } from '@/lib/distance';
import FacilityMap from '@/components/map/FacilityMap';
import {
  AlertTriangle,
  Phone,
  MapPin,
  Navigation,
  ShieldAlert,
  Clock,
  Compass,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

export default function EmergencyPortalPage() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [clinics, setClinics] = useState<Clinic[]>([]);

  // Emergency Coordinates (Default centered around Agartala, Tripura where hospitals are seeded)
  const [incidentLocation, setIncidentLocation] = useState<{ lat: number; lng: number } | null>({
    lat: 23.8340,
    lng: 91.2840,
  });
  const [locationStatus, setLocationStatus] = useState<string>('GPS Coordinates Acquired');
  const [manualAddress, setManualAddress] = useState('Central Agartala, West Tripura');
  const [radiusKm, setRadiusKm] = useState<number>(2); // 1-2 km default requirement
  const [sosActive, setSosActive] = useState(false);
  const [sosDispatchedCode, setSosDispatchedCode] = useState<string | null>(null);

  useEffect(() => {
    setHospitals(storage.getHospitals());
    setClinics(storage.getClinics());

    // Automatically request browser GPS coordinates on mount
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIncidentLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
          setLocationStatus(`Live Device GPS: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        },
        () => {
          setLocationStatus('Using calibrated local area coordinates (GPS permission not granted)');
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    }
  }, []);

  // Filter facilities strictly within the configured 1-2 km radius
  const nearbyHospitals = hospitals
    .map((h) => ({
      ...h,
      distanceKm: incidentLocation
        ? calculateDistanceKm(incidentLocation.lat, incidentLocation.lng, h.latitude, h.longitude)
        : 999,
    }))
    .filter((h) => h.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  const nearbyClinics = clinics
    .map((c) => ({
      ...c,
      distanceKm: incidentLocation
        ? calculateDistanceKm(incidentLocation.lat, incidentLocation.lng, c.latitude, c.longitude)
        : 999,
    }))
    .filter((c) => c.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  const totalNearby = nearbyHospitals.length + nearbyClinics.length;

  const handleTriggerSos = () => {
    setSosActive(true);
    const code = `SOS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setSosDispatchedCode(code);

    if (incidentLocation) {
      storage.createEmergencyRequest({
        requester_name: 'Citizen Emergency SOS',
        requester_phone: '112 Dialed',
        latitude: incidentLocation.lat,
        longitude: incidentLocation.lng,
        location_address: manualAddress,
        emergency_type: 'Accident / Severe Trauma',
        nearest_facility_name: nearbyHospitals[0]?.name || nearbyClinics[0]?.name,
        distance_meters: Math.round((nearbyHospitals[0]?.distanceKm || 1) * 1000),
      });
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Top Emergency SOS Warning Strip */}
        <div className="p-4 sm:p-5 rounded-3xl bg-red-600 text-white shadow-elevated flex flex-col md:flex-row items-start md:items-center justify-between gap-4 animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-7 h-7 text-yellow-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-300 animate-ping" />
                <h1 className="text-xl sm:text-2xl font-black tracking-tight leading-none">
                  National Emergency Medical Portal
                </h1>
                <span className="text-[10px] font-bold bg-yellow-400 text-red-950 px-2 py-0.5 rounded-full uppercase">
                  No Login Required
                </span>
              </div>
              <p className="text-xs text-red-100 mt-1 max-w-2xl leading-relaxed">
                If someone is severely injured, unresponsive, or bleeding heavily, <strong>immediately dial 112 or 108</strong> below. Use the map to locate verified trauma centres within 1–2 km.
              </p>
            </div>
          </div>

          {/* Direct Emergency Call Buttons */}
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <a
              href="tel:112"
              className="flex-1 md:flex-initial px-4 py-3 bg-white hover:bg-red-50 text-red-700 font-extrabold text-sm rounded-2xl shadow flex items-center justify-center gap-2 transition-all hover:scale-105"
            >
              <Phone className="w-4 h-4 text-red-600" />
              Call 112 (National)
            </a>
            <a
              href="tel:108"
              className="flex-1 md:flex-initial px-4 py-3 bg-yellow-400 hover:bg-yellow-300 text-red-950 font-extrabold text-sm rounded-2xl shadow flex items-center justify-center gap-2 transition-all hover:scale-105"
            >
              <Phone className="w-4 h-4 text-red-950" />
              Call 108 (Ambulance)
            </a>
            <a
              href="tel:102"
              className="px-3.5 py-3 bg-red-700/80 hover:bg-red-700 text-white font-bold text-xs rounded-2xl transition-all"
            >
              102 (Maternity)
            </a>
          </div>
        </div>

        {/* SOS Action Banner & Location Accuracy */}
        <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                type="button"
                onClick={handleTriggerSos}
                className={`w-20 h-20 rounded-full flex flex-col items-center justify-center font-black text-white shadow-xl transition-all ${
                  sosActive
                    ? 'bg-emerald-600 scale-105'
                    : 'bg-red-600 hover:bg-red-700 hover:scale-105 animate-pulse'
                }`}
              >
                <AlertTriangle className="w-6 h-6 text-yellow-300" />
                <span className="text-[11px] uppercase tracking-wider mt-0.5">
                  {sosActive ? 'LOGGED' : 'SOS'}
                </span>
              </button>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-black text-slate-900">
                  {sosActive ? 'Emergency Beacon Broadcasted' : 'One-Touch Accident Beacon'}
                </span>
                {sosDispatchedCode && (
                  <span className="text-[10px] font-mono font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                    Ref: {sosDispatchedCode}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {locationStatus}
              </p>
              <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">
                ✓ Searching verified medical facilities within configurable 1–2 km radius
              </span>
            </div>
          </div>

          {/* Configurable Radius Selector */}
          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl text-xs font-bold w-full md:w-auto justify-center">
            <span className="text-slate-500 px-2">Radius:</span>
            <button
              onClick={() => setRadiusKm(1)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                radiusKm === 1
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              1 km (Immediate)
            </button>
            <button
              onClick={() => setRadiusKm(2)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                radiusKm === 2
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              2 km (Standard)
            </button>
            <button
              onClick={() => setRadiusKm(5)}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                radiusKm === 5
                  ? 'bg-red-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              5 km (Expanded)
            </button>
          </div>
        </div>

        {/* Real-time Interactive Emergency Map & Nearest Facilities */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Interactive Leaflet Map */}
          <div className="lg:col-span-7 space-y-3">
            <div className="bg-white rounded-3xl p-4 shadow-soft border border-slate-200">
              <div className="flex items-center justify-between mb-3 px-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping" />
                  <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                    Live Incident GPS Radar (Within {radiusKm} km)
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-slate-500">
                  OpenStreetMap Leaflet Engine
                </span>
              </div>

              <div className="h-[520px] w-full rounded-2xl overflow-hidden border border-slate-200">
                <FacilityMap
                  userLocation={incidentLocation}
                  hospitals={nearbyHospitals}
                  clinics={nearbyClinics}
                  radiusKm={radiusKm}
                  isEmergencyMode={true}
                />
              </div>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-[11px] text-amber-900 leading-relaxed">
              <strong>Mandatory Safety Disclaimer:</strong> This portal displays verified nearby medical facilities and phone numbers based on real geographical coordinates. It does not automatically dispatch private ambulances or reserve hospital beds without direct telephonic confirmation with 112/108.
            </div>
          </div>

          {/* Right Column: Nearest Facilities Within Radius */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-slate-900 tracking-tight">
                Trauma Centres Within {radiusKm} km ({totalNearby})
              </h2>
              <span className="text-xs font-bold text-slate-400">Sorted by Proximity</span>
            </div>

            {/* Hospital Cards */}
            {nearbyHospitals.map((h) => (
              <div
                key={h.id}
                className="bg-white rounded-2xl p-5 shadow-soft border-2 border-blue-500/30 hover:border-blue-600 transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                    🏥 Major Hospital
                  </span>
                  <span className="text-xs font-black text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                    📍 {formatDistance(h.distanceKm)} Away
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-slate-900 leading-tight">{h.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{h.address}</p>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl text-xs flex justify-between font-medium">
                  <span>Free Beds: <strong>{h.available_beds}</strong></span>
                  <span>ICU Available: <strong className="text-blue-700">{h.icu_beds_available}</strong></span>
                  <span>Oxygen: <strong className="text-emerald-700">{h.oxygen_beds_available}</strong></span>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <a
                    href={`tel:${h.emergency_phone}`}
                    className="flex-1 py-2 px-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl text-center shadow transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call: {h.emergency_phone}
                  </a>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${h.latitude},${h.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center gap-1 transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Navigate
                  </a>
                </div>
              </div>
            ))}

            {/* Clinic Cards */}
            {nearbyClinics.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl p-5 shadow-soft border border-slate-200 hover:border-tealMed-500 transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 bg-tealMed-50 px-2 py-0.5 rounded-full">
                    🩺 Primary Care / PHC
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    📍 {formatDistance(c.distanceKm)} Away
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-slate-900 leading-tight">{c.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{c.address}</p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <a
                    href={`tel:${c.phone}`}
                    className="flex-1 py-2 px-3 bg-tealMed-700 hover:bg-tealMed-800 text-white font-bold text-xs rounded-xl text-center shadow transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call: {c.phone}
                  </a>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${c.latitude},${c.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center gap-1 transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Navigate
                  </a>
                </div>
              </div>
            ))}

            {totalNearby === 0 && (
              <div className="p-8 text-center bg-white rounded-3xl border border-dashed border-red-200 space-y-3">
                <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
                <h4 className="font-bold text-slate-800 text-sm">
                  No verified facilities within {radiusKm} km
                </h4>
                <p className="text-xs text-slate-500">
                  Expand the search radius to 5 km or contact National Emergency 112 directly.
                </p>
                <div className="flex gap-2 justify-center pt-2">
                  <button
                    onClick={() => setRadiusKm(5)}
                    className="px-4 py-2 bg-red-600 text-white font-bold text-xs rounded-xl"
                  >
                    Expand Radius to 5 km
                  </button>
                  <a
                    href="tel:112"
                    className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl"
                  >
                    Dial 112 Now
                  </a>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
