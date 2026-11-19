'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useTheme, TEMPLATES, WebsiteTemplate } from '@/lib/theme-context';
import { useLanguage } from '@/lib/language-context';
import { LANGUAGES, SupportedLanguage } from '@/lib/translations';
import {
  AlertTriangle,
  LogOut,
  ChevronDown,
  Building2,
  Stethoscope,
  ShieldCheck,
  HeartPulse,
  Home,
  Menu,
  X,
  FileText,
  Calendar,
  ExternalLink,
  Shield,
  Layers,
  MapPin,
  Palette,
  CheckCircle2,
  Video,
  Globe,
} from 'lucide-react';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === '/emergency') {
    return null;
  }
  const { user, role, patientProfile, logout } = useAuth();
  const { template, setTemplate, meta } = useTheme();
  const { language, setLanguage, t, currentLanguageMeta } = useLanguage();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [templateDropdownOpen, setTemplateDropdownOpen] = useState(false);
  const [languageDropdownOpen, setLanguageDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getPortalLabel = () => {
    switch (role) {
      case 'patient':
        return 'Patient Health Portal';
      case 'doctor':
        return 'Doctor Clinical Portal';
      case 'clinic':
        return 'Clinic Operations Portal';
      case 'hospital':
        return 'Hospital Management Portal';
      case 'admin':
        return 'Super Admin Portal';
      default:
        return 'Digital Healthcare Platform';
    }
  };

  // Render role-specific navigation links
  const renderRoleNavLinks = () => {
    if (!user) {
      return (
        <>
          <Link
            href="/"
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
              pathname === '/'
                ? 'bg-dhanvantari-50 text-dhanvantari-800 border border-dhanvantari-200'
                : 'text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100'
            }`}
          >
            <Home className="w-4 h-4 text-emerald-600" />
            {t('nav_home', 'Home')}
          </Link>
          <a
            href="https://abha.abdm.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-tealMed-800 bg-tealMed-50 border border-tealMed-200 hover:bg-tealMed-100 transition-colors flex items-center gap-1.5"
            title="Official National Health Authority ABHA Portal"
          >
            <span>🇮🇳</span>
            {t('nav_abha_portal', 'ABHA Portal')}
            <ExternalLink className="w-3 h-3 text-tealMed-600" />
          </a>
        </>
      );
    }

    if (user.role === 'patient') {
      return (
        <>
          <Link
            href="/patient?tab=facilities"
            className="px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-700 hover:text-dhanvantari-800 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
          >
            <MapPin className="w-4 h-4 text-emerald-600" />
            {t('nav_find_care', 'Find Care')}
          </Link>
          <Link
            href="/patient?tab=insurance"
            className="px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-700 hover:text-dhanvantari-800 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4 text-tealMed-600" />
            {t('nav_pmjay', 'PM-JAY')}
          </Link>
          <Link
            href="/patient?tab=reports"
            className="px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-700 hover:text-dhanvantari-800 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4 text-blue-600" />
            {t('nav_lab_reports', 'Lab Reports')}
          </Link>
          <Link
            href="/patient?tab=appointments"
            className="px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-700 hover:text-dhanvantari-800 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
          >
            <Calendar className="w-4 h-4 text-amber-600" />
            {t('nav_opd_tokens', 'OPD Tokens')}
          </Link>
        </>
      );
    }

    if (user.role === 'doctor') {
      return (
        <>
          <Link
            href="/doctor"
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
              pathname === '/doctor'
                ? 'bg-dhanvantari-50 text-dhanvantari-800 border border-dhanvantari-200'
                : 'text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100'
            }`}
          >
            <Stethoscope className="w-4 h-4 text-emerald-600" />
            Consultation Desk
          </Link>
          <Link
            href="/doctor?tab=online"
            className="px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
          >
            <Video className="w-4 h-4 text-tealMed-600" />
            Online Video OPD
          </Link>
          <Link
            href="/doctor?tab=records"
            className="px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100 transition-colors flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4 text-blue-600" />
            Patient Records
          </Link>
        </>
      );
    }

    if (user.role === 'clinic') {
      return (
        <>
          <Link
            href="/clinic"
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
              pathname === '/clinic'
                ? 'bg-dhanvantari-50 text-dhanvantari-800 border border-dhanvantari-200'
                : 'text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100'
            }`}
          >
            <Building2 className="w-4 h-4 text-emerald-600" />
            Clinic Overview
          </Link>
          <Link
            href="/clinic?tab=doctors"
            className="px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100 transition-colors"
          >
            Doctors on Duty
          </Link>
        </>
      );
    }

    if (user.role === 'hospital') {
      return (
        <>
          <Link
            href="/hospital"
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
              pathname === '/hospital'
                ? 'bg-dhanvantari-50 text-dhanvantari-800 border border-dhanvantari-200'
                : 'text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100'
            }`}
          >
            <Building2 className="w-4 h-4 text-emerald-600" />
            Hospital Census
          </Link>
          <Link
            href="/hospital?tab=beds"
            className="px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100 transition-colors"
          >
            Bed & ICU Census
          </Link>
        </>
      );
    }

    if (user.role === 'admin') {
      return (
        <>
          <Link
            href="/admin"
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
              pathname === '/admin'
                ? 'bg-dhanvantari-50 text-dhanvantari-800 border border-dhanvantari-200'
                : 'text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            Super Admin Control
          </Link>
          <Link
            href="/admin?tab=demo-analytics"
            className="px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100 transition-colors flex items-center gap-1"
          >
            <Layers className="w-4 h-4 text-emerald-600" />
            Demo Data Analytics
          </Link>
        </>
      );
    }

    return null;
  };

  return (
    <header className="sticky top-0 z-50 transition-all shadow-sm">
      
      {/* 1. VISUAL PRESENTATION TEMPLATE TOP BANNER BAR */}
      <div
        className={`w-full py-1.5 px-4 text-xs font-bold border-b transition-colors flex items-center justify-between ${meta.bannerBar.bgClass} ${meta.bannerBar.textClass} ${meta.bannerBar.borderClass}`}
      >
        <div className="max-w-7xl mx-auto w-full flex flex-col sm:flex-row items-center justify-between gap-1.5 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded font-black text-[9px] bg-white/20 uppercase tracking-wider">
              {meta.bannerBar.tag}
            </span>
            <span className="font-extrabold tracking-wide">{meta.bannerBar.title}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden md:inline opacity-80 text-[10px] uppercase font-bold">Active Template:</span>
            <div className="flex items-center gap-1">
              {(Object.keys(TEMPLATES) as WebsiteTemplate[]).map((tKey) => {
                const tItem = TEMPLATES[tKey];
                const isCurrent = template === tKey;
                return (
                  <button
                    key={tKey}
                    type="button"
                    onClick={() => setTemplate(tKey)}
                    className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      isCurrent
                        ? 'bg-white text-slate-900 shadow-xs ring-2 ring-white/70 font-black'
                        : 'bg-white/15 hover:bg-white/25 text-white'
                    }`}
                    title={`Switch to ${tItem.name}`}
                  >
                    {tItem.badge}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVIGATION HEADER */}
      <div className="bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
            
            {/* Logo & Brand Group + Prominent Top Home Button */}
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <Link href="/" className="flex items-center gap-2 sm:gap-3 group shrink-0" title="Dhanvantari Healthcare Platform">
                <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-sm border border-emerald-100 group-hover:scale-105 transition-transform">
                  <Image
                    src="/dhanvantari-logo.jpg"
                    alt="Dhanvantari Logo"
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-xl sm:text-2xl font-black text-dhanvantari-800 tracking-tight leading-none group-hover:text-emerald-700 transition-colors">
                    Dhanvantari
                  </span>
                  <span className="text-[10px] sm:text-xs font-semibold text-tealMed-700 uppercase tracking-wider mt-0.5">
                    {getPortalLabel()}
                  </span>
                </div>
              </Link>

              {/* MANDATORY TOP "HOME" BUTTON */}
              <Link
                href="/"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-black transition-all shadow-xs ${
                  pathname === '/'
                    ? 'bg-dhanvantari-800 text-white shadow-sm ring-2 ring-emerald-600/30'
                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-950 border border-emerald-300 hover:border-emerald-400'
                }`}
                title="Return to Dhanvantari Home Page"
              >
                <Home className={`w-4 h-4 ${pathname === '/' ? 'text-white' : 'text-emerald-700'}`} />
                <span>{t('nav_home', 'Home')}</span>
              </Link>

              {/* MULTI-LANGUAGE SELECTOR DROPDOWN (DESKTOP) */}
              <div className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => {
                    setLanguageDropdownOpen(!languageDropdownOpen);
                    setTemplateDropdownOpen(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-300 transition-colors shadow-2xs"
                  title="Change Website Language / भाषा बदलें"
                >
                  <Globe className="w-3.5 h-3.5 text-blue-600" />
                  <span className="font-extrabold">{currentLanguageMeta.flag} {currentLanguageMeta.nativeName}</span>
                  <ChevronDown className="w-3 h-3 text-blue-500" />
                </button>

                {languageDropdownOpen && (
                  <div
                    className="absolute left-0 mt-2 w-56 bg-white rounded-2xl shadow-elevated border border-slate-200 p-2 z-50 animate-in fade-in slide-in-from-top-2"
                    onMouseLeave={() => setLanguageDropdownOpen(false)}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1.5">
                      Select Language / भाषा चुनें
                    </div>
                    {(Object.keys(LANGUAGES) as SupportedLanguage[]).map((langKey) => {
                      const l = LANGUAGES[langKey];
                      const isCurrent = language === langKey;
                      return (
                        <button
                          key={langKey}
                          type="button"
                          onClick={() => {
                            setLanguage(langKey);
                            setLanguageDropdownOpen(false);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl transition-all flex items-center justify-between ${
                            isCurrent
                              ? 'bg-blue-50 border-2 border-blue-500 font-black text-blue-950'
                              : 'hover:bg-slate-50 border border-transparent text-slate-800 font-semibold'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-base">{l.flag}</span>
                            <div className="flex flex-col">
                              <span className="text-xs font-bold">{l.nativeName}</span>
                              <span className="text-[10px] text-slate-400">{l.name}</span>
                            </div>
                          </div>
                          {isCurrent && <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* WEBSITE TEMPLATE SWITCHER (DESKTOP) */}
              <div className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => {
                    setTemplateDropdownOpen(!templateDropdownOpen);
                    setLanguageDropdownOpen(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 transition-colors"
                  title="Switch Website Presentation Template"
                >
                  <Palette className="w-3.5 h-3.5 text-tealMed-700" />
                  <span className="font-extrabold text-dhanvantari-800">{meta.badge}</span>
                  <ChevronDown className="w-3 h-3 text-slate-500" />
                </button>

                {templateDropdownOpen && (
                  <div
                    className="absolute left-0 mt-2 w-72 bg-white rounded-2xl shadow-elevated border border-slate-200 p-2 z-50 animate-in fade-in slide-in-from-top-2"
                    onMouseLeave={() => setTemplateDropdownOpen(false)}
                  >
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1.5">
                      Choose Visual Template
                    </div>
                    {(Object.keys(TEMPLATES) as WebsiteTemplate[]).map((tKey) => {
                      const t = TEMPLATES[tKey];
                      const isCurrent = template === tKey;
                      return (
                        <button
                          key={tKey}
                          type="button"
                          onClick={() => {
                            setTemplate(tKey);
                            setTemplateDropdownOpen(false);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl transition-all flex flex-col gap-0.5 ${
                            isCurrent
                              ? 'bg-emerald-50 border-2 border-emerald-500'
                              : 'hover:bg-slate-50 border border-transparent'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black text-slate-900">{t.badge}</span>
                            {isCurrent && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                          </div>
                          <span className="text-[11px] text-slate-500 line-clamp-1">{t.tagline}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Desktop Navigation Portals — Strictly Role-Isolated */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
              {renderRoleNavLinks()}
            </nav>

            {/* Right Action Icons & Emergency SOS */}
            <div className="flex items-center gap-2 sm:gap-3">
              
              {/* MANDATORY EMERGENCY SOS BUTTON (No login required) */}
              <Link
                href="/emergency"
                className="relative inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 text-white px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all group animate-pulse"
                title="Immediate Emergency SOS and Quick Care Access, No Login Required"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-300 animate-ping" />
                <AlertTriangle className="w-4 h-4 text-yellow-300 group-hover:scale-110 transition-transform" />
                <div className="flex flex-col text-left leading-tight">
                  <span className="font-extrabold uppercase tracking-wide">{t('nav_emergency_sos', 'Emergency SOS')}</span>
                  <span className="text-[9px] text-red-100 font-normal hidden sm:inline">{t('nav_no_login_required', 'No Login Required')}</span>
                </div>
              </Link>

              {/* User Profile / Login */}
              {user ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-slate-200 hover:border-dhanvantari-300 bg-white hover:bg-slate-50 transition-colors shadow-sm"
                  >
                    <div className="w-8 h-8 rounded-lg bg-dhanvantari-700 text-white font-bold flex items-center justify-center text-xs">
                      {user.full_name.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="hidden sm:flex flex-col text-left">
                      <span className="text-xs font-bold text-slate-800 leading-tight max-w-[120px] truncate">
                        {user.full_name}
                      </span>
                      <span className="text-[10px] font-semibold text-emerald-700 capitalize flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {user.role}
                      </span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {/* Profile Popover Menu — Role-Isolated */}
                  {profileDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-elevated border border-slate-200 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                      onMouseLeave={() => setProfileDropdownOpen(false)}
                    >
                      <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl mb-3 border border-slate-100">
                        <div className="w-10 h-10 rounded-xl bg-dhanvantari-700 text-white font-bold flex items-center justify-center text-sm shadow-sm shrink-0">
                          {user.full_name.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="flex flex-col overflow-hidden">
                          <span className="text-sm font-bold text-slate-900 truncate">{user.full_name}</span>
                          <span className="text-xs text-slate-500 truncate">{user.email}</span>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full capitalize">
                              {user.role} Portal
                            </span>
                          </div>
                          {patientProfile?.abha_id && (
                            <span className="text-[10px] font-semibold text-tealMed-700 bg-tealMed-50 px-1.5 py-0.5 rounded mt-1 inline-block w-fit">
                              ABHA: {patientProfile.abha_id}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5 mb-2">
                        <Link
                          href={`/${user.role}`}
                          onClick={() => setProfileDropdownOpen(false)}
                          className="w-full flex items-center justify-between p-2.5 rounded-xl text-xs font-bold text-dhanvantari-800 hover:bg-emerald-50 transition-colors"
                        >
                          <span>Open {user.role.toUpperCase()} Dashboard</span>
                          <span>→</span>
                        </Link>

                        <div className="p-2 rounded-xl bg-emerald-50/60 border border-emerald-100 text-[11px] text-emerald-800 leading-snug">
                          🔒 <b>Portal Isolation Active:</b> You are logged in with role <b>{user.role}</b>. To access another portal, please sign out and log in with authorized credentials.
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          logout();
                          setProfileDropdownOpen(false);
                          router.push('/login');
                        }}
                        className="w-full flex items-center justify-center gap-2 p-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors border border-red-100"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        {t('nav_sign_out', 'Sign Out & Switch Account')}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className="px-3 py-1.5 text-xs sm:text-sm font-semibold text-dhanvantari-800 hover:bg-emerald-50 rounded-lg transition-colors"
                  >
                    {t('nav_sign_in', 'Sign In')}
                  </Link>
                  <Link
                    href="/register"
                    className="px-3.5 py-1.5 text-xs sm:text-sm font-semibold bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white rounded-lg shadow-sm transition-colors"
                  >
                    {t('nav_create_account', 'Create Account')}
                  </Link>
                </div>
              )}

              {/* Mobile Hamburger Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-slate-600 hover:text-slate-900"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Dropdown Menu — Role-Isolated */}
          {mobileMenuOpen && (
            <div className="lg:hidden py-4 border-t border-slate-200 flex flex-col gap-2 animate-in fade-in duration-150">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-black transition-colors ${
                  pathname === '/'
                    ? 'bg-dhanvantari-800 text-white'
                    : 'bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
                }`}
              >
                <Home className="w-4 h-4" />
                <span>{t('nav_home', 'Home')}</span>
              </Link>

              {/* Mobile Language Selector */}
              <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-200 my-1">
                <span className="text-[10px] font-bold text-blue-900 uppercase tracking-wider block mb-1.5 flex items-center gap-1">
                  <Globe className="w-3 h-3 text-blue-600" />
                  Select Language / भाषा चुनें:
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1">
                  {(Object.keys(LANGUAGES) as SupportedLanguage[]).map((langKey) => (
                    <button
                      key={langKey}
                      type="button"
                      onClick={() => {
                        setLanguage(langKey);
                        setMobileMenuOpen(false);
                      }}
                      className={`py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                        language === langKey
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      <span>{LANGUAGES[langKey].flag}</span>
                      <span>{LANGUAGES[langKey].nativeName}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Template Selector */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 my-1">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                  Active Website Template:
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {(Object.keys(TEMPLATES) as WebsiteTemplate[]).map((tKey) => (
                    <button
                      key={tKey}
                      type="button"
                      onClick={() => {
                        setTemplate(tKey);
                        setMobileMenuOpen(false);
                      }}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-bold transition-all ${
                        template === tKey
                          ? 'bg-dhanvantari-800 text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200'
                      }`}
                    >
                      {TEMPLATES[tKey].name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {renderRoleNavLinks()}
              {user && (
                <button
                  onClick={() => {
                    logout();
                    setMobileMenuOpen(false);
                    router.push('/login');
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 text-left mt-2 border-t border-slate-100"
                >
                  <LogOut className="w-4 h-4" />
                  {t('nav_sign_out', 'Sign Out')} ({user.full_name})
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
