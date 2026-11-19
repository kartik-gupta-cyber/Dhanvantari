'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Phone, Shield, Heart, MapPin } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';

export default function Footer() {
  const pathname = usePathname();
  const { t } = useLanguage();

  if (pathname === '/emergency') {
    return null;
  }

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          
          {/* Brand Info */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-white p-0.5 shadow-sm">
                <Image
                  src="/dhanvantari-logo.jpg"
                  alt="Dhanvantari Logo"
                  fill
                  className="object-cover"
                />
              </div>
              <span className="text-2xl font-black text-white tracking-tight">Dhanvantari</span>
            </div>
            <p className="text-sm text-slate-400 mb-4 max-w-sm leading-relaxed">
              {t(
                'footer_tagline',
                'Healthcare for Every Distance — Empowering rural, semi-urban, and metropolitan communities with real-time hospital discovery, verified appointments, telemedicine, and rapid emergency coordination.'
              )}
            </p>
            <div className="flex items-center gap-3 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-3 py-2 rounded-lg w-fit">
              <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{t('footer_abdm_compliance', 'ABDM Architecture Compliant • End-to-End Encrypted')}</span>
            </div>
          </div>

          {/* Portals */}
          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4">
              {t('footer_heading_portals', 'Portals')}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/patient" className="hover:text-emerald-400 transition-colors">
                  {t('footer_portal_patient', 'Patient Health Portal')}
                </Link>
              </li>
              <li>
                <Link href="/doctor" className="hover:text-emerald-400 transition-colors">
                  {t('footer_portal_doctor', 'Doctor Clinical Portal')}
                </Link>
              </li>
              <li>
                <Link href="/clinic" className="hover:text-emerald-400 transition-colors">
                  {t('footer_portal_clinic', 'Clinic Operations Portal')}
                </Link>
              </li>
              <li>
                <Link href="/hospital" className="hover:text-emerald-400 transition-colors">
                  {t('footer_portal_hospital', 'Hospital Management Portal')}
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-emerald-400 transition-colors">
                  {t('footer_portal_admin', 'Super Admin Console')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Care & Maps */}
          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4">
              {t('footer_heading_emergency', 'Emergency & Discovery')}
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/emergency" className="text-red-400 font-semibold hover:text-red-300 transition-colors flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  {t('footer_link_sos', 'Emergency SOS (1-2 km)')}
                </Link>
              </li>
              <li>
                <Link href="/patient?tab=facilities" className="hover:text-emerald-400 transition-colors">
                  {t('footer_link_beds', 'Hospital Bed Availability')}
                </Link>
              </li>
              <li>
                <Link href="/patient?tab=doctors" className="hover:text-emerald-400 transition-colors">
                  {t('footer_link_doctors', 'Find Verified Doctors')}
                </Link>
              </li>
              <li>
                <Link href="/patient?tab=insurance" className="hover:text-emerald-400 transition-colors">
                  {t('footer_link_pmjay', 'PM-JAY Ayushman Bharat')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Emergency Helplines */}
          <div>
            <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-4">
              {t('footer_heading_helplines', 'National Helplines')}
            </h4>
            <div className="space-y-2.5 text-xs">
              <div className="p-2.5 rounded-lg bg-red-950/40 border border-red-900/60">
                <div className="text-red-300 font-bold flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-red-400" />
                  {t('footer_helpline_112', 'National Emergency: 112')}
                </div>
                <div className="text-slate-400 text-[11px] mt-0.5">
                  {t('footer_helpline_112_sub', '24x7 Police, Fire, Ambulance')}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700">
                <div className="text-white font-bold flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  {t('footer_helpline_108', 'Medical Ambulance: 108 / 102')}
                </div>
                <div className="text-slate-400 text-[11px] mt-0.5">
                  {t('footer_helpline_108_sub', 'Government Emergency Transport')}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>&copy; {new Date().getFullYear()} {t('footer_rights_reserved', 'DHANVANTARI Platform. All rights reserved.')}</p>
          <div className="flex items-center gap-6">
            <span>{t('footer_privacy_policy', 'Privacy Policy')}</span>
            <span>{t('footer_terms', 'Terms of Service')}</span>
            <span>{t('footer_security_standards', 'Health Data Security Standards')}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
