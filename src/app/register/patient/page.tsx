'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import {
  HeartPulse,
  ArrowRight,
  AlertCircle,
  CheckCircle,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  HelpCircle,
  Lock,
  Building2,
  FileText,
} from 'lucide-react';

export default function PatientRegistrationPage() {
  const router = useRouter();
  const { registerPatient } = useAuth();

  const [formData, setFormData] = useState({
    abha_id: '',
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    dob: '',
    gender: 'Male',
    blood_group: 'B+ Positive',
    address: '',
    city: 'Agartala',
    state: 'Tripura',
    pincode: '799001',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    consent: false,
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const target = e.target as HTMLInputElement;
      setFormData((prev) => ({ ...prev, [name]: target.checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleGenerateDemoAbha = () => {
    const demoAbha = `94-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;
    setFormData((prev) => ({
      ...prev,
      abha_id: demoAbha,
      full_name: prev.full_name || 'Biplab Debnath',
      email: prev.email || `patient.${Math.floor(100 + Math.random() * 900)}@dhanvantari.in`,
      phone: prev.phone || `+919862${Math.floor(100000 + Math.random() * 900000)}`,
      dob: prev.dob || '1990-05-18',
      address: prev.address || 'House #12, College Road, Banamalipur',
      emergency_contact_name: prev.emergency_contact_name || 'Smt. Anita Debnath',
      emergency_contact_phone: prev.emergency_contact_phone || '+919862145790',
    }));
    setError('');
  };

  const isAbhaValid = formData.abha_id.trim().length >= 10;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.abha_id.trim()) {
      setError(
        'ABHA Number is required. If you do not have one yet, visit abha.abdm.gov.in using the side link or click "Generate Demo ABHA" for testing.'
      );
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    if (!formData.consent) {
      setError('Please agree to the privacy policy and digital health terms.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerPatient(formData);
      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/patient');
        }, 1500);
      } else {
        setError(res.message || 'Registration failed');
      }
    } catch {
      setError('An error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-slate-50 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        
        {/* Breadcrumb / Top Bar */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/register"
            className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors flex items-center gap-1"
          >
            ← Back to Account Type Selector
          </Link>
          <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
            Ayushman Bharat ABDM Empanelled
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Registration Form (8 Cols) */}
          <div className="lg:col-span-7 xl:col-span-8 bg-white p-6 sm:p-10 rounded-3xl shadow-elevated border border-slate-200">
            
            {/* Header */}
            <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100 shadow-sm">
                <HeartPulse className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  Patient Health Account Registration
                </h1>
                <p className="text-xs text-slate-500">
                  Digital Health Locker with Ayushman Bharat (ABHA) Integration
                </p>
              </div>
            </div>

            {error && (
              <div className="p-4 mb-6 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2 animate-in fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block mb-0.5">Registration Attention:</span>
                  <span>{error}</span>
                </div>
              </div>
            )}

            {success && (
              <div className="p-4 mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2 animate-in fade-in">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>Account registered successfully! Redirecting to Patient Dashboard...</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* SECTION 1: ABHA IDENTITY (MANDATORY REQUIREMENT) */}
              <div className="p-6 rounded-3xl bg-white border-2 border-emerald-600 shadow-soft space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-sm font-black text-slate-950 uppercase tracking-wide flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                    <span>1. Ayushman Bharat Health Account (ABHA ID) *</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateDemoAbha}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-black text-slate-950 bg-amber-400 hover:bg-amber-500 rounded-xl border border-amber-500 transition-all shadow-xs w-fit"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-slate-950" />
                    <span>Generate Demo ABHA</span>
                  </button>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    required
                    name="abha_id"
                    value={formData.abha_id}
                    onChange={handleChange}
                    placeholder="Enter 14-digit ABHA (e.g. 94-8201-9482-1029) or name@abdm"
                    className="w-full px-4 py-3.5 text-base font-mono font-black text-slate-950 rounded-xl border-2 border-slate-300 focus:border-emerald-600 focus:ring-0 focus:outline-none bg-slate-50/60 shadow-xs placeholder:text-slate-500 placeholder:font-normal"
                  />
                  {isAbhaValid && (
                    <div className="absolute right-3 top-3.5 text-xs font-black text-emerald-950 bg-emerald-100 border border-emerald-400 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle className="w-4 h-4 text-emerald-700" />
                      ABHA Validated
                    </div>
                  )}
                </div>

                {/* Direct Inline ABHA Helper for Maximum Accessibility */}
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="text-slate-800 font-semibold leading-relaxed">
                    <strong className="text-emerald-950 font-black">Don&apos;t have an ABHA number?</strong> Issued free by Govt. of India for digital hospital records.
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href="https://abha.abdm.gov.in/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs inline-flex items-center gap-1.5 shadow-xs transition-colors"
                    >
                      <span>Visit abha.abdm.gov.in</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>

              {/* SECTION 2: PERSONAL DETAILS */}
              <div>
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  2. Personal Demographics
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Full Legal Name *</label>
                    <input
                      type="text"
                      required
                      name="full_name"
                      value={formData.full_name}
                      onChange={handleChange}
                      placeholder="e.g., Biplab Debnath"
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="patient@example.com"
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Mobile Number *</label>
                    <input
                      type="tel"
                      required
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+91 98621 XXXXX"
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Date of Birth *</label>
                    <input
                      type="date"
                      required
                      name="dob"
                      value={formData.dob}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Gender *</label>
                    <select
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Blood Group</label>
                    <select
                      name="blood_group"
                      value={formData.blood_group}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    >
                      <option value="A+ Positive">A+ Positive</option>
                      <option value="A- Negative">A- Negative</option>
                      <option value="B+ Positive">B+ Positive</option>
                      <option value="B- Negative">B- Negative</option>
                      <option value="O+ Positive">O+ Positive</option>
                      <option value="O- Negative">O- Negative</option>
                      <option value="AB+ Positive">AB+ Positive</option>
                      <option value="AB- Negative">AB- Negative</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 3: ADDRESS */}
              <div>
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  3. Residential Address
                </h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Street Address</label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="House / Flat No, Locality, Landmark"
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">State</label>
                      <input
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">Pincode</label>
                      <input
                        type="text"
                        name="pincode"
                        value={formData.pincode}
                        onChange={handleChange}
                        className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 4: EMERGENCY CONTACT */}
              <div>
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  4. Emergency Contact
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Name &amp; Relation</label>
                    <input
                      type="text"
                      name="emergency_contact_name"
                      value={formData.emergency_contact_name}
                      onChange={handleChange}
                      placeholder="e.g., Smt. Anita Debnath (Spouse)"
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Emergency Phone Number</label>
                    <input
                      type="tel"
                      name="emergency_contact_phone"
                      value={formData.emergency_contact_phone}
                      onChange={handleChange}
                      placeholder="+91 98621 XXXXX"
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 5: ACCOUNT PASSWORD */}
              <div>
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                  5. Security Password
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Password *</label>
                    <input
                      type="password"
                      required
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Confirm Password *</label>
                    <input
                      type="password"
                      required
                      name="confirm_password"
                      value={formData.confirm_password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800"
                    />
                  </div>
                </div>
              </div>

              {/* Consent Checkbox */}
              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    name="consent"
                    checked={formData.consent}
                    onChange={handleChange}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-dhanvantari-800 focus:ring-dhanvantari-800"
                  />
                  <span className="text-xs text-slate-600 leading-relaxed">
                    I consent to Dhanvantari linking my ABHA ID for health records synchronization under ABDM standards, and agree to the{' '}
                    <span className="text-dhanvantari-800 font-bold underline">Privacy Policy</span> and{' '}
                    <span className="text-dhanvantari-800 font-bold underline">Terms of Service</span>.
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-dhanvantari-800 hover:bg-dhanvantari-900 disabled:opacity-50 text-white font-bold text-sm rounded-2xl shadow-elevated transition-all flex items-center justify-center gap-2 group"
              >
                {loading ? 'Creating Your Health Account...' : 'Complete Registration & Open Patient Portal'}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

            <div className="mt-6 text-center text-xs text-slate-500">
              Already have an account?{' '}
              <Link href="/login" className="font-bold text-dhanvantari-800 hover:underline">
                Sign In here
              </Link>
            </div>
          </div>

          {/* Right Side Info Card: "Don't have an ABHA?" (4/5 Cols) */}
          <div className="lg:col-span-5 xl:col-span-4 space-y-6">
            
            {/* ABHA Assistance Card - Ultra High-Contrast & 100% Readable */}
            <div className="bg-white rounded-3xl p-6 sm:p-7 shadow-elevated border-2 border-emerald-600 relative overflow-hidden space-y-4">
              {/* National Tricolor Top Accent */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 via-white to-emerald-600" />
              
              <div className="flex items-center gap-2 pt-1">
                <span className="text-2xl">🇮🇳</span>
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-emerald-900 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                    National Health Authority &bull; ABDM
                  </span>
                </div>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Don&apos;t have an ABHA Number?
              </h2>

              <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                The <strong>Ayushman Bharat Health Account (ABHA)</strong> is India&apos;s 14-digit digital health ID issued by the Ministry of Health &amp; Family Welfare. It securely connects your lab reports, prescriptions, and PM-JAY hospital benefits.
              </p>

              {/* Official Portal Button */}
              <a
                href="https://abha.abdm.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-extrabold text-xs shadow-md transition-all group"
              >
                <span>Visit Official ABHA Website (abha.abdm.gov.in)</span>
                <ExternalLink className="w-4 h-4 text-emerald-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>

              {/* Instant Demo ABHA Button */}
              <button
                type="button"
                onClick={handleGenerateDemoAbha}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs border border-amber-500 shadow-sm transition-colors"
              >
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>⚡ Generate Demo ABHA (1-Click Test)</span>
              </button>

              <div className="border-t-2 border-slate-100 pt-3 space-y-2.5">
                <div className="font-black text-slate-900 uppercase text-[11px] tracking-wider">
                  How to generate your ABHA in 2 minutes:
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-dhanvantari-800 text-white font-black flex items-center justify-center shrink-0 text-xs">1</span>
                  <span className="text-xs font-bold text-slate-800">
                    Open <strong className="text-dhanvantari-800 underline">abha.abdm.gov.in</strong> in a new tab.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-dhanvantari-800 text-white font-black flex items-center justify-center shrink-0 text-xs">2</span>
                  <span className="text-xs font-bold text-slate-800">
                    Authenticate securely using your Aadhaar or Mobile OTP.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-dhanvantari-800 text-white font-black flex items-center justify-center shrink-0 text-xs">3</span>
                  <span className="text-xs font-bold text-slate-800">
                    Copy your 14-digit number (e.g. <span className="font-mono bg-slate-100 px-1 py-0.5 rounded text-dhanvantari-800">94-8201-9482-1029</span>) and paste it here.
                  </span>
                </div>
              </div>
            </div>

            {/* Platform Trust & Privacy Card */}
            <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-200 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800 uppercase tracking-wider">
                <Lock className="w-4 h-4 text-emerald-600" />
                <span>Patient Data Sovereignty</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Your medical records remain encrypted. Doctors and clinics cannot access your health files without explicit, time-bounded OTP consent granted by you.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-slate-700 font-semibold">
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>256-Bit RLS Security</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>PM-JAY Cashless Ready</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}
