'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { UserRole } from '@/types';
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  HeartPulse,
  Stethoscope,
  Building2,
  AlertCircle,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, quickDemoLogin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    setLoading(true);
    try {
      const result = await login(email, password);
      if (result.success) {
        // Redirect based on role or email
        const norm = email.toLowerCase();
        if (norm.includes('admin')) {
          router.push('/admin');
        } else if (norm.includes('doctor')) {
          router.push('/doctor');
        } else if (norm.includes('clinic')) {
          router.push('/clinic');
        } else if (norm.includes('hospital')) {
          router.push('/hospital');
        } else {
          router.push('/patient');
        }
      } else {
        setError(result.message || 'Invalid credentials');
      }
    } catch {
      setError('Sign in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (role: UserRole) => {
    quickDemoLogin(role);
    if (role === 'patient') router.push('/patient');
    else if (role === 'doctor') router.push('/doctor');
    else if (role === 'clinic') router.push('/clinic');
    else if (role === 'hospital') router.push('/hospital');
    else if (role === 'admin') router.push('/admin');
  };

  return (
    <div className="min-h-[85vh] bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl shadow-elevated border border-slate-200">
        
        {/* Brand Header */}
        <div className="text-center">
          <Link href="/" className="inline-block relative w-16 h-16 rounded-2xl overflow-hidden shadow-sm border border-emerald-100 mb-3">
            <Image
              src="/dhanvantari-logo.jpg"
              alt="Dhanvantari Logo"
              fill
              className="object-cover"
              priority
            />
          </Link>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Sign In to Dhanvantari
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Select your account or enter your registered credentials
          </p>
        </div>

        {/* Quick 1-Click Evaluation Login Pills */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
          <div className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Instant Demo Access</span>
            <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded font-semibold">
              1-Click
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => handleQuickDemo('patient')}
              className="p-2 rounded-xl border border-emerald-200 bg-white hover:bg-emerald-50 text-emerald-900 flex items-center gap-1.5 transition-colors"
            >
              <HeartPulse className="w-3.5 h-3.5 text-emerald-600" />
              Patient
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('doctor')}
              className="p-2 rounded-xl border border-tealMed-200 bg-white hover:bg-tealMed-50 text-tealMed-900 flex items-center gap-1.5 transition-colors"
            >
              <Stethoscope className="w-3.5 h-3.5 text-tealMed-600" />
              Doctor
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('clinic')}
              className="p-2 rounded-xl border border-emerald-200 bg-white hover:bg-emerald-50 text-emerald-900 flex items-center gap-1.5 transition-colors"
            >
              <Building2 className="w-3.5 h-3.5 text-emerald-600" />
              Clinic
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('hospital')}
              className="p-2 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 text-blue-900 flex items-center gap-1.5 transition-colors"
            >
              <span className="text-xs">🏥</span>
              Hospital
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemo('admin')}
              className="col-span-2 p-2 rounded-xl border border-purple-200 bg-purple-50/70 hover:bg-purple-100 text-purple-900 flex items-center justify-center gap-1.5 transition-colors font-bold"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
              Super Admin Console
            </button>
          </div>
        </div>

        {/* Normal Form */}
        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address / User ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g., patient.biplab@dhanvantari.in"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800 text-sm"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-tealMed-700 hover:text-tealMed-800"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-dhanvantari-800 text-sm"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group disabled:opacity-70"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        {/* Footer Link */}
        <div className="text-center pt-4 border-t border-slate-100 text-xs text-slate-600">
          Don't have an account yet?{' '}
          <Link href="/register" className="font-bold text-dhanvantari-800 hover:text-emerald-700">
            Create an Account
          </Link>
        </div>

      </div>
    </div>
  );
}
