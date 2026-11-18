import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  HeartPulse,
  Stethoscope,
  Building2,
  ArrowRight,
  Shield,
  Clock,
} from 'lucide-react';

export default function RegisterRoleSelectionPage() {
  return (
    <div className="min-h-[85vh] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-block relative w-14 h-14 rounded-2xl overflow-hidden shadow-sm border border-emerald-100 mb-1">
            <Image
              src="/dhanvantari-logo.jpg"
              alt="Dhanvantari Logo"
              fill
              className="object-cover"
              priority
            />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Create Your Dhanvantari Account
          </h1>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Select your account type to access specialized healthcare workflows, medical record lockers, and institutional integrations.
          </p>
        </div>

        {/* Account Type Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* 1. Patient Registration Card */}
          <Link
            href="/register/patient"
            className="group bg-white p-6 sm:p-8 rounded-3xl shadow-soft border border-slate-200 hover:border-emerald-500 hover:shadow-elevated transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <HeartPulse className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100/70 px-2.5 py-0.5 rounded-full">
                  Instant Activation
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                Patient Account
              </h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                For individuals and families seeking verified medical facilities, appointment booking, OPD queue tokens, digital health lockers, and tele-consultations.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400 space-y-1">
                <div>• ABHA &amp; PM-JAY Cashless Support</div>
                <div>• Digital Prescriptions &amp; Lab Reports</div>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-sm font-bold text-dhanvantari-800 group-hover:text-emerald-700">
              Register as Patient
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* 2. Doctor Registration Card */}
          <Link
            href="/register/doctor"
            className="group bg-white p-6 sm:p-8 rounded-3xl shadow-soft border border-slate-200 hover:border-tealMed-500 hover:shadow-elevated transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-tealMed-50 text-tealMed-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Stethoscope className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold text-amber-800 bg-amber-100/70 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Admin Verification Required
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 group-hover:text-tealMed-800 transition-colors">
                Doctor Account
              </h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                For certified medical practitioners (MBBS, MD, MS, AYUSH). Manage your clinical schedule, patient health histories, e-prescriptions, and video consults.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400 space-y-1">
                <div>• Requires Medical Council Registration No.</div>
                <div>• Subject to State Council Document Review</div>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-sm font-bold text-tealMed-700 group-hover:text-tealMed-800">
              Register as Doctor
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* 3. Clinic Registration Card */}
          <Link
            href="/register/clinic"
            className="group bg-white p-6 sm:p-8 rounded-3xl shadow-soft border border-slate-200 hover:border-emerald-500 hover:shadow-elevated transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Building2 className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold text-amber-800 bg-amber-100/70 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Admin Verification Required
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                Clinic / PHC Account
              </h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                For Primary Health Centres (PHCs), Community Health Centres, poly-clinics, and diagnostic centres. Supports web QR scanning and EMR REST API sync.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400 space-y-1">
                <div>• Web QR Check-in &amp; Manual Token Search</div>
                <div>• Clinic EMR Webhook Integration Keys</div>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-sm font-bold text-dhanvantari-800 group-hover:text-emerald-700">
              Register as Clinic
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

          {/* 4. Hospital Registration Card */}
          <Link
            href="/register/hospital"
            className="group bg-white p-6 sm:p-8 rounded-3xl shadow-soft border border-slate-200 hover:border-blue-500 hover:shadow-elevated transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <span className="text-2xl">🏥</span>
                </div>
                <span className="text-[11px] font-bold text-amber-800 bg-amber-100/70 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Admin Verification Required
                </span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-800 transition-colors">
                Hospital Account
              </h3>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                For Government Civil Hospitals, Medical Colleges, and Private Hospitals. Manage departments, live ICU/General bed counts, and emergency response capabilities.
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-400 space-y-1">
                <div>• Real-time ICU &amp; Oxygen Bed Status Publishing</div>
                <div>• Verified Clinical Establishment Registration</div>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-1.5 text-sm font-bold text-blue-700 group-hover:text-blue-800">
              Register as Hospital
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>

        </div>

        {/* Existing Account Footer */}
        <div className="text-center pt-6 text-sm text-slate-600">
          Already have an account?{' '}
          <Link href="/login" className="font-bold text-dhanvantari-800 hover:text-emerald-700">
            Sign In Here
          </Link>
        </div>

      </div>
    </div>
  );
}
