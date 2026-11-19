'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type WebsiteTemplate = 'modern' | 'abdm' | 'minimal';

export interface TemplateMeta {
  id: WebsiteTemplate;
  name: string;
  tagline: string;
  badge: string;
  primaryColor: string;
  accentColor: string;
  bgClass: string;
  cardClass: string;
  buttonClass: string;
  heroBg: string;
  heroTextGradient: string;
  heroBadgeClass: string;
  bannerBar: {
    title: string;
    subtitle: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    tag: string;
  };
  secondaryTabActiveBg: string;
  actionBtnBg: string;
  onlineBtnBg: string;
  chipActiveBg: string;
}

export const TEMPLATES: Record<WebsiteTemplate, TemplateMeta> = {
  modern: {
    id: 'modern',
    name: 'Dhanvantari Modern',
    tagline: 'Deep medical pine green, teal accents, glassmorphic cards, premium health UI',
    badge: '🌿 Clinical Modern',
    primaryColor: '#0c3933',
    accentColor: '#0d9488',
    bgClass: 'bg-slate-50',
    cardClass: 'bg-white rounded-3xl shadow-soft border border-slate-200',
    buttonClass: 'bg-[#0c3933] hover:bg-[#082824] text-white rounded-xl shadow-sm',
    heroBg: '#0c3933',
    heroTextGradient: 'from-emerald-400 via-teal-300 to-cyan-300',
    heroBadgeClass: 'bg-white/10 text-emerald-300 border-white/20',
    bannerBar: {
      title: '🌿 DHANVANTARI CLINICAL MODERN ECOSYSTEM',
      subtitle: 'Real-time Hospital Bed Census • Verified QR Consultations • Low-Latency Rural Sync',
      bgClass: 'bg-emerald-950',
      textClass: 'text-emerald-100',
      borderClass: 'border-emerald-800',
      tag: 'MODERN CLOUD',
    },
    secondaryTabActiveBg: '#0c3933',
    actionBtnBg: '#0c3933',
    onlineBtnBg: '#0d9488',
    chipActiveBg: '#059669',
  },
  abdm: {
    id: 'abdm',
    name: 'Ayushman Bharat ABDM',
    tagline: 'Govt. of India digital health mission styling with national tricolor accents & high contrast',
    badge: '🇮🇳 National ABDM',
    primaryColor: '#064e3b',
    accentColor: '#f97316',
    bgClass: 'bg-stone-50',
    cardClass: 'bg-white rounded-2xl shadow-elevated border-2 border-emerald-600',
    buttonClass: 'bg-[#064e3b] hover:bg-[#022c22] text-white rounded-lg border-2 border-amber-500 shadow-md',
    heroBg: '#064e3b',
    heroTextGradient: 'from-amber-400 via-orange-300 to-emerald-300',
    heroBadgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    bannerBar: {
      title: '🇮🇳 राष्ट्रीय स्वास्थ्य प्राधिकरण • NATIONAL HEALTH AUTHORITY (NHA) | ABDM MISSION',
      subtitle: 'Government of India • Ayushman Bharat PM-JAY Cashless & ABHA Health Locker Certified',
      bgClass: 'bg-gradient-to-r from-orange-900 via-stone-900 to-emerald-950',
      textClass: 'text-amber-100',
      borderClass: 'border-amber-600/50',
      tag: 'GOVT OF INDIA',
    },
    secondaryTabActiveBg: '#064e3b',
    actionBtnBg: '#064e3b',
    onlineBtnBg: '#ea580c',
    chipActiveBg: '#064e3b',
  },
  minimal: {
    id: 'minimal',
    name: 'Apollo / Practo Minimal',
    tagline: 'Ultra-clean clinical minimalist aesthetic with crisp borders and high data density',
    badge: '⚡ Telehealth Clean',
    primaryColor: '#0284c7',
    accentColor: '#10b981',
    bgClass: 'bg-slate-100/70',
    cardClass: 'bg-white rounded-xl shadow-xs border border-sky-300',
    buttonClass: 'bg-[#0284c7] hover:bg-[#0369a1] text-white rounded-lg shadow-sm',
    heroBg: '#0369a1',
    heroTextGradient: 'from-sky-300 via-cyan-200 to-teal-300',
    heroBadgeClass: 'bg-sky-400/20 text-sky-200 border-sky-300/40',
    bannerBar: {
      title: '⚡ TELEHEALTH 24/7 NETWORK • APOLLO & PRACTO MINIMAL ARCHITECTURE',
      subtitle: 'Instant Video Doctor Booking • Zero Wait Time • Instant Digital Rx Dispatch',
      bgClass: 'bg-slate-900',
      textClass: 'text-sky-200',
      borderClass: 'border-sky-800',
      tag: 'TELEHEALTH PRO',
    },
    secondaryTabActiveBg: '#0284c7',
    actionBtnBg: '#0284c7',
    onlineBtnBg: '#0891b2',
    chipActiveBg: '#0284c7',
  },
};

interface ThemeContextType {
  template: WebsiteTemplate;
  setTemplate: (template: WebsiteTemplate) => void;
  meta: TemplateMeta;
}

const ThemeContext = createContext<ThemeContextType>({
  template: 'modern',
  setTemplate: () => {},
  meta: TEMPLATES.modern,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [template, setTemplateState] = useState<WebsiteTemplate>('modern');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dhanvantari_template') as WebsiteTemplate;
      if (saved && TEMPLATES[saved]) {
        setTemplateState(saved);
        document.documentElement.setAttribute('data-template', saved);
      } else {
        document.documentElement.setAttribute('data-template', 'modern');
      }
    }
  }, []);

  const setTemplate = (t: WebsiteTemplate) => {
    setTemplateState(t);
    if (typeof window !== 'undefined') {
      localStorage.setItem('dhanvantari_template', t);
      document.documentElement.setAttribute('data-template', t);
    }
  };

  return (
    <ThemeContext.Provider value={{ template, setTemplate, meta: TEMPLATES[template] }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
