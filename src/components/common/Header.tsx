'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  AlertTriangle,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Building2,
  Stethoscope,
  ShieldCheck,
  HeartPulse,
  Home,
  Menu,
  X,
} from 'lucide-react';

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, patientProfile, logout, quickDemoLogin } = useAuth();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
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
        return 'Healthcare Platform';
    }
  };

  const isCurrentPortal = (portalPath: string) => pathname.startsWith(portalPath);

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2 sm:gap-4">
          
          {/* Logo & Brand Group */}
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden shadow-sm border border-emerald-100 group-hover:scale-105 transition-transform">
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

          {/* Desktop Navigation Portals */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            <Link
              href="/patient"
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                isCurrentPortal('/patient')
                  ? 'bg-dhanvantari-50 text-dhanvantari-800 border border-dhanvantari-200'
                  : 'text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100'
              }`}
            >
              <HeartPulse className="w-4 h-4 text-emerald-600" />
              Patient
            </Link>

            <Link
              href="/doctor"
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                isCurrentPortal('/doctor')
                  ? 'bg-dhanvantari-50 text-dhanvantari-800 border border-dhanvantari-200'
                  : 'text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100'
              }`}
            >
              <Stethoscope className="w-4 h-4 text-tealMed-600" />
              Doctor
            </Link>

            <Link
              href="/clinic"
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                isCurrentPortal('/clinic')
                  ? 'bg-dhanvantari-50 text-dhanvantari-800 border border-dhanvantari-200'
                  : 'text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100'
              }`}
            >
              <Building2 className="w-4 h-4 text-emerald-600" />
              Clinic
            </Link>

            <Link
              href="/hospital"
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                isCurrentPortal('/hospital')
                  ? 'bg-dhanvantari-50 text-dhanvantari-800 border border-dhanvantari-200'
                  : 'text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100'
              }`}
            >
              <span className="text-sm">🏥</span>
              Hospital
            </Link>

            <Link
              href="/admin"
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                isCurrentPortal('/admin')
                  ? 'bg-dhanvantari-50 text-dhanvantari-800 border border-dhanvantari-200'
                  : 'text-slate-600 hover:text-dhanvantari-800 hover:bg-slate-100'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              Admin
            </Link>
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
                <span className="font-extrabold uppercase tracking-wide">Emergency SOS</span>
                <span className="text-[9px] text-red-100 font-normal hidden sm:inline">No Login Required</span>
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
                    <span className="text-[10px] font-semibold text-emerald-700 capitalize">
                      {user.role}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {/* Profile Popover Menu */}
                {profileDropdownOpen && (
                  <div
                    className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-elevated border border-slate-200 p-3 z-50"
                    onMouseLeave={() => setProfileDropdownOpen(false)}
                  >
                    <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-xl mb-3">
                      <div className="w-10 h-10 rounded-xl bg-dhanvantari-700 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                        {user.full_name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-sm font-bold text-slate-900 truncate">{user.full_name}</span>
                        <span className="text-xs text-slate-500 truncate">{user.email}</span>
                        {patientProfile?.abha_id && (
                          <span className="text-[10px] font-semibold text-tealMed-700 bg-tealMed-50 px-1.5 py-0.5 rounded mt-0.5 inline-block w-fit">
                            ABHA: {patientProfile.abha_id}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-xs font-semibold text-slate-400 uppercase px-2 mb-1.5">
                      Quick Switch Demo Role
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 mb-3">
                      <button
                        onClick={() => {
                          quickDemoLogin('patient');
                          router.push('/patient');
                          setProfileDropdownOpen(false);
                        }}
                        className="text-left px-2.5 py-1.5 text-xs rounded-lg hover:bg-emerald-50 text-slate-700 font-medium"
                      >
                        👤 Patient
                      </button>
                      <button
                        onClick={() => {
                          quickDemoLogin('doctor');
                          router.push('/doctor');
                          setProfileDropdownOpen(false);
                        }}
                        className="text-left px-2.5 py-1.5 text-xs rounded-lg hover:bg-emerald-50 text-slate-700 font-medium"
                      >
                        🩺 Doctor
                      </button>
                      <button
                        onClick={() => {
                          quickDemoLogin('clinic');
                          router.push('/clinic');
                          setProfileDropdownOpen(false);
                        }}
                        className="text-left px-2.5 py-1.5 text-xs rounded-lg hover:bg-emerald-50 text-slate-700 font-medium"
                      >
                        🏬 Clinic
                      </button>
                      <button
                        onClick={() => {
                          quickDemoLogin('hospital');
                          router.push('/hospital');
                          setProfileDropdownOpen(false);
                        }}
                        className="text-left px-2.5 py-1.5 text-xs rounded-lg hover:bg-emerald-50 text-slate-700 font-medium"
                      >
                        🏥 Hospital
                      </button>
                      <button
                        onClick={() => {
                          quickDemoLogin('admin');
                          router.push('/admin');
                          setProfileDropdownOpen(false);
                        }}
                        className="col-span-2 text-left px-2.5 py-1.5 text-xs rounded-lg hover:bg-blue-50 text-blue-800 font-semibold"
                      >
                        🛡️ Super Admin
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        logout();
                        setProfileDropdownOpen(false);
                        router.push('/login');
                      }}
                      className="w-full flex items-center justify-center gap-2 p-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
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
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="px-3.5 py-1.5 text-xs sm:text-sm font-semibold bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white rounded-lg shadow-sm transition-colors"
                >
                  Create Account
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

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-slate-200 flex flex-col gap-2">
            <Link
              href="/patient"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-emerald-50"
            >
              <HeartPulse className="w-4 h-4 text-emerald-600" />
              Patient Portal
            </Link>
            <Link
              href="/doctor"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-emerald-50"
            >
              <Stethoscope className="w-4 h-4 text-tealMed-600" />
              Doctor Portal
            </Link>
            <Link
              href="/clinic"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-emerald-50"
            >
              <Building2 className="w-4 h-4 text-emerald-600" />
              Clinic Portal
            </Link>
            <Link
              href="/hospital"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-emerald-50"
            >
              <span>🏥</span>
              Hospital Portal
            </Link>
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:bg-emerald-50"
            >
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              Super Admin Portal
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
