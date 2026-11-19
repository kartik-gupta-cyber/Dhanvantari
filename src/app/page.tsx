'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTheme, TEMPLATES, WebsiteTemplate } from '@/lib/theme-context';
import { useLanguage } from '@/lib/language-context';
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
  Search,
  Sparkles,
  Phone,
  Bed,
  Shield,
  Layers,
  Palette,
  Globe,
} from 'lucide-react';

export default function HomePage() {
  const { template, setTemplate, meta } = useTheme();
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');

  // Template-specific visual dynamics
  const getHeroGradient = () => {
    switch (template) {
      case 'abdm':
        return 'bg-gradient-to-b from-orange-100/70 via-stone-50 to-emerald-50/60 border-b-2 border-emerald-700';
      case 'minimal':
        return 'bg-gradient-to-b from-sky-100/60 via-white to-slate-100/60 border-b-2 border-sky-400';
      default:
        return 'bg-gradient-to-b from-emerald-50/70 via-white to-teal-50/40 border-b-2 border-emerald-500';
    }
  };

  const getHeroBadge = () => {
    switch (template) {
      case 'abdm':
        return (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100 border border-amber-400 text-stone-900 text-xs sm:text-sm font-black shadow-xs">
            <span>🇮🇳</span>
            <span>Ayushman Bharat ABDM Ready &bull; National Digital Health Mission</span>
          </div>
        );
      case 'minimal':
        return (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-100 border border-sky-300 text-sky-950 text-xs sm:text-sm font-black shadow-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-600 animate-pulse" />
            <span>⚡ Telehealth Clean Architecture &bull; 24/7 Digital OPD Network</span>
          </div>
        );
      default:
        return (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/90 border border-emerald-300 text-dhanvantari-950 text-xs sm:text-sm font-black shadow-xs">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse" />
            <span>{t('home_hero_badge', 'Live Rural & Regional Digital Health Network • ABDM Ready')}</span>
          </div>
        );
    }
  };

  const getPrimaryBtnClass = () => {
    switch (template) {
      case 'abdm':
        return 'bg-[#064e3b] hover:bg-[#022c22] border-2 border-amber-500 text-amber-50 shadow-md';
      case 'minimal':
        return 'bg-[#0284c7] hover:bg-[#0369a1] text-white shadow-md';
      default:
        return 'bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white shadow-md';
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${meta.bgClass}`}>
      
      {/* Template Switcher Showcase Banner */}
      <section className="bg-slate-900 text-white py-3 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
          <button
            type="button"
            onClick={() => {
              const keys: WebsiteTemplate[] = ['modern', 'abdm', 'minimal'];
              const idx = keys.indexOf(template);
              const next = keys[(idx + 1) % keys.length];
              setTemplate(next);
            }}
            className="flex items-center gap-2 hover:opacity-95 transition-opacity cursor-pointer text-left"
            title="Click to cycle website template"
          >
            <Palette className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="font-bold text-slate-200 underline decoration-dotted underline-offset-4">
              {t('home_template_banner_label', 'Active Website Presentation Template:')}
            </span>
            <span className="font-black text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-500/40 hover:bg-emerald-900 transition-colors">
              {meta.name} ▾
            </span>
            <span className="text-slate-400 hidden lg:inline">&bull; {meta.tagline}</span>
          </button>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-slate-400 text-[11px] font-semibold">{t('home_switch_template_label', 'Switch Template:')}</span>
            {(Object.keys(TEMPLATES) as WebsiteTemplate[]).map((tKey) => {
              const tItem = TEMPLATES[tKey];
              const isCurrent = template === tKey;
              return (
                <button
                  key={tKey}
                  type="button"
                  onClick={() => setTemplate(tKey)}
                  className={`px-3 py-1 rounded-xl font-bold transition-all text-xs flex items-center gap-1.5 cursor-pointer ${
                    isCurrent
                      ? 'bg-emerald-600 text-white shadow-xs border border-emerald-300 ring-2 ring-emerald-400/50'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                  }`}
                >
                  <span>{tItem.badge}</span>
                  {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-white"></span>}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className={`relative overflow-hidden py-14 sm:py-20 transition-all ${getHeroGradient()}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Column: Heading, Search & CTAs */}
            <div className="lg:col-span-7 space-y-6">
              
              {getHeroBadge()}

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-950 tracking-tight leading-[1.12]">
                {t('home_hero_title_1', 'Dhanvantari')} <br />
                <span
                  className={
                    template === 'abdm'
                      ? 'text-transparent bg-clip-text bg-gradient-to-r from-orange-600 via-emerald-700 to-emerald-900'
                      : template === 'minimal'
                      ? 'text-transparent bg-clip-text bg-gradient-to-r from-sky-600 via-teal-600 to-indigo-700'
                      : 'text-transparent bg-clip-text bg-gradient-to-r from-dhanvantari-800 via-tealMed-600 to-emerald-600'
                  }
                >
                  {t('home_hero_title_2', 'Healthcare for Every Distance')}
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-700 max-w-xl leading-relaxed font-medium">
                {t(
                  'home_hero_desc',
                  'Connecting patients, certified doctors, rural Primary Health Centres (PHCs), and referral hospitals with real-time bed discovery, verified QR consultations, e-prescriptions, and rapid 1–2 km accident emergency coordination.'
                )}
              </p>

              {/* Instant Facility & Service Search Box */}
              <div
                className={`p-2 sm:p-2.5 bg-white rounded-2xl shadow-elevated border-2 max-w-xl ${
                  template === 'abdm'
                    ? 'border-emerald-700 ring-1 ring-amber-500/50'
                    : template === 'minimal'
                    ? 'border-sky-400'
                    : 'border-emerald-500'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <div className="relative flex-1">
                    <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t('home_search_placeholder', 'Search hospitals, ICU beds, clinics, doctor specialities...')}
                      className="w-full pl-10 pr-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 bg-transparent focus:outline-none"
                    />
                  </div>
                  <Link
                    href={`/patient?tab=facilities&q=${encodeURIComponent(searchQuery)}`}
                    className={`px-5 py-2.5 font-extrabold text-xs sm:text-sm rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 shrink-0 ${getPrimaryBtnClass()}`}
                  >
                    <span>{t('home_search_btn', 'Search Map')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>

                {/* Popular Search Chips */}
                <div className="flex items-center gap-1.5 pt-2 px-1 text-[11px] font-bold text-slate-500 overflow-x-auto">
                  <span className="text-slate-400">{t('home_quick_label', 'Quick:')}</span>
                  <Link href="/patient?tab=facilities" className="hover:text-emerald-700 bg-slate-100 hover:bg-emerald-50 px-2 py-0.5 rounded-lg">
                    {t('home_chip_icu', '🏥 Free ICU Beds')}
                  </Link>
                  <Link href="/emergency" className="hover:text-red-700 bg-red-50 text-red-700 px-2 py-0.5 rounded-lg font-black">
                    {t('home_chip_emergency', '🚨 24x7 Emergency')}
                  </Link>
                  <Link href="/patient?tab=doctors" className="hover:text-tealMed-700 bg-slate-100 hover:bg-tealMed-50 px-2 py-0.5 rounded-lg">
                    {t('home_chip_cardio', '🩺 Cardiologists')}
                  </Link>
                  <Link href="/patient?tab=reports" className="hover:text-emerald-700 bg-slate-100 hover:bg-emerald-50 px-2 py-0.5 rounded-lg">
                    {t('home_chip_locker', '📋 Health Locker')}
                  </Link>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/patient"
                  className={`px-6 py-3.5 rounded-xl font-black text-sm sm:text-base hover:opacity-95 transition-all flex items-center gap-2 group ${getPrimaryBtnClass()}`}
                >
                  <HeartPulse className="w-5 h-5 text-emerald-300 group-hover:scale-110 transition-transform" />
                  <span>{t('home_btn_patient', 'Enter Patient Portal')}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  href="/emergency"
                  className="px-5 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-black text-sm sm:text-base shadow-md hover:shadow-lg transition-all flex items-center gap-2 group animate-pulse"
                >
                  <AlertTriangle className="w-5 h-5 text-yellow-300" />
                  <span>{t('home_btn_sos', 'Emergency SOS (No Login)')}</span>
                </Link>

                <Link
                  href="/login"
                  className="px-4 py-3.5 rounded-xl border-2 border-slate-300 hover:border-emerald-600 text-slate-800 hover:text-emerald-900 font-bold text-sm transition-colors"
                >
                  {t('home_btn_provider', 'Provider Sign In')}
                </Link>
              </div>

              {/* Quick Feature Badges */}
              <div className="pt-4 border-t border-slate-200 grid grid-cols-3 gap-3 text-xs font-bold text-slate-700">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t('home_feat_surveillance', 'Surveillance Map')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t('home_feat_beds', 'Real-time Bed Census')}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{t('home_feat_abdm', 'ABDM Health Locker')}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Dhanvantari Visual Logo Card & Live Stats */}
            <div className="lg:col-span-5 flex justify-center">
              <div
                className={`relative w-full max-w-md p-6 bg-white rounded-3xl shadow-elevated border-2 flex flex-col items-center text-center transition-all ${
                  template === 'abdm'
                    ? 'border-emerald-700 ring-2 ring-amber-400/40'
                    : template === 'minimal'
                    ? 'border-sky-300 shadow-sm'
                    : 'border-emerald-500/80 shadow-soft'
                }`}
              >
                <div className="relative w-44 h-44 sm:w-52 sm:h-52 rounded-2xl overflow-hidden mb-5 shadow-sm border border-emerald-100">
                  <Image
                    src="/dhanvantari-logo.jpg"
                    alt="Dhanvantari Emblem"
                    fill
                    className="object-contain"
                    priority
                  />
                </div>
                <h3 className="text-xl font-black text-dhanvantari-950 tracking-tight">
                  {t('home_stat_network_title', 'Dhanvantari Health Network')}
                </h3>
                <p className="text-xs text-slate-500 mt-1 max-w-xs font-semibold">
                  {t('home_stat_tagline', 'FIND • ACCESS • CARE • A HEALTHIER TOMORROW')}
                </p>

                {/* Network Statistics Pill Grid */}
                <div className="grid grid-cols-2 gap-2 w-full mt-4 text-left">
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                    <span className="text-[10px] font-bold uppercase text-emerald-800 block">
                      {t('home_stat_verified_beds', 'Verified Beds')}
                    </span>
                    <span className="text-base font-black text-emerald-950">
                      {t('home_stat_total_beds', '1,020 Total')}
                    </span>
                    <span className="text-[10px] text-emerald-700 block font-semibold">
                      {t('home_stat_free_beds', '142 Free Right Now')}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-tealMed-50 border border-tealMed-200">
                    <span className="text-[10px] font-bold uppercase text-tealMed-800 block">
                      {t('home_stat_clinics', 'Clinics & PHCs')}
                    </span>
                    <span className="text-base font-black text-tealMed-950">
                      {t('home_stat_total_facilities', '20+ Facilities')}
                    </span>
                    <span className="text-[10px] text-tealMed-700 block font-semibold">
                      {t('home_stat_gps', 'Live GPS Mapped')}
                    </span>
                  </div>
                </div>

                {/* Instant Emergency SOS Pill */}
                <div className="mt-4 w-full p-3.5 bg-red-50 border border-red-300 rounded-2xl flex items-center justify-between text-left">
                  <div>
                    <div className="text-xs font-black text-red-950 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                      {t('home_stat_sos_label', 'Immediate Emergency Dispatch')}
                    </div>
                    <div className="text-[11px] text-red-800 font-semibold">{t('home_stat_sos_call', 'Dial 108 Emergency SOS')}</div>
                  </div>
                  <Link
                    href="/emergency"
                    className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-xl shadow-xs shrink-0"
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
      <section className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-14">
            <h2 className="text-xs font-black uppercase tracking-widest text-tealMed-800 mb-2">
              Role-Based Architecture &bull; Full-Stack Security
            </h2>
            <h3 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {t('home_pillars_title', 'Unified Rural & Regional Healthcare Infrastructure')}
            </h3>
            <p className="mt-3 text-base text-slate-600 font-medium">
              {t('home_pillars_subtitle', 'Built specifically for district hospitals, rural sub-centres, verified doctors, and every citizen.')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            
            {/* 1. Patient Portal */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border-2 border-emerald-500/60 hover:border-emerald-600 hover:shadow-elevated transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform border border-emerald-200">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-black text-slate-900">Patient Portal</h4>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                    Route: /patient
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  Search nearby hospitals by distance and free ICU beds, discover certified doctors, book appointments, access OPD tokens, store digital health records, and launch video tele-consultations.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-600 font-semibold">
                  <li className="flex items-center gap-1.5">✓ Interactive Clinical Topo facility map</li>
                  <li className="flex items-center gap-1.5">✓ Unique QR appointment tokens</li>
                  <li className="flex items-center gap-1.5">✓ Strict single-patient isolated health locker</li>
                </ul>
              </div>
              <Link
                href="/patient"
                className={`mt-6 inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl text-white font-bold text-sm shadow-sm transition-colors ${getPrimaryBtnClass()}`}
              >
                <span>Launch Patient Portal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 2. Doctor Portal */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border-2 border-tealMed-500/60 hover:border-tealMed-600 hover:shadow-elevated transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-tealMed-50 text-tealMed-700 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform border border-tealMed-200">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-black text-slate-900">Doctor Portal</h4>
                  <span className="text-[10px] font-bold text-tealMed-800 bg-tealMed-100 px-2.5 py-0.5 rounded-full border border-tealMed-300">
                    Route: /doctor
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  Manage patient consultation calendars, review shared medical records, enter virtual waiting rooms for WebRTC video consults, and author authorized digital prescriptions.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-600 font-semibold">
                  <li className="flex items-center gap-1.5">✓ In-person &amp; online availability slots</li>
                  <li className="flex items-center gap-1.5">✓ Issue digitally signed e-prescriptions</li>
                  <li className="flex items-center gap-1.5">✓ Consent-protected patient record review</li>
                </ul>
              </div>
              <Link
                href="/doctor"
                className="mt-6 inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-tealMed-700 hover:bg-tealMed-800 text-white font-bold text-sm shadow-sm transition-colors"
              >
                <span>Launch Doctor Portal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 3. Clinic Portal */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border-2 border-emerald-500/60 hover:border-emerald-600 hover:shadow-elevated transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform border border-emerald-200">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-black text-slate-900">Clinic Portal</h4>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                    Route: /clinic
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  Frontline clinic management supporting dual integration: Method 1 Web QR scanning &amp; manual check-in, and Method 2 external Clinic EMR REST API synchronization.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-600 font-semibold">
                  <li className="flex items-center gap-1.5">✓ Method 1: QR &amp; Token check-in desk</li>
                  <li className="flex items-center gap-1.5">✓ Method 2: Authorized API &amp; Webhooks</li>
                  <li className="flex items-center gap-1.5">✓ Real-time doctor queue status</li>
                </ul>
              </div>
              <Link
                href="/clinic"
                className="mt-6 inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-sm shadow-sm transition-colors"
              >
                <span>Launch Clinic Portal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 4. Hospital Portal */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border-2 border-blue-500/60 hover:border-blue-600 hover:shadow-elevated transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform border border-blue-200">
                  <Building2 className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-black text-slate-900">Hospital Portal</h4>
                  <span className="text-[10px] font-bold text-blue-800 bg-blue-100 px-2.5 py-0.5 rounded-full border border-blue-300">
                    Route: /hospital
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  Referral and district hospital administration with live ICU census counters, oxygen and blood bank trackers, emergency intake coordination, and PM-JAY pre-authorizations.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-600 font-semibold">
                  <li className="flex items-center gap-1.5">✓ Live General &amp; ICU bed counts</li>
                  <li className="flex items-center gap-1.5">✓ Emergency 108 inbound dispatch alert</li>
                  <li className="flex items-center gap-1.5">✓ PM-JAY package admission clearing</li>
                </ul>
              </div>
              <Link
                href="/hospital"
                className="mt-6 inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm shadow-sm transition-colors"
              >
                <span>Launch Hospital Portal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 5. Super Admin Portal */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border-2 border-purple-500/60 hover:border-purple-600 hover:shadow-elevated transition-all flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform border border-purple-200">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-black text-slate-900">Super Admin Portal</h4>
                  <span className="text-[10px] font-bold text-purple-800 bg-purple-100 px-2.5 py-0.5 rounded-full border border-purple-300">
                    Route: /admin
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                  Platform oversight for health directors and system administrators: doctor verification and license checks, clinic registry approval, regional health metrics, and comprehensive demo analytics.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-slate-600 font-semibold">
                  <li className="flex items-center gap-1.5">✓ Verify doctor medical council IDs</li>
                  <li className="flex items-center gap-1.5">✓ Manage facility registries &amp; GPS</li>
                  <li className="flex items-center gap-1.5">✓ Demo vs. Live records separation analytics</li>
                </ul>
              </div>
              <Link
                href="/admin"
                className="mt-6 inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-sm shadow-sm transition-colors"
              >
                <span>Launch Admin Portal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {/* 6. Instant Emergency SOS Beacon (Direct Access) */}
            <div className="bg-gradient-to-br from-red-600 to-rose-700 rounded-3xl p-6 sm:p-8 shadow-soft text-white flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-white/20 text-yellow-300 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform border border-white/30">
                  <AlertTriangle className="w-6 h-6 animate-pulse" />
                </div>
                <div className="flex items-center justify-between">
                  <h4 className="text-xl font-black text-white">Emergency SOS (108)</h4>
                  <span className="text-[10px] font-bold text-yellow-200 bg-black/30 px-2.5 py-0.5 rounded-full border border-yellow-300/40">
                    Route: /emergency
                  </span>
                </div>
                <p className="text-sm text-red-100 mt-2.5 leading-relaxed">
                  Immediate 1-tap accident response. Zero login or credential barrier. Auto-dispatches GPS coordinates, alerts nearby 1–2 km trauma centres, and locates nearest free ICU beds instantly.
                </p>
                <ul className="mt-4 space-y-1.5 text-xs text-red-100 font-semibold">
                  <li className="flex items-center gap-1.5">✓ Immediate 1-tap SOS beacon broadcast</li>
                  <li className="flex items-center gap-1.5">✓ Direct 108 Emergency Ambulance dispatch</li>
                  <li className="flex items-center gap-1.5">✓ Nearest available ICU beds reservation</li>
                </ul>
              </div>
              <Link
                href="/emergency"
                className="mt-6 inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-red-950 font-black text-sm shadow-md transition-colors"
              >
                <span>Trigger Emergency SOS (108)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
