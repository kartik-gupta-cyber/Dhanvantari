'use client';

import React, { useRef } from 'react';
import { MedicalRecord } from '@/types';
import { DEMO_DISCLAIMER } from '@/lib/demo-patients';
import {
  X,
  Printer,
  Download,
  Share2,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Building2,
  Calendar,
  User,
  CheckCircle2,
  Activity,
} from 'lucide-react';

interface ReportViewerModalProps {
  record: MedicalRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onToggleShare?: (recordId: string) => void;
  isDoctorView?: boolean;
}

export default function ReportViewerModal({
  record,
  isOpen,
  onClose,
  onToggleShare,
  isDoctorView = false,
}: ReportViewerModalProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !record) return null;

  const handlePrint = () => {
    window.print();
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case 'high':
      case 'critical':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-800">HIGH</span>;
      case 'low':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">LOW</span>;
      case 'abnormal':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-100 text-purple-800">ABNORMAL</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">NORMAL</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/70 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 max-h-[92vh] flex flex-col">
        
        {/* Top Control Bar */}
        <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Digital Health Locker &bull; Document Viewer
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onToggleShare && (
              <button
                type="button"
                onClick={() => onToggleShare(record.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 ${
                  record.shared_with_doctors && record.shared_with_doctors.length > 0
                    ? 'bg-tealMed-600 text-white hover:bg-tealMed-700'
                    : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
                }`}
                title="Toggle Consent Sharing with Authorised Doctor"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>
                  {record.shared_with_doctors && record.shared_with_doctors.length > 0
                    ? 'Shared with Doctor'
                    : 'Share with Doctor'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-colors flex items-center gap-1.5"
              title="Print / Save as PDF"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              <span>Print / PDF</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mandatory Watermark Banner */}
        <div className="bg-amber-500 text-slate-950 font-black text-center py-2 px-4 text-xs sm:text-sm tracking-wider uppercase flex items-center justify-center gap-2 border-b border-amber-600 shrink-0">
          <AlertTriangle className="w-4 h-4 text-slate-950 shrink-0" />
          <span>{record.demo_disclaimer || DEMO_DISCLAIMER}</span>
          <AlertTriangle className="w-4 h-4 text-slate-950 shrink-0" />
        </div>

        {/* Printable Clinical Report Canvas */}
        <div
          ref={printAreaRef}
          className="p-6 sm:p-10 overflow-y-auto space-y-6 relative bg-white"
        >
          {/* Subtle Diagonal Background Watermark */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center select-none overflow-hidden opacity-[0.035]">
            <span className="text-6xl sm:text-7xl font-black text-slate-900 -rotate-45 tracking-widest text-center uppercase leading-tight">
              DEMO REPORT<br />NOT FOR CLINICAL USE
            </span>
          </div>

          {/* Letterhead Header */}
          <div className="border-b-2 border-slate-800 pb-5">
            <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl sm:text-2xl font-black text-dhanvantari-800 tracking-tight">
                    DHANVANTARI
                  </span>
                  <span className="text-[10px] font-bold text-tealMed-800 bg-tealMed-50 border border-tealMed-200 px-2 py-0.5 rounded-full">
                    ABDM HEALTH LOCKER
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                  {record.sample_lab_name || record.facility_name}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Empanelled NABL Demonstration Laboratory &bull; Diagnostic Wing, Agartala, Tripura
                </p>
              </div>

              <div className="text-left sm:text-right text-xs">
                <span className="font-mono font-bold text-slate-800 block text-sm">
                  {record.report_id || `REP-${record.category.toUpperCase()}-2026`}
                </span>
                <span className="text-slate-500 block">Date: {record.record_date}</span>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded mt-1 inline-block">
                  Verified Demonstration Dataset
                </span>
              </div>
            </div>
          </div>

          {/* Patient Demographics & Doctor Referral Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Patient Name</span>
              <strong className="text-slate-900 block font-bold text-sm">
                {record.patient_name || 'Biplab Debnath'}
              </strong>
              <span className="text-[10px] text-slate-500 font-mono">ID: {record.patient_id}</span>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Age / Gender</span>
              <span className="text-slate-800 font-semibold block">{record.patient_age_gender || '38 Yrs / Male'}</span>
              <span className="text-[10px] text-tealMed-700 font-bold block mt-0.5">ABHA Linked</span>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Ref. Doctor</span>
              <span className="text-slate-800 font-semibold block">{record.doctor_name || 'Dr. Debashis Roy'}</span>
              <span className="text-[10px] text-slate-500 block">General Medicine / OPD</span>
            </div>

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Report Category</span>
              <span className="px-2 py-0.5 rounded font-bold text-[11px] bg-slate-200 text-slate-800 inline-block uppercase">
                {record.category.replace(/_/g, ' ')}
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">Specimen: Venous Blood / Scan</span>
            </div>
          </div>

          {/* Report Title */}
          <div className="border-l-4 border-dhanvantari-800 pl-3">
            <h3 className="text-base sm:text-lg font-black text-slate-900 tracking-tight">
              {record.title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Laboratory Procedure: Automated Clinical Biochemistry &amp; Analytical Screening (Simulated)
            </p>
          </div>

          {/* Test Parameters Table (for Lab Tests) */}
          {record.test_parameters && record.test_parameters.length > 0 && (
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-4">Test Parameter / Analyte</th>
                    <th className="py-2.5 px-4">Observed Value</th>
                    <th className="py-2.5 px-4">Biological Reference Range</th>
                    <th className="py-2.5 px-4">Unit</th>
                    <th className="py-2.5 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {record.test_parameters.map((param, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-4 font-semibold text-slate-900">{param.name}</td>
                      <td className="py-2.5 px-4 font-black text-slate-900 font-mono text-sm">
                        {param.result}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 font-mono">{param.reference_range}</td>
                      <td className="py-2.5 px-4 text-slate-500 font-mono">{param.unit || '—'}</td>
                      <td className="py-2.5 px-4 text-center">{getStatusBadge(param.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Radiological / Clinical Findings */}
          {record.findings && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Clinical / Imaging Observations &amp; Findings
              </span>
              <p className="text-xs text-slate-800 leading-relaxed font-sans">{record.findings}</p>
            </div>
          )}

          {/* Impression */}
          {record.impression && (
            <div className="p-4 rounded-2xl bg-tealMed-50/60 border border-tealMed-200 space-y-1">
              <span className="text-[10px] font-bold text-tealMed-900 uppercase tracking-wider block">
                Diagnostic Impression
              </span>
              <p className="text-xs font-bold text-slate-900 leading-relaxed font-sans">{record.impression}</p>
            </div>
          )}

          {/* Doctor Remarks & Notes */}
          {(record.notes || record.doctor_remarks) && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Consultant Physician Remarks &amp; Regimen
              </span>
              <p className="text-xs text-slate-700 leading-relaxed font-sans">
                {record.doctor_remarks || record.notes}
              </p>
            </div>
          )}

          {/* Simulated Signatures & Legal Disclaimer Footer */}
          <div className="border-t border-slate-200 pt-6 mt-8">
            <div className="flex flex-col sm:flex-row justify-between items-end gap-6 text-xs text-slate-500">
              <div className="max-w-md space-y-1 text-[11px] text-slate-400 leading-relaxed">
                <p>
                  <strong>Notice:</strong> This is a synthetic health document created strictly for technological demonstration and UI evaluation of the Dhanvantari Healthcare Platform.
                </p>
                <p>
                  Do not make clinical decisions, administer medications, or modify medical treatment based on this fictional demonstration dataset.
                </p>
              </div>

              <div className="text-right shrink-0">
                <div className="inline-block p-2 rounded-xl bg-slate-50 border border-slate-200 text-center mb-1">
                  <div className="font-mono text-[10px] text-slate-400">DIGITALLY AUTHORIZED (DEMO)</div>
                  <div className="font-serif italic font-bold text-slate-800 text-sm">
                    {record.doctor_name || 'Dr. Debashis Roy'}
                  </div>
                  <div className="text-[9px] text-slate-500 font-sans">Demonstration Diagnostic Panel</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-slate-500">
            Document ID: <strong className="font-mono">{record.id}</strong> &bull; Size: {record.file_size_kb || 420} KB
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-2 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white rounded-xl text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download Printable PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
