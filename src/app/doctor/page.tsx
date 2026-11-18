'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { storage } from '@/lib/storage';
import {
  DoctorProfile,
  Appointment,
  Prescription,
  MedicalRecord,
  PrescriptionMedicine,
} from '@/types';
import {
  Stethoscope,
  Calendar,
  Clock,
  Video,
  FileText,
  UserCheck,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Trash2,
  Send,
  X,
  Search,
} from 'lucide-react';

export default function DoctorPortalPage() {
  const router = useRouter();
  const { user, role, doctorProfile } = useAuth();

  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [patientRecords, setPatientRecords] = useState<MedicalRecord[]>([]);

  // Prescription Modal State
  const [rxModalOpen, setRxModalOpen] = useState(false);
  const [selectedAptForRx, setSelectedAptForRx] = useState<Appointment | null>(null);
  const [rxDiagnosis, setRxDiagnosis] = useState('');
  const [rxNotes, setRxNotes] = useState('');
  const [rxMedicines, setRxMedicines] = useState<PrescriptionMedicine[]>([
    {
      name: 'Tab. Paracetamol 650 mg',
      dosage: '650 mg',
      frequency: '1-0-1 (Twice daily after meals)',
      duration: '5 Days',
      instructions: 'Take when fever > 100°F',
    },
  ]);
  const [rxLabTests, setRxLabTests] = useState('Complete Blood Count (CBC)');
  const [rxAdvice, setRxAdvice] = useState('Adequate hydration, warm water gargles, 7-8 hours sleep.');
  const [rxFollowUp, setRxFollowUp] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  );

  const loadData = () => {
    const docs = storage.getDoctors();
    const currentDoc =
      docs.find((d) => d.user_id === user?.id || d.email === user?.email) || docs[0];
    setDoctor(currentDoc);

    const allApts = storage.getAppointments();
    setAppointments(allApts);

    const allRx = storage.getPrescriptions();
    setPrescriptions(allRx);

    const allRecs = storage.getMedicalRecords();
    setPatientRecords(allRecs);
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // Add / Remove medicine in prescription form
  const handleAddMedicine = () => {
    setRxMedicines((prev) => [
      ...prev,
      {
        name: '',
        dosage: '',
        frequency: '1-0-1',
        duration: '5 Days',
        instructions: 'After meals',
      },
    ]);
  };

  const handleRemoveMedicine = (index: number) => {
    setRxMedicines((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (
    index: number,
    field: keyof PrescriptionMedicine,
    value: string
  ) => {
    setRxMedicines((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // Submit Prescription
  const handleIssuePrescription = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAptForRx || !doctor) return;

    storage.createPrescription({
      appointment_id: selectedAptForRx.id,
      doctor_id: doctor.id,
      doctor_name: doctor.full_name,
      patient_id: selectedAptForRx.patient_id,
      patient_name: selectedAptForRx.patient_name,
      diagnosis: rxDiagnosis || 'General Clinical Evaluation',
      clinical_notes: rxNotes,
      medicines: rxMedicines.filter((m) => m.name.trim() !== ''),
      lab_tests_recommended: rxLabTests ? rxLabTests.split(',').map((t) => t.trim()) : [],
      diet_lifestyle_advice: rxAdvice,
      follow_up_date: rxFollowUp,
    });

    loadData();
    setRxModalOpen(false);
    alert('Digital Prescription successfully signed and issued to patient!');
  };

  const openPrescriptionModal = (apt: Appointment) => {
    setSelectedAptForRx(apt);
    setRxDiagnosis(apt.symptoms || '');
    setRxModalOpen(true);
  };

  if (!doctor) return null;

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Verification Status Banner if Pending */}
        {doctor.verification_status === 'pending' && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs sm:text-sm flex items-start gap-3 shadow-sm">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="font-bold block mb-0.5">Application Pending State Council Verification</strong>
              <span>
                Your doctor registration (Reg No: <span className="font-mono font-bold">{doctor.medical_registration_number}</span>) is awaiting review by the Super Admin health panel. You can manage internal consultation templates while verification is in progress.
              </span>
            </div>
          </div>
        )}

        {/* Doctor Profile Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-soft border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-tealMed-800 text-white font-black flex items-center justify-center text-xl shadow-md shrink-0">
              {doctor.full_name.substring(4, 6).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                  {doctor.full_name}
                </h1>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full capitalize ${
                    doctor.verification_status === 'verified'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  ● {doctor.verification_status}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2">
                <span>{doctor.specialisation}</span>
                <span>&bull;</span>
                <span className="font-mono text-[11px]">NMC Reg: {doctor.medical_registration_number}</span>
                <span>&bull;</span>
                <span>{doctor.qualification}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="bg-tealMed-50 border border-tealMed-200 rounded-2xl px-4 py-2.5 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 block">Experience</span>
              <span className="text-lg font-black text-tealMed-900">{doctor.experience_years} Years</span>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-2.5 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">OPD Fee</span>
              <span className="text-lg font-black text-emerald-900">₹{doctor.consultation_fee}</span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-left">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-700 block">Online Fee</span>
              <span className="text-lg font-black text-slate-900">₹{doctor.online_consultation_fee}</span>
            </div>
          </div>
        </div>

        {/* Workspace Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Scheduled Appointments & Actions */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-black text-slate-900 tracking-tight">
                    Patient Consultation Queue
                  </h2>
                  <p className="text-xs text-slate-500">
                    Review upcoming appointments, initiate video calls, and author authorized prescriptions.
                  </p>
                </div>
                <span className="text-xs font-bold text-dhanvantari-800 bg-emerald-50 px-2.5 py-1 rounded-lg">
                  {appointments.length} Consultations
                </span>
              </div>

              <div className="space-y-4">
                {appointments.map((apt) => (
                  <div
                    key={apt.id}
                    className="p-5 rounded-2xl border border-slate-200 hover:border-tealMed-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          {apt.appointment_code}
                        </span>
                        <span className="text-xs font-bold text-tealMed-800">
                          Token #{apt.token_number}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                            apt.status === 'cross_verified'
                              ? 'bg-emerald-100 text-emerald-800'
                              : apt.status === 'consultation_completed'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {apt.status.replace('_', ' ')}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900">{apt.patient_name}</h3>
                      <p className="text-xs text-slate-500">
                        {apt.appointment_date} at {apt.appointment_time} &bull; Mode:{' '}
                        <span className="font-semibold capitalize text-slate-700">{apt.mode}</span>
                      </p>
                      {apt.symptoms && (
                        <p className="text-xs text-slate-600 mt-1 italic">
                          "{apt.symptoms}"
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Video Consultation launcher */}
                      {apt.mode === 'online' && (
                        <Link
                          href={`/consultation/${apt.id}`}
                          className="px-3 py-2 bg-tealMed-600 hover:bg-tealMed-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-colors"
                        >
                          <Video className="w-4 h-4" />
                          Join Video
                        </Link>
                      )}

                      {/* Author Prescription Button */}
                      <button
                        onClick={() => openPrescriptionModal(apt)}
                        className="px-3.5 py-2 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5 transition-colors"
                      >
                        <FileText className="w-4 h-4" />
                        Write Prescription
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Issued Prescriptions History */}
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200">
              <h2 className="text-lg font-black text-slate-900 tracking-tight mb-4">
                Recently Authorized Prescriptions ({prescriptions.length})
              </h2>
              <div className="space-y-3">
                {prescriptions.map((rx) => (
                  <div key={rx.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-800">{rx.patient_name}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{rx.issued_at.split('T')[0]}</span>
                    </div>
                    <div className="text-slate-600 font-medium">Diagnosis: {rx.diagnosis}</div>
                    <div className="text-slate-500 mt-1">
                      Medicines: {rx.medicines.map((m) => m.name).join(', ')}
                    </div>
                    <div className="mt-2 text-[10px] font-mono text-emerald-800">
                      Digital Hash: {rx.digital_signature_hash}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Shared Patient Documents & Schedule */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Patient Shared Documents */}
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200">
              <h2 className="text-base font-black text-slate-900 tracking-tight mb-2">
                Shared Patient Records
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Clinical test reports shared by patients prior to consultation.
              </p>

              <div className="space-y-3">
                {patientRecords.map((rec) => (
                  <div key={rec.id} className="p-3 rounded-xl border border-slate-200 text-xs hover:bg-slate-50">
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-slate-800">{rec.title}</span>
                      <span className="text-[10px] text-slate-400">{rec.record_date}</span>
                    </div>
                    <span className="text-[10px] text-tealMed-700 capitalize block mt-0.5">
                      {rec.category.replace('_', ' ')}
                    </span>
                    <button
                      onClick={() => alert(`Reviewing shared document: ${rec.title}`)}
                      className="mt-2 text-[11px] font-bold text-dhanvantari-800 hover:text-emerald-700"
                    >
                      View Report ↗
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Availability Settings Widget */}
            <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-200">
              <h2 className="text-base font-black text-slate-900 tracking-tight mb-2">
                Clinical Schedule
              </h2>
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex justify-between p-2 rounded-lg bg-slate-50">
                  <span>Monday – Friday:</span>
                  <span className="font-bold text-slate-900">09:00 AM – 01:00 PM (OPD)</span>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-slate-50">
                  <span>Evening Telemedicine:</span>
                  <span className="font-bold text-tealMed-700">05:00 PM – 08:00 PM (Video)</span>
                </div>
                <div className="flex justify-between p-2 rounded-lg bg-slate-50">
                  <span>Saturday:</span>
                  <span className="font-bold text-slate-900">10:00 AM – 02:00 PM</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* PRESCRIPTION WRITER MODAL */}
      {rxModalOpen && selectedAptForRx && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-elevated border border-slate-200 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setRxModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-100 pb-3 mb-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-tealMed-700 block">
                Official Digital Prescription
              </span>
              <h3 className="text-xl font-black text-slate-900">
                Patient: {selectedAptForRx.patient_name}
              </h3>
              <p className="text-xs text-slate-500">
                Appointment Code: {selectedAptForRx.appointment_code} &bull; Doctor: {doctor.full_name}
              </p>
            </div>

            <form onSubmit={handleIssuePrescription} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Clinical Diagnosis *</label>
                <input
                  type="text"
                  required
                  value={rxDiagnosis}
                  onChange={(e) => setRxDiagnosis(e.target.value)}
                  placeholder="e.g., Acute Viral Bronchitis, Essential Hypertension"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Clinical Findings / Notes</label>
                <textarea
                  rows={2}
                  value={rxNotes}
                  onChange={(e) => setRxNotes(e.target.value)}
                  placeholder="Pulse regular, Chest clear, BP 120/80 mmHg"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                />
              </div>

              {/* Medicines List */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-slate-700">Prescribed Medications</label>
                  <button
                    type="button"
                    onClick={handleAddMedicine}
                    className="text-xs font-bold text-tealMed-700 hover:text-tealMed-800 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Medicine
                  </button>
                </div>

                <div className="space-y-2">
                  {rxMedicines.map((med, index) => (
                    <div key={index} className="grid grid-cols-12 gap-2 p-2 bg-slate-50 rounded-xl border border-slate-200 text-xs items-center">
                      <div className="col-span-5">
                        <input
                          type="text"
                          required
                          placeholder="Medicine name & dosage"
                          value={med.name}
                          onChange={(e) => handleMedicineChange(index, 'name', e.target.value)}
                          className="w-full p-1.5 border rounded-lg bg-white"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="text"
                          placeholder="Freq (e.g. 1-0-1)"
                          value={med.frequency}
                          onChange={(e) => handleMedicineChange(index, 'frequency', e.target.value)}
                          className="w-full p-1.5 border rounded-lg bg-white"
                        />
                      </div>
                      <div className="col-span-3">
                        <input
                          type="text"
                          placeholder="Duration (5 Days)"
                          value={med.duration}
                          onChange={(e) => handleMedicineChange(index, 'duration', e.target.value)}
                          className="w-full p-1.5 border rounded-lg bg-white"
                        />
                      </div>
                      <div className="col-span-1 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveMedicine(index)}
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended Lab Tests */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Recommended Diagnostic / Lab Tests</label>
                <input
                  type="text"
                  value={rxLabTests}
                  onChange={(e) => setRxLabTests(e.target.value)}
                  placeholder="e.g., Serum Electrolytes, Lipid Profile"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                />
              </div>

              {/* Advice */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Dietary &amp; Lifestyle Advice</label>
                <input
                  type="text"
                  value={rxAdvice}
                  onChange={(e) => setRxAdvice(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                />
              </div>

              {/* Follow up date */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Follow-up Date</label>
                <input
                  type="date"
                  value={rxFollowUp}
                  onChange={(e) => setRxFollowUp(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-tealMed-600"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-dhanvantari-800 hover:bg-dhanvantari-900 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 mt-4"
              >
                <Send className="w-4 h-4" /> Sign &amp; Issue Digital Prescription
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
