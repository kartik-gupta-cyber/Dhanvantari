'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Hospital, Clinic } from '@/types';
import { calculateDistanceKm, formatDistance } from '@/lib/distance';
import {
  Layers,
  Compass,
  Maximize2,
  Minimize2,
  Navigation,
  MapPin,
  Building2,
  AlertTriangle,
  CheckCircle2,
  Phone,
  Bed,
  ExternalLink,
  X,
  Stethoscope,
  Activity,
  Car,
  Filter,
} from 'lucide-react';

interface FacilityMapProps {
  userLocation: { lat: number; lng: number } | null;
  hospitals: Hospital[];
  clinics: Clinic[];
  selectedFacilityId?: string | null;
  onSelectFacility?: (facility: Hospital | Clinic) => void;
  radiusKm?: number;
  isEmergencyMode?: boolean;
}

type TileLayerType = 'google' | 'topo' | 'canvas' | 'satellite' | 'osm';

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
  const tileLayerRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const circleRef = useRef<any>(null);
  const innerCircleRef = useRef<any>(null);
  const routePolylineRef = useRef<any>(null);
  const routeMarkerRef = useRef<any>(null);

  const [activeTile, setActiveTile] = useState<TileLayerType>('google');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [spotlightFacility, setSpotlightFacility] = useState<Hospital | Clinic | null>(null);
  const [mapQuickFilter, setMapQuickFilter] = useState<'all' | 'beds' | 'emergency' | 'clinics'>('all');

  // Sync spotlight with selectedFacilityId prop
  useEffect(() => {
    if (selectedFacilityId) {
      const match =
        hospitals.find((h) => h.id === selectedFacilityId) ||
        clinics.find((c) => c.id === selectedFacilityId);
      if (match) {
        setSpotlightFacility(match);
      }
    }
  }, [selectedFacilityId, hospitals, clinics]);

  // Switch Tile Layer Helper - 100% Free, Zero API Keys, Reliable Basemaps
  const setTileLayer = (L: any, map: any, type: TileLayerType) => {
    if (tileLayerRef.current) {
      tileLayerRef.current.remove();
    }

    let url = '';
    let attribution = '';
    let maxZoom = 20;
    let subdomains: string | string[] = '0123';

    if (type === 'google') {
      // Google Maps Vector Road Tiles - Crisp road layout with zero watermarks & zero API keys
      url = 'https://mt{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}';
      attribution = '&copy; Google Maps';
      maxZoom = 20;
      subdomains = ['0', '1', '2', '3'];
    } else if (type === 'topo') {
      // Esri World Topographic - High detail clinical relief & roads
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';
      attribution = 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, TomTom';
      maxZoom = 19;
    } else if (type === 'canvas') {
      // Esri Light Gray Canvas - Apple/Minimalist clinical contrast
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
      attribution = 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ';
      maxZoom = 19;
    } else if (type === 'satellite') {
      // Esri World Imagery - High-resolution satellite tiles
      url = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
      attribution = 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics';
      maxZoom = 19;
    } else {
      // Standard OpenStreetMap
      url = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
      attribution = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors';
      maxZoom = 19;
    }

    const options: any = {
      maxZoom,
      attribution,
    };
    if (url.includes('{s}')) {
      options.subdomains = subdomains;
    }

    const newLayer = L.tileLayer(url, options).addTo(map);
    tileLayerRef.current = newLayer;
  };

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
        : [23.836, 91.289]; // Agartala / Tripura coordinates

      if (!mapContainerRef.current) return;

      // Ensure Leaflet CSS is injected in document head
      if (typeof document !== 'undefined' && !document.getElementById('leaflet-cdn-css')) {
        const link = document.createElement('link');
        link.id = 'leaflet-cdn-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: initialCenter,
          zoom: 14,
          zoomControl: false,
        });

        // Add custom positioned zoom controls
        L.control.zoom({ position: 'bottomright' }).addTo(map);

        setTileLayer(L, map, activeTile);
        mapInstanceRef.current = map;
        setMapLoaded(true);
      }

      const map = mapInstanceRef.current;

      // Invalidate size on load
      setTimeout(() => mapInstanceRef.current?.invalidateSize(), 100);
      setTimeout(() => mapInstanceRef.current?.invalidateSize(), 400);
      setTimeout(() => mapInstanceRef.current?.invalidateSize(), 1000);

      // Clear previous markers, circles & routes
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (circleRef.current) {
        circleRef.current.remove();
        circleRef.current = null;
      }
      if (innerCircleRef.current) {
        innerCircleRef.current.remove();
        innerCircleRef.current = null;
      }
      if (routePolylineRef.current) {
        routePolylineRef.current.remove();
        routePolylineRef.current = null;
      }
      if (routeMarkerRef.current) {
        routeMarkerRef.current.remove();
        routeMarkerRef.current = null;
      }

      // Add user/emergency location marker
      if (userLocation) {
        if (isEmergencyMode) {
          // Pulsing glowing red emergency marker
          const emergencyIcon = L.divIcon({
            className: 'custom-emergency-icon',
            html: `
              <div style="position:relative; width:52px; height:52px; display:flex; align-items:center; justify-content:center;">
                <div style="position:absolute; width:52px; height:52px; border-radius:50%; background:rgba(239, 68, 68, 0.4); animation:ping 1.4s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
                <div style="position:absolute; width:38px; height:38px; border-radius:50%; background:rgba(239, 68, 68, 0.25); animation:pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;"></div>
                <div style="position:absolute; width:28px; height:28px; border-radius:50%; background:#dc2626; border:3px solid #ffffff; box-shadow:0 0 16px rgba(220,38,38,0.9); display:flex; align-items:center; justify-content:center; color:#fff; font-size:13px; font-weight:bold;">🚨</div>
              </div>
            `,
            iconSize: [52, 52],
            iconAnchor: [26, 26],
          });

          const userMarker = L.marker([userLocation.lat, userLocation.lng], { icon: emergencyIcon })
            .addTo(map)
            .bindPopup(`
              <div style="font-family:sans-serif; padding:6px; min-width:210px;">
                <div style="display:flex; align-items:center; gap:6px; margin-bottom:4px;">
                  <span style="font-size:14px;">🚨</span>
                  <b style="color:#b91c1c; font-size:13px;">Incident Coordinates (Active SOS)</b>
                </div>
                <p style="margin:2px 0 0; font-size:11px; color:#4b5563;">
                  Showing verified emergency medical centers within ${radiusKm} km.
                </p>
              </div>
            `);
          markersRef.current.push(userMarker);
        } else {
          // High-tech 3-tier radar pulse with an emerald center beacon
          const userIcon = L.divIcon({
            className: 'custom-user-icon',
            html: `
              <div style="position:relative; width:44px; height:44px; display:flex; align-items:center; justify-content:center;">
                <div style="position:absolute; width:44px; height:44px; border-radius:50%; background:rgba(16, 185, 129, 0.25); animation:ping 2.2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
                <div style="position:absolute; width:30px; height:30px; border-radius:50%; background:rgba(15, 81, 50, 0.2); animation:pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;"></div>
                <div style="position:absolute; width:20px; height:20px; border-radius:50%; background:#0f5132; border:3px solid #ffffff; box-shadow:0 3px 12px rgba(15,81,50,0.5); display:flex; align-items:center; justify-content:center;">
                  <div style="width:6px; height:6px; border-radius:50%; background:#34d399;"></div>
                </div>
              </div>
            `,
            iconSize: [44, 44],
            iconAnchor: [22, 22],
          });

          const userMarker = L.marker([userLocation.lat, userLocation.lng], { icon: userIcon })
            .addTo(map)
            .bindPopup(`
              <div style="font-family:sans-serif; padding:4px;">
                <b style="color:#0f5132; font-size:12px;">📍 Your Current Location</b>
                <p style="margin:2px 0 0; font-size:11px; color:#64748b;">Dhanvantari triage GPS reference point</p>
              </div>
            `);
          markersRef.current.push(userMarker);
        }

        // Draw Search Radius Circles: Outer perimeter & Inner 1km emergency core
        if (radiusKm > 0) {
          const circleColor = isEmergencyMode ? '#ef4444' : '#0d9488';
          
          // Outer radius
          const circle = L.circle([userLocation.lat, userLocation.lng], {
            color: circleColor,
            fillColor: circleColor,
            fillOpacity: 0.05,
            radius: radiusKm * 1000,
            weight: 2,
            dashArray: '6, 8',
          }).addTo(map);
          circleRef.current = circle;

          // Inner immediate response perimeter (1 km)
          const innerCircle = L.circle([userLocation.lat, userLocation.lng], {
            color: circleColor,
            fillColor: circleColor,
            fillOpacity: 0.03,
            radius: Math.min(1000, radiusKm * 500),
            weight: 1,
            dashArray: '3, 6',
          }).addTo(map);
          innerCircleRef.current = innerCircle;
        }
      }

      // Filter facilities based on quick filter
      const visibleHospitals = hospitals.filter((h) => {
        if (mapQuickFilter === 'clinics') return false;
        if (mapQuickFilter === 'beds' && h.available_beds <= 0) return false;
        if (mapQuickFilter === 'emergency' && !h.available_services.some((s) => s.toLowerCase().includes('emergency'))) return false;
        return true;
      });

      const visibleClinics = clinics.filter((c) => {
        if (mapQuickFilter === 'beds') return false;
        if (mapQuickFilter === 'emergency') return false;
        return true;
      });

      // Add High-Fidelity Hospital Markers
      visibleHospitals.forEach((h) => {
        const isSelected = (selectedFacilityId === h.id) || (spotlightFacility?.id === h.id);
        const distKm = userLocation ? calculateDistanceKm(userLocation.lat, userLocation.lng, h.latitude, h.longitude) : null;
        const distText = distKm !== null ? formatDistance(distKm) : '';

        // Bed color coding: > 50 = emerald, 10-50 = amber, < 10 = red
        const bedBgColor = h.available_beds > 50 ? '#059669' : h.available_beds > 15 ? '#d97706' : '#dc2626';

        // Google Maps Style Red Teardrop Pin with White 'H' and Bed Census Badge
        const hospitalIcon = L.divIcon({
          className: 'custom-hospital-icon',
          html: `
            <div style="position:relative; width:36px; height:48px; display:flex; flex-direction:column; align-items:center; cursor:pointer; filter:drop-shadow(0 3px 6px rgba(0,0,0,0.45));">
              ${isSelected ? '<div style="position:absolute; width:36px; height:36px; border-radius:50%; background:rgba(234,67,53,0.4); animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></div>' : ''}
              <svg width="34" height="42" viewBox="0 0 34 42" fill="none" style="transform:${isSelected ? 'scale(1.15)' : 'scale(1)'}; transition:transform 0.2s;">
                <path d="M17 0C7.61 0 0 7.61 0 17C0 29.75 17 42 17 42C17 42 34 29.75 34 17C34 7.61 26.39 0 17 0Z" fill="${isSelected ? '#b91c1c' : '#EA4335'}"/>
                <circle cx="17" cy="16" r="10.5" fill="#ffffff"/>
                <text x="17" y="21" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="13" fill="${isSelected ? '#b91c1c' : '#EA4335'}" text-anchor="middle">H</text>
              </svg>
              <div style="
                background: ${bedBgColor};
                color: #ffffff;
                font-size: 8.5px;
                font-weight: 900;
                padding: 1.5px 6px;
                border-radius: 9999px;
                margin-top: -6px;
                box-shadow: 0 1.5px 3px rgba(0,0,0,0.4);
                white-space: nowrap;
                letter-spacing: -0.2px;
                border: 1.5px solid #ffffff;
                z-index: 10;
              ">
                ${h.available_beds} Beds
              </div>
            </div>
          `,
          iconSize: [36, 48],
          iconAnchor: [18, 42],
          popupAnchor: [0, -42],
        });

        const marker = L.marker([h.latitude, h.longitude], { icon: hospitalIcon })
          .addTo(map);

        marker.on('click', () => {
          setSpotlightFacility(h);
          if (onSelectFacility) onSelectFacility(h);
        });

        markersRef.current.push(marker);
      });

      // Add High-Fidelity Clinic Markers - Google Maps Green Teardrop Pin
      visibleClinics.forEach((c) => {
        const isSelected = (selectedFacilityId === c.id) || (spotlightFacility?.id === c.id);
        const distKm = userLocation ? calculateDistanceKm(userLocation.lat, userLocation.lng, c.latitude, c.longitude) : null;

        const clinicIcon = L.divIcon({
          className: 'custom-clinic-icon',
          html: `
            <div style="position:relative; width:36px; height:48px; display:flex; flex-direction:column; align-items:center; cursor:pointer; filter:drop-shadow(0 3px 6px rgba(0,0,0,0.35));">
              ${isSelected ? '<div style="position:absolute; width:36px; height:36px; border-radius:50%; background:rgba(16,185,129,0.4); animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></div>' : ''}
              <svg width="34" height="42" viewBox="0 0 34 42" fill="none" style="transform:${isSelected ? 'scale(1.15)' : 'scale(1)'}; transition:transform 0.2s;">
                <path d="M17 0C7.61 0 0 7.61 0 17C0 29.75 17 42 17 42C17 42 34 29.75 34 17C34 7.61 26.39 0 17 0Z" fill="${isSelected ? '#047857' : '#10B981'}"/>
                <circle cx="17" cy="16" r="10.5" fill="#ffffff"/>
                <text x="17" y="21" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="11" fill="${isSelected ? '#047857' : '#10B981'}" text-anchor="middle">🩺</text>
              </svg>
              <div style="
                background: #0f172a;
                color: #ffffff;
                font-size: 8.5px;
                font-weight: 800;
                padding: 1.5px 6px;
                border-radius: 9999px;
                margin-top: -6px;
                box-shadow: 0 1.5px 3px rgba(0,0,0,0.35);
                white-space: nowrap;
                border: 1.5px solid #ffffff;
                z-index: 10;
              ">
                Clinic
              </div>
            </div>
          `,
          iconSize: [36, 48],
          iconAnchor: [18, 42],
          popupAnchor: [0, -42],
        });

        const marker = L.marker([c.latitude, c.longitude], { icon: clinicIcon })
          .addTo(map);

        marker.on('click', () => {
          setSpotlightFacility(c);
          if (onSelectFacility) onSelectFacility(c);
        });

        markersRef.current.push(marker);
      });

      // Draw Dynamic Route Polyline if a facility is selected
      const targetFacility = spotlightFacility || 
        (selectedFacilityId ? (hospitals.find(h => h.id === selectedFacilityId) || clinics.find(c => c.id === selectedFacilityId)) : null);

      if (userLocation && targetFacility) {
        const polylineCoords: [number, number][] = [
          [userLocation.lat, userLocation.lng],
          [targetFacility.latitude, targetFacility.longitude],
        ];

        const route = L.polyline(polylineCoords, {
          color: '#059669',
          weight: 4,
          opacity: 0.85,
          dashArray: '8, 8',
        }).addTo(map);
        routePolylineRef.current = route;

        // Add Midpoint Distance Pill
        const midLat = (userLocation.lat + targetFacility.latitude) / 2;
        const midLng = (userLocation.lng + targetFacility.longitude) / 2;
        const distKm = calculateDistanceKm(userLocation.lat, userLocation.lng, targetFacility.latitude, targetFacility.longitude);
        const estMinutes = Math.round(distKm * 2.5 + 2);

        const routePillIcon = L.divIcon({
          className: 'route-pill-icon',
          html: `
            <div style="background:#0f172a; color:#ffffff; font-size:10px; font-weight:800; padding:2px 8px; border-radius:9999px; box-shadow:0 2px 6px rgba(0,0,0,0.4); white-space:nowrap; border:1px solid #10b981; transform:translate(-50%, -50%); display:flex; align-items:center; gap:4px;">
              <span>🚗</span>
              <span>${formatDistance(distKm)}</span>
              <span style="color:#a7f3d0;">(~${estMinutes}m)</span>
            </div>
          `,
          iconSize: [80, 24],
          iconAnchor: [40, 12],
        });

        const routeMarker = L.marker([midLat, midLng], { icon: routePillIcon }).addTo(map);
        routeMarkerRef.current = routeMarker;
      }
    });
  }, [userLocation, hospitals, clinics, selectedFacilityId, spotlightFacility, radiusKm, isEmergencyMode, mapQuickFilter]);

  // Handle Tile Change
  const handleTileChange = (type: TileLayerType) => {
    setActiveTile(type);
    if (typeof window !== 'undefined' && mapInstanceRef.current) {
      import('leaflet').then((L) => {
        setTileLayer(L, mapInstanceRef.current, type);
      });
    }
  };

  // Recenter GPS with smooth camera flight
  const handleRecenter = () => {
    if (mapInstanceRef.current && userLocation) {
      mapInstanceRef.current.flyTo([userLocation.lat, userLocation.lng], 15, {
        animate: true,
        duration: 1.2,
      });
    }
  };

  // Fit Bounds of all facilities
  const handleFitAll = () => {
    if (!mapInstanceRef.current) return;
    import('leaflet').then((L) => {
      const allCoords: [number, number][] = [];
      if (userLocation) allCoords.push([userLocation.lat, userLocation.lng]);
      hospitals.forEach((h) => allCoords.push([h.latitude, h.longitude]));
      clinics.forEach((c) => allCoords.push([c.latitude, c.longitude]));
      if (allCoords.length > 0) {
        const bounds = L.latLngBounds(allCoords);
        mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] });
      }
    });
  };

  const isHospital = (facility: Hospital | Clinic): facility is Hospital => {
    return 'total_beds' in facility;
  };

  return (
    <div
      className={`relative rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-soft transition-all duration-300 flex flex-col ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none h-screen' : 'w-full'
      }`}
    >
      {/* 1. Header Bar — Google Maps Healthcare Network */}
      <div className="p-3.5 border-b border-slate-200 bg-white flex flex-col gap-2 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h3 className="text-xs sm:text-sm font-black text-slate-900 tracking-tight flex items-center gap-1.5">
              <span>Google Maps Healthcare Network</span>
            </h3>
          </div>

          <a
            href={`https://www.google.com/maps/@${userLocation?.lat || 23.8315},${userLocation?.lng || 91.2868},14z`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#1a73e8] hover:bg-blue-700 text-white text-[11px] font-black px-3 py-1 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors"
            title="Open in Native Google Maps"
          >
            <span>Google Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Sub-bar: View Toggles & Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
            <button
              type="button"
              onClick={() => handleTileChange('google')}
              className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all ${
                activeTile === 'google'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Live Map
            </button>
            <button
              type="button"
              onClick={() => handleTileChange('topo')}
              className={`px-3 py-1 rounded-md text-[11px] font-bold transition-all ${
                activeTile === 'topo'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Patient View
            </button>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-bold">
            <button
              type="button"
              onClick={() => setMapQuickFilter('clinics')}
              className={`px-2.5 py-1 rounded-md border transition-colors ${
                mapQuickFilter === 'clinics'
                  ? 'bg-teal-50 text-teal-800 border-teal-300'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              PHC
            </button>
            <button
              type="button"
              onClick={() => setMapQuickFilter('all')}
              className={`px-2.5 py-1 rounded-md border transition-colors ${
                mapQuickFilter === 'all'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Govt/Pvt
            </button>
            <button
              type="button"
              onClick={handleRecenter}
              className="px-2.5 py-1 rounded-md border bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 transition-colors"
            >
              Target
            </button>

            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Map'}
              className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors ml-1"
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* 2. Map Canvas Viewport */}
      <div className="relative w-full h-[520px] sm:h-[600px] lg:h-[680px]">
        <div
          ref={mapContainerRef}
          className="w-full h-full absolute inset-0"
        />

        {/* Google Branding Badge */}
        <div className="absolute bottom-2 left-2 z-[400] pointer-events-none select-none bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded shadow-xs border border-slate-200/50">
          <span className="text-xs font-bold font-sans tracking-tight">
            <span className="text-[#4285F4]">G</span>
            <span className="text-[#EA4335]">o</span>
            <span className="text-[#FBBC05]">o</span>
            <span className="text-[#4285F4]">g</span>
            <span className="text-[#34A853]">l</span>
            <span className="text-[#EA4335]">e</span>
          </span>
        </div>

        {/* Floating Glassmorphic Facility Spotlight Card */}
        {spotlightFacility && (
          <div className="absolute bottom-4 left-3 right-3 sm:left-auto sm:right-4 sm:max-w-md z-[400] bg-white/98 backdrop-blur-md p-4 rounded-3xl shadow-2xl border-2 border-emerald-500 pointer-events-auto animate-in fade-in slide-in-from-bottom-3 duration-200">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">
                  {isHospital(spotlightFacility) ? '🏥' : '🩺'}
                </span>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-tealMed-700 bg-tealMed-50 border border-tealMed-200 px-2 py-0.5 rounded-full">
                    {isHospital(spotlightFacility) ? spotlightFacility.facility_type : spotlightFacility.clinic_type}
                  </span>
                  <h4 className="text-sm font-black text-slate-900 leading-tight mt-0.5">
                    {spotlightFacility.name}
                  </h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSpotlightFacility(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                title="Close Spotlight"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 line-clamp-1 mb-2">
              📍 {spotlightFacility.address}, {spotlightFacility.city}
            </p>

            {/* Metrics Pill Grid */}
            {isHospital(spotlightFacility) ? (
              <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs mb-3">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Free Beds</span>
                  <span className="text-sm font-black text-emerald-700">
                    {spotlightFacility.available_beds} <span className="text-[10px] text-slate-400 font-normal">/ {spotlightFacility.total_beds}</span>
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">ICU Beds</span>
                  <span className="text-sm font-black text-slate-900">{spotlightFacility.icu_beds_available}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 block uppercase">Oxygen Beds</span>
                  <span className="text-sm font-black text-slate-900">{spotlightFacility.oxygen_beds_available}</span>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 p-2.5 rounded-2xl bg-tealMed-50/60 border border-tealMed-200 text-xs mb-3">
                <div>
                  <span className="text-[10px] font-bold text-tealMed-700 block uppercase">Consultation Fee</span>
                  <span className="text-sm font-black text-slate-900">₹{spotlightFacility.consultation_fee}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-tealMed-700 block uppercase">Status</span>
                  <span className="text-xs font-bold text-emerald-800 flex items-center gap-1 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    Verified Clinic
                  </span>
                </div>
              </div>
            )}

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-2">
              <a
                href={`tel:${spotlightFacility.phone}`}
                className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-dhanvantari-800" />
                <span>Call ({spotlightFacility.phone})</span>
              </a>

              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${spotlightFacility.latitude},${spotlightFacility.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2 px-3 rounded-xl bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-sm transition-colors"
              >
                <span>Directions ↗</span>
              </a>
            </div>
          </div>
        )}
      </div>

      {/* 3. Bottom Status Bar */}
      <div className="p-3 border-t border-slate-200 bg-slate-50 text-[11px] flex flex-col sm:flex-row items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-600">
          <span className="w-2 h-2 rounded-full bg-blue-600" />
          <span>GPS Base: Agartala District Hub [23.8315° N, 91.2868° E] &bull; Google Maps Active</span>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-bold text-slate-600">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EA4335]" />
            Hospitals
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
            CHC/PHC
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0D9488]" />
            Small Clinic
          </span>
        </div>
      </div>
    </div>
  );
}
