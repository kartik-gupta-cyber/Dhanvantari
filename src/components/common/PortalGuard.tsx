'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { UserRole } from '@/types';
import {
  ShieldAlert,
  Lock,
  ArrowRight,
  LogOut,
  HeartPulse,
  Stethoscope,
  Building2,
  ShieldCheck,
} from 'lucide-react';

interface PortalGuardProps {
  requiredRole: UserRole;
  children: React.ReactNode;
}

export default function PortalGuard({ requiredRole, children }: PortalGuardProps) {
  const router = useRouter();
  const { user, role, isLoading, logout } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-slate-50">
        <div className="w-12 h-12 border-4 border-dhanvantari-200 border-t-dhanvantari-700 rounded-full animate-spin mb-4" />
        <p className="text-sm font-semibold text-slate-600">Verifying Portal Access Permissions...</p>
      </div>
    );
  }

  // Case 1: User is not authenticated
  if (!user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-elevated border border-slate-200 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4 border border-amber-200">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-2">
            Authentication Required
          </h2>
          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            The <span className="font-bold text-slate-800 capitalize">{requiredRole} Portal</span> is protected under Dhanvantari&apos;s healthcare security protocols. Please sign in to access your dashboard.
          </p>

          <div className="space-y-3">
            <Link
              href="/login"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-sm shadow-md transition-all"
            >
              Sign In to Your Account
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={`/register/${requiredRole}`}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors"
            >
              Register as New {requiredRole.toUpperCase()}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Case 2: User is authenticated but role does NOT match required portal role
  if (user.role !== requiredRole) {
    const roleIcons: Record<UserRole, React.ReactNode> = {
      patient: <HeartPulse className="w-5 h-5 text-emerald-600" />,
      doctor: <Stethoscope className="w-5 h-5 text-tealMed-600" />,
      clinic: <Building2 className="w-5 h-5 text-emerald-600" />,
      hospital: <span className="text-lg">🏥</span>,
      admin: <ShieldCheck className="w-5 h-5 text-blue-600" />,
    };

    return (
      <div className="min-h-[75vh] flex items-center justify-center bg-slate-50 px-4 py-12">
        <div className="max-w-lg w-full bg-white rounded-3xl p-8 sm:p-10 shadow-elevated border border-red-100 text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4 border border-red-200">
            <ShieldAlert className="w-8 h-8" />
          </div>

          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 uppercase tracking-wider mb-3">
            Portal Isolation Enforced
          </span>

          <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-2">
            Access Restricted: Role Mismatch
          </h2>

          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            You are currently authenticated as a{' '}
            <span className="font-bold text-slate-900 capitalize px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
              {user.role}
            </span>{' '}
            ({user.full_name}). Under DHANVANTARI privacy and compliance standards, portal environments are strictly separated. Users cannot inspect or interact with other portal dashboards without corresponding authorized credentials.
          </p>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left mb-6">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Current Active Account
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center">
                {roleIcons[user.role]}
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">{user.full_name}</p>
                <p className="text-xs text-slate-500">{user.email} • Role: {user.role.toUpperCase()}</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => router.push(`/${user.role}`)}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-sm shadow-md transition-all"
            >
              Go to My Designated {user.role.toUpperCase()} Portal
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                logout();
                router.push('/login');
              }}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition-colors"
            >
              <LogOut className="w-4 h-4 text-slate-500" />
              Sign Out & Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Case 3: Authorized
  return <>{children}</>;
}
