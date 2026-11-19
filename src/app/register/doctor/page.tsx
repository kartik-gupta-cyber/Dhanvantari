'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Stethoscope, ArrowRight, AlertCircle, CheckCircle, Clock, ShieldCheck } from 'lucide-react';

export default function DoctorRegistrationPage() {
  const router = useRouter();
  const { registerDoctor } = useAuth();

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
    medical_registration_number: '',
    qualification: '',
    specialisation: 'General Medicine',
    experience_years: '5',
    consultation_fee: '400',
    online_consultation_fee: '350',
    hospital_name: 'AGMC & GBP State Referral Hospital',
    clinic_name: 'Arogya Community Health Clinic',
    consultation_modes: ['in_person', 'online'],
    about: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleModeChange = (mode: 'in_person' | 'online') => {
    setFormData((prev) => {
      const exists = prev.consultation_modes.includes(mode);
      if (exists && prev.consultation_modes.length > 1) {
        return { ...prev, consultation_modes: prev.consultation_modes.filter((m) => m !== mode) };
      } else if (!exists) {
        return { ...prev, consultation_modes: [...prev.consultation_modes, mode] };
      }
      return prev;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    if (!formData.medical_registration_number) {
      setError('Medical registration number is mandatory.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerDoctor(formData);
      if (res.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/doctor');
        }, 2000);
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
    <div className="min-h-[85vh] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto bg-white p-8 sm:p-10 rounded-3xl shadow-elevated border border-slate-200">
        
        {/* Header */}
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-slate-100">
          <div className="w-12 h-12 rounded-2xl bg-tealMed-50 text-tealMed-700 flex items-center justify-center shrink-0">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Doctor Credential Registration
            </h1>
            <p className="text-xs text-slate-500">
              Register your medical qualifications to consult patients, issue e-prescriptions, and accept appointments.
            </p>
          </div>
        </div>

        {/* Verification Alert Banner */}
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-3">
          <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong className="block text-amber-950 font-bold mb-0.5">
              Verification Policy Notice
            </strong>
            Doctor accounts are created in a <span className="font-bold underline">Pending Verification</span> status. You may explore the Doctor Portal workspace, but patients will only be able to book appointments with you once your Medical Registration Number is validated by DHANVANTARI Super Administrators.
          </div>
        </div>

        {error && (
          <div className="p-3.5 mb-6 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-4 mb-6 rounded-xl bg-tealMed-50 border border-tealMed-200 text-tealMed-900 text-sm flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-tealMed-600 shrink-0" />
            <span>Doctor profile created! Redirecting to Doctor Workspace...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Identity & Contact */}
          <div>
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              1. Practitioner Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name (with Prefix) *</label>
                <input
                  type="text"
                  required
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="e.g., Dr. Ananya Sharma"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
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
                  placeholder="doctor.name@hospital.org"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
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
                  placeholder="+91 94361 XXXXX"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Experience (Years) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  max="60"
                  name="experience_years"
                  value={formData.experience_years}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                />
              </div>
            </div>
          </div>

          {/* Medical Registration & Credentials */}
          <div>
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              2. Medical Licensing &amp; Speciality
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Medical Registration Number (NMC / State) *
                </label>
                <input
                  type="text"
                  required
                  name="medical_registration_number"
                  value={formData.medical_registration_number}
                  onChange={handleChange}
                  placeholder="e.g., NMC-TR-2020-19284"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Qualification Degrees *</label>
                <input
                  type="text"
                  required
                  name="qualification"
                  value={formData.qualification}
                  onChange={handleChange}
                  placeholder="e.g., MBBS, MD (Medicine), DM"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Primary Specialisation *</label>
                <select
                  name="specialisation"
                  value={formData.specialisation}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                >
                  <option value="General Medicine">General Medicine &amp; Physician</option>
                  <option value="Cardiology & Internal Medicine">Cardiology &amp; Internal Medicine</option>
                  <option value="Gynecology & Obstetrics">Gynecology &amp; Obstetrics</option>
                  <option value="Pediatrics & Child Health">Pediatrics &amp; Child Health</option>
                  <option value="Orthopedics & Joint Replacement">Orthopedics &amp; Joint Replacement</option>
                  <option value="General & Laparoscopic Surgery">General &amp; Laparoscopic Surgery</option>
                  <option value="Dermatology">Dermatology</option>
                  <option value="AYUSH & Holistic Medicine">AYUSH &amp; Holistic Medicine</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Affiliated Hospital / Clinic</label>
                <input
                  type="text"
                  name="hospital_name"
                  value={formData.hospital_name}
                  onChange={handleChange}
                  placeholder="Hospital or Primary Clinic"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                />
              </div>
            </div>
          </div>

          {/* Consultation Modes & Fees */}
          <div>
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              3. Consultation Modes &amp; Fees
            </h3>
            <div className="space-y-4">
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={formData.consultation_modes.includes('in_person')}
                    onChange={() => handleModeChange('in_person')}
                    className="w-4 h-4 text-tealMed-600 rounded"
                  />
                  In-Person Consultations
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={formData.consultation_modes.includes('online')}
                    onChange={() => handleModeChange('online')}
                    className="w-4 h-4 text-tealMed-600 rounded"
                  />
                  Online Video Tele-Consultations
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    In-Person Consultation Fee (₹)
                  </label>
                  <input
                    type="number"
                    name="consultation_fee"
                    value={formData.consultation_fee}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Online Telemedicine Fee (₹)
                  </label>
                  <input
                    type="number"
                    name="online_consultation_fee"
                    value={formData.online_consultation_fee}
                    onChange={handleChange}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Account Password */}
          <div>
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
              4. Password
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
                  placeholder="••••••••••••"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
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
                  placeholder="••••••••••••"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || success}
            className="w-full py-3.5 px-4 rounded-xl bg-tealMed-700 hover:bg-tealMed-800 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group disabled:opacity-70"
          >
            {loading ? 'Submitting Application...' : 'Submit Doctor Registration'}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

      </div>
    </div>
  );
}
