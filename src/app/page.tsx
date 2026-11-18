import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  HeartPulse,
  Stethoscope,
  Building2,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  MapPin,
  Calendar,
  FileText,
  Activity,
  CheckCircle2,
  Video,
  Smartphone,
  Users,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="bg-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-dhanvantari-50/70 via-white to-white py-16 sm:py-24 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Heading & CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/80 border border-emerald-200 text-dhanvantari-900 text-xs sm:text-sm font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                Live Rural &amp; Regional Digital Health Network
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
                Dhanvantari <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-dhanvantari-800 via-tealMed-600 to-emerald-600">
                  Healthcare for Every Distance
                </span>
              </h1>

              <p className="text-lg text-slate-600 max-w-xl leading-relaxed">
                Connecting patients, certified doctors, rural Primary Health Centres (PHCs), and referral hospitals with real-time bed discovery, verified QR consultations, e-prescriptions, and rapid 1–2 km accident emergency coordination.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/patient"
                  className="px-6 py-3.5 rounded-xl bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-base shadow-md hover:shadow-lg transition-all flex items-center gap-2 group"
                >
                  <HeartPulse className="w-5 h-5 text-emerald-300 group-hover:scale-110 transition-transform" />
                  Enter Patient Portal
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  href="/emergency"
                  className="px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-base shadow-md hover:shadow-lg transition-all flex items-center gap-2 group animate-bounce"
                >
                  <AlertTriangle className="w-5 h-5 text-yellow-300" />
                  Emergency SOS (No Login)
                </Link>

                <Link
                  href="/login"
                  className="px-5 py-3.5 rounded-xl border border-slate-300 hover:border-emerald-600 text-slate-700 hover:text-emerald-800 font-semibold text-base transition-colors"
                >
                  Provider Sign In
                </Link>
              </div>

              {/* Quick Feature Badges */}
              <div className="pt-6 border-t border-slate-200/80 grid grid-cols-3 gap-4 text-xs font-semibold text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Real Facility Distance</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Live Bed Availability</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>PM-JAY Cashless Ready</span>
                </div>
              </div>
            </div>

            {/* Right Column: Dhanvantari Visual Logo Card */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-md p-6 bg-white rounded-3xl shadow-elevated border border-emerald-100 flex flex-col items-center text-center">
                <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-2xl overflow-hidden mb-6 shadow-sm border border-emerald-50">
                  <Image
                    src="/dhanvantari-logo.jpg"
                    alt="Dhanvantari Emblem"
                    fill
                    className="object-contain"
                    priority
                  />
                </div>
                <h3 className="text-xl font-black text-dhanvantari-900 tracking-tight">
                  Dhanvantari Health Network
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  FIND &bull; ACCESS &bull; CARE &bull; A HEALTHIER TOMORROW
                </p>

                {/* Instant Emergency SOS Pill */}
                <div className="mt-5 w-full p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-center justify-between text-left">
                  <div>
                    <div className="text-xs font-bold text-red-900 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                      Accident or Medical Crisis?
                    </div>
                    <div className="text-[11px] text-red-700">Find nearest trauma care within 1–2 km</div>
                  </div>
                  <Link
                    href="/emergency"
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-sm shrink-0"
                  >
                    Open SOS
                  </Link>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Five Dedicated User Portals Section */}
      <section className="py-16 sm:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-tealMed-700 mb-2">
              Role-Based Architecture
            </h2>
            <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Independent Portals for Every Healthcare Participant
            </h3>
            <p className="mt-3 text-base text-slate-600">
              DHANVANTRI provides dedicated, role-specific workspaces with server-side access controls, custom workflows, and verified real-time synchronization.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            
            {/* 1. Patient Portal */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-slate-200 hover:border-emerald-300 hover:shadow-elevated transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-bold text-slate-900">Patient Portal</h4>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    Route: /patient
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Search nearby hospitals by distance and free ICU beds, discover certified doctors, book appointments, access OPD tokens, store digital health records, and launch video tele-consultations.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-500 font-medium">
                  <li className="flex items-center gap-1.5">✓ Interactive Leaflet facility map</li>
                  <li className="flex items-center gap-1.5">✓ Unique QR appointment tokens</li>
                  <li className="flex items-center gap-1.5">✓ ABHA &amp; PM-JAY integration guide</li>
                </ul>
              </div>
              <Link
                href="/patient"
                className="mt-6 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-semibold text-sm transition-colors"
              >
                Launch Patient Portal
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 2. Doctor Portal */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-slate-200 hover:border-tealMed-300 hover:shadow-elevated transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-tealMed-50 text-tealMed-700 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-bold text-slate-900">Doctor Portal</h4>
                  <span className="text-[10px] font-bold text-tealMed-700 bg-tealMed-50 px-2 py-0.5 rounded-full">
                    Route: /doctor
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Manage patient consultation calendars, review shared medical records, enter virtual waiting rooms for WebRTC video consults, and author authorized digital prescriptions.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-500 font-medium">
                  <li className="flex items-center gap-1.5">✓ In-person &amp; online availability slots</li>
                  <li className="flex items-center gap-1.5">✓ Authorize digital prescriptions &amp; notes</li>
                  <li className="flex items-center gap-1.5">✓ Medical council registration badge</li>
                </ul>
              </div>
              <Link
                href="/doctor"
                className="mt-6 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-tealMed-700 hover:bg-tealMed-800 text-white font-semibold text-sm transition-colors"
              >
                Launch Doctor Portal
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 3. Clinic Portal */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-slate-200 hover:border-emerald-300 hover:shadow-elevated transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-bold text-slate-900">Clinic Portal</h4>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    Route: /clinic
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Frontline clinic management supporting dual integration: Method 1 Web QR scanning &amp; manual check-in, and Method 2 external Clinic EMR REST API synchronization.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-500 font-medium">
                  <li className="flex items-center gap-1.5">✓ Method 1: QR &amp; Token check-in desk</li>
                  <li className="flex items-center gap-1.5">✓ Method 2: Authorized API &amp; Webhooks</li>
                  <li className="flex items-center gap-1.5">✓ Live doctor queue management</li>
                </ul>
              </div>
              <Link
                href="/clinic"
                className="mt-6 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-semibold text-sm transition-colors"
              >
                Launch Clinic Portal
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 4. Hospital Portal */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-slate-200 hover:border-blue-300 hover:shadow-elevated transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <span className="text-2xl">🏥</span>
                </div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-bold text-slate-900">Hospital Portal</h4>
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                    Route: /hospital
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Manage hospital operations, departments, referral doctors, and publish verified live bed numbers (General, ICU, Oxygen, Ventilator) with mandatory data-freshness timestamps.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-500 font-medium">
                  <li className="flex items-center gap-1.5">✓ Verified Bed &amp; ICU tracker</li>
                  <li className="flex items-center gap-1.5">✓ Departments &amp; Emergency phone</li>
                  <li className="flex items-center gap-1.5">✓ Transparent data-freshness updates</li>
                </ul>
              </div>
              <Link
                href="/hospital"
                className="mt-6 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm transition-colors"
              >
                Launch Hospital Portal
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 5. Super Admin Portal */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft border border-slate-200 hover:border-purple-300 hover:shadow-elevated transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-bold text-slate-900">Super Admin Portal</h4>
                  <span className="text-[10px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
                    Route: /admin
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  State-level oversight console to review and approve doctor, clinic, and hospital verification applications, monitor API integration event logs, and audit cross-verifications.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-500 font-medium">
                  <li className="flex items-center gap-1.5">✓ Approve or reject provider licenses</li>
                  <li className="flex items-center gap-1.5">✓ Cross-verification audit trail</li>
                  <li className="flex items-center gap-1.5">✓ System health &amp; API logs</li>
                </ul>
              </div>
              <Link
                href="/admin"
                className="mt-6 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-purple-800 hover:bg-purple-900 text-white font-semibold text-sm transition-colors"
              >
                Launch Super Admin
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 6. Emergency Portal (Public) */}
            <div className="bg-gradient-to-br from-red-600 to-rose-700 rounded-2xl p-6 sm:p-8 shadow-elevated text-white flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-xl bg-white/20 text-white flex items-center justify-center mb-5">
                  <AlertTriangle className="w-6 h-6 text-yellow-300" />
                </div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-bold text-white">Emergency Portal</h4>
                  <span className="text-[10px] font-bold bg-yellow-400 text-red-950 px-2 py-0.5 rounded-full">
                    No Login Needed
                  </span>
                </div>
                <p className="text-sm text-red-100 mt-2 leading-relaxed">
                  Instant GPS accident &amp; trauma locator. Plots the incident coordinates and discovers verified hospitals and clinics within a 1–2 km radius with one-click dial to 112/108.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-red-100 font-medium">
                  <li className="flex items-center gap-1.5">✓ Real Leaflet accident radius (1–2 km)</li>
                  <li className="flex items-center gap-1.5">✓ One-click direct calling: 112, 108</li>
                  <li className="flex items-center gap-1.5">✓ Turn-by-turn driving directions</li>
                </ul>
              </div>
              <Link
                href="/emergency"
                className="mt-6 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-white text-red-700 hover:bg-red-50 font-bold text-sm shadow-md transition-colors"
              >
                Open Emergency SOS Map
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* Trust & Verification Workflow Section */}
      <section className="py-16 sm:py-24 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            <div className="space-y-6">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                Integrity &amp; Anti-Fraud Guarantees
              </span>
              <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Dual Cross-Verification Workflow for Transparent Consultations
              </h3>
              <p className="text-slate-600 leading-relaxed text-base">
                In DHANVANTRI, an appointment is not marked completed simply because a QR code was scanned. We maintain independent clinic verification and patient confirmation, ensuring authentic consultations.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm shrink-0">
                    1
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-sm">QR Code &amp; Token Check-In</h5>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Clinic scans the non-sensitive QR token or inputs the Appointment ID upon patient arrival.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm shrink-0">
                    2
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-sm">Doctor Consultation &amp; Prescription</h5>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Doctor conducts the checkup (in-person or WebRTC video) and issues an authentic digital prescription.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm shrink-0">
                    3
                  </div>
                  <div>
                    <h5 className="font-bold text-slate-900 text-sm">Patient Digital Confirmation</h5>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Patient independently acknowledges visit completion and rating, producing an immutable Cross-Verified status.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Scheme / PM-JAY Card */}
            <div className="bg-gradient-to-br from-dhanvantari-800 via-dhanvantari-900 to-tealMed-900 rounded-3xl p-8 text-white shadow-elevated relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-white p-0.5">
                    <Image
                      src="/dhanvantari-logo.jpg"
                      alt="Logo"
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div>
                    <div className="text-xs text-emerald-300 font-bold uppercase tracking-wider">National Health Protection</div>
                    <div className="text-lg font-black">Ayushman Bharat &bull; PM-JAY</div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-400/30">
                  Verified Facility
                </span>
              </div>

              <div className="space-y-4 text-sm text-slate-200">
                <div className="flex justify-between border-b border-emerald-700/50 pb-2">
                  <span className="text-slate-300">Annual Cashless Coverage:</span>
                  <span className="font-bold text-white">₹5,00,000 per Family</span>
                </div>
                <div className="flex justify-between border-b border-emerald-700/50 pb-2">
                  <span className="text-slate-300">Participating Hospitals:</span>
                  <span className="font-bold text-white">AGMC, IGM &amp; Empanelled Centers</span>
                </div>
                <div className="flex justify-between border-b border-emerald-700/50 pb-2">
                  <span className="text-slate-300">Paperless E-Claims:</span>
                  <span className="font-bold text-white">Direct Beneficiary Linking</span>
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-emerald-700/40 flex items-center justify-between">
                <span className="text-xs text-emerald-200">Official Beneficiary Verification</span>
                <Link
                  href="/patient?tab=insurance"
                  className="px-4 py-2 bg-white text-dhanvantari-900 font-bold text-xs rounded-xl shadow hover:bg-emerald-50 transition-colors"
                >
                  View Scheme Guidelines
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
