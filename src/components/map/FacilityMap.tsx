'use client';

import React, { useEffect, useRef } from 'react';
import { Hospital, Clinic } from '@/types';
import { calculateDistanceKm, formatDistance } from '@/lib/distance';

interface FacilityMapProps {
  userLocation: { lat: number; lng: number } | null;
  hospitals: Hospital[];
  clinics: Clinic[];
  selectedFacilityId?: string | null;
  onSelectFacility?: (facility: Hospital | Clinic) => void;
  radiusKm?: number;
  isEmergencyMode?: boolean;
}

export default function FacilityMap({
  userLocation,
  hospitals,
  clinics,
  selectedFacilityId,
  onSelectFacility,
  radiusKm = 2,
  isEmergencyMode = false,
}: FacilityMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const circleRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;

    // Dynamically load Leaflet
    import('leaflet').then((L) => {
      // Fix default Leaflet icon paths
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      const initialCenter: [number, number] = userLocation
        ? [userLocation.lat, userLocation.lng]
        : [23.836, 91.289]; // Default Tripura / Agartala

      if (!mapContainerRef.current) return;

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: initialCenter,
          zoom: 14,
          zoomControl: true,
        });

        // Add OpenStreetMap tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | Dhanvantari',
        }).addTo(map);

        mapInstanceRef.current = map;
      }

      const map = mapInstanceRef.current;

      // Clear previous markers & circles
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (circleRef.current) {
        circleRef.current.remove();
        circleRef.current = null;
      }

      // Add user/emergency location marker
      if (userLocation) {
        map.setView([userLocation.lat, userLocation.lng], 14);

        if (isEmergencyMode) {
          // Pulsing red emergency marker
          const emergencyIcon = L.divIcon({
            className: 'custom-emergency-icon',
            html: `
              <div style="position:relative; width:36px; height:36px; display:flex; align-items:center; justify-content:center;">
                <div style="position:absolute; width:36px; height:36px; border-radius:50%; background:rgba(239, 68, 68, 0.4); animation:ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
                <div style="position:absolute; width:22px; height:22px; border-radius:50%; background:#dc2626; border:3px solid #ffffff; box-shadow:0 0 10px rgba(220,38,38,0.8); display:flex; align-items:center; justify-content:center; color:#fff; font-size:12px; font-weight:bold;">🚨</div>
              </div>
            `,
            iconSize: [36, 36],
            iconAnchor: [18, 18],
          });

          const userMarker = L.marker([userLocation.lat, userLocation.lng], { icon: emergencyIcon })
            .addTo(map)
            .bindPopup(`
              <div style="font-family:sans-serif; padding:4px;">
                <b style="color:#b91c1c; font-size:14px;">🚨 Incident Location (SOS)</b>
                <p style="margin:4px 0 0; font-size:12px; color:#4b5563;">Active emergency coordinates. Nearby facilities listed within search radius.</p>
              </div>
            `)
            .openPopup();
          markersRef.current.push(userMarker);
        } else {
          // Standard blue user location marker
          const userIcon = L.divIcon({
            className: 'custom-user-icon',
            html: `
              <div style="position:relative; width:28px; height:28px; display:flex; align-items:center; justify-content:center;">
                <div style="position:absolute; width:28px; height:28px; border-radius:50%; background:rgba(16, 185, 129, 0.3);"></div>
                <div style="position:absolute; width:16px; height:16px; border-radius:50%; background:#059669; border:2px solid #ffffff; box-shadow:0 2px 5px rgba(0,0,0,0.3);"></div>
              </div>
            `,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          });

          const userMarker = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
            .addTo(map)
            .bindPopup('<b>You are here</b><br>Current location');
          markersRef.current.push(userMarker);
        }

        // Draw Search Radius Circle
        if (radiusKm > 0) {
          const circleColor = isEmergencyMode ? '#ef4444' : '#059669';
          const circle = L.circle([userLocation.lat, userLocation.lng], {
            color: circleColor,
            fillColor: circleColor,
            fillOpacity: 0.08,
            radius: radiusKm * 1000,
            weight: 2,
            dashArray: '5, 8',
          }).addTo(map);
          circleRef.current = circle;
        }
      }

      // Add Hospital Markers (Blue Icon with Hospital Cross)
      hospitals.forEach((h) => {
        const dist = userLocation
          ? calculateDistanceKm(userLocation.lat, userLocation.lng, h.latitude, h.longitude)
          : null;

        const hospIcon = L.divIcon({
          className: 'custom-hosp-icon',
          html: `
            <div style="background:#1e40af; color:#fff; width:32px; height:32px; border-radius:8px; border:2px solid #ffffff; box-shadow:0 2px 6px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; font-size:16px; font-weight:bold;">
              🏥
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const marker = L.marker([h.latitude, h.longitude], { icon: hospIcon }).addTo(map);
        
        const popupContent = `
          <div style="font-family:sans-serif; min-width:210px; padding:2px;">
            <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
              <span style="background:#dbeafe; color:#1e40af; font-size:10px; font-weight:700; padding:2px 6px; border-radius:4px;">HOSPITAL</span>
              ${dist !== null ? `<span style="font-size:11px; font-weight:700; color:#059669;">📍 ${formatDistance(dist)}</span>` : ''}
            </div>
            <h4 style="margin:0 0 4px; font-size:13px; font-weight:700; color:#111827;">${h.name}</h4>
            <p style="margin:0 0 6px; font-size:11px; color:#4b5563;">${h.address}</p>
            <div style="background:#f3f4f6; padding:6px; border-radius:6px; font-size:11px; margin-bottom:6px;">
              <div>🛏️ <b>Free Beds:</b> ${h.available_beds} / ${h.total_beds} (ICU: ${h.icu_beds_available})</div>
              <div>📞 <b>Emergency:</b> <a href="tel:${h.emergency_phone}" style="color:#2563eb; font-weight:bold;">${h.emergency_phone}</a></div>
            </div>
            <div style="display:flex; gap:6px;">
              <a href="https://www.google.com/maps/dir/?api=1&destination=${h.latitude},${h.longitude}" target="_blank" rel="noopener noreferrer" style="flex:1; background:#0f5132; color:#fff; text-align:center; padding:5px 8px; border-radius:4px; font-size:11px; font-weight:600; text-decoration:none; display:inline-block;">
                Get Directions ↗
              </a>
            </div>
          </div>
        `;
        marker.bindPopup(popupContent);
        marker.on('click', () => onSelectFacility?.(h));
        markersRef.current.push(marker);
      });

      // Add Clinic Markers (Teal Icon with Stethoscope)
      clinics.forEach((c) => {
        const dist = userLocation
          ? calculateDistanceKm(userLocation.lat, userLocation.lng, c.latitude, c.longitude)
          : null;

        const clinicIcon = L.divIcon({
          className: 'custom-clinic-icon',
          html: `
            <div style="background:#0d9488; color:#fff; width:28px; height:28px; border-radius:8px; border:2px solid #ffffff; box-shadow:0 2px 6px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; font-size:14px;">
              🩺
            </div>
          `,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const marker = L.marker([c.latitude, c.longitude], { icon: clinicIcon }).addTo(map);

        const popupContent = `
          <div style="font-family:sans-serif; min-width:200px; padding:2px;">
            <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
              <span style="background:#ccfbf1; color:#0f766e; font-size:10px; font-weight:700; padding:2px 6px; border-radius:4px;">CLINIC</span>
              ${dist !== null ? `<span style="font-size:11px; font-weight:700; color:#059669;">📍 ${formatDistance(dist)}</span>` : ''}
            </div>
            <h4 style="margin:0 0 4px; font-size:13px; font-weight:700; color:#111827;">${c.name}</h4>
            <p style="margin:0 0 6px; font-size:11px; color:#4b5563;">${c.address}</p>
            <div style="background:#f3f4f6; padding:6px; border-radius:6px; font-size:11px; margin-bottom:6px;">
              <div>💵 <b>Consultation Fee:</b> ₹${c.consultation_fee}</div>
              <div>📞 <b>Phone:</b> <a href="tel:${c.phone}" style="color:#0f766e; font-weight:bold;">${c.phone}</a></div>
            </div>
            <div style="display:flex; gap:6px;">
              <a href="https://www.google.com/maps/dir/?api=1&destination=${c.latitude},${c.longitude}" target="_blank" rel="noopener noreferrer" style="flex:1; background:#0d9488; color:#fff; text-align:center; padding:5px 8px; border-radius:4px; font-size:11px; font-weight:600; text-decoration:none; display:inline-block;">
                Get Directions ↗
              </a>
            </div>
          </div>
        `;
        marker.bindPopup(popupContent);
        marker.on('click', () => onSelectFacility?.(c));
        markersRef.current.push(marker);
      });
    });

    return () => {
      // Cleanup is optional as Leaflet container is managed
    };
  }, [userLocation, hospitals, clinics, radiusKm, isEmergencyMode, onSelectFacility]);

  return (
    <div className="relative w-full h-full min-h-[380px] rounded-xl overflow-hidden shadow-inner border border-slate-200">
      {/* Map Element */}
      <div ref={mapContainerRef} className="w-full h-full min-h-[380px] z-0" />

      {/* Map Legend Floating Tag */}
      <div className="absolute top-3 right-3 z-[1000] bg-white/95 backdrop-blur-md px-3 py-2 rounded-lg shadow-md border border-slate-200 text-xs flex flex-col gap-1.5">
        <div className="font-semibold text-slate-800 border-b pb-1">Map Legend</div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded bg-blue-700 text-white flex items-center justify-center text-[10px]">🏥</span>
          <span className="text-slate-600 font-medium">Hospitals (Govt/Private)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 rounded bg-teal-600 text-white flex items-center justify-center text-[10px]">🩺</span>
          <span className="text-slate-600 font-medium">Clinics / PHCs</span>
        </div>
        {isEmergencyMode && (
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-red-600 text-white flex items-center justify-center text-[10px] animate-pulse">🚨</span>
            <span className="text-red-700 font-bold">Accident / SOS Pin</span>
          </div>
        )}
      </div>
    </div>
  );
}
