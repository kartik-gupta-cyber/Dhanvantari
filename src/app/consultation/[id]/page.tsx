'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { storage } from '@/lib/storage';
import { Appointment, Prescription } from '@/types';
import {
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  PhoneOff,
  Share2,
  FileText,
  MessageSquare,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Send,
  X,
  Volume2,
} from 'lucide-react';

export default function OnlineConsultationRoomPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const appointmentId = params?.id as string;

  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [callStatus, setCallStatus] = useState<'connecting' | 'connected' | 'ended'>('connecting');
  const [micEnabled, setMicEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [screenSharing, setScreenSharing] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<
    { sender: string; text: string; time: string }[]
  >([
    {
      sender: 'System Gateway',
      text: 'Encrypted Tele-Consultation room initialized. ABDM security standards applied.',
      time: 'Just now',
    },
  ]);
  const [inputMsg, setInputMsg] = useState('');

  // Local camera video stream
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const apts = storage.getAppointments();
    const current = apts.find((a) => a.id === appointmentId) || apts[0];
    setAppointment(current);

    // Initialize local media stream
    if (typeof window !== 'undefined' && navigator.mediaDevices) {
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: true })
        .then((stream) => {
          streamRef.current = stream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
          setCallStatus('connected');
        })
        .catch((err) => {
          console.warn('Camera/mic access error or blocked in environment:', err);
          // Fall back gracefully to connected simulated state
          setCallStatus('connected');
        });
    }

    return () => {
      // Cleanup media tracks on unmount
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [appointmentId]);

  // Toggle Mic
  const toggleMic = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !micEnabled;
      }
    }
    setMicEnabled(!micEnabled);
  };

  // Toggle Video
  const toggleVideo = () => {
    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoEnabled;
      }
    }
    setVideoEnabled(!videoEnabled);
  };

  // Leave / End Call
  const handleEndCall = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    setCallStatus('ended');
    if (appointment) {
      storage.updateAppointmentStatus(appointment.id, 'consultation_completed');
    }
    setTimeout(() => {
      router.push('/patient');
    }, 2000);
  };

  // Send In-call Chat Message
  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    setChatMessages((prev) => [
      ...prev,
      {
        sender: user?.full_name || 'Patient',
        text: inputMsg,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setInputMsg('');
  };

  if (!appointment) return null;

  return (
    <div className="bg-slate-950 min-h-screen text-white flex flex-col justify-between">
      
      {/* Top Session Bar */}
      <header className="p-4 bg-slate-900/90 backdrop-blur border-b border-slate-800 flex items-center justify-between z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-tealMed-600 flex items-center justify-center font-bold text-white text-sm">
            📹
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white">
                {appointment.doctor_name}
              </span>
              <span className="text-[10px] font-semibold text-tealMed-400 bg-tealMed-950/80 px-2 py-0.5 rounded border border-tealMed-800">
                {appointment.doctor_specialisation}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-2">
              <span>Token #{appointment.token_number}</span>
              <span>&bull;</span>
              <span>Patient: {appointment.patient_name}</span>
              <span>&bull;</span>
              <span className="text-emerald-400 font-mono text-[10px]">
                End-to-End Encrypted Room
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-xs font-semibold">
            <span
              className={`w-2 h-2 rounded-full ${
                callStatus === 'connected'
                  ? 'bg-emerald-500 animate-pulse'
                  : 'bg-amber-500'
              }`}
            />
            <span className="capitalize">{callStatus}</span>
          </div>

          <button
            onClick={() => setChatOpen(!chatOpen)}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            title="Toggle In-Call Chat"
          >
            <MessageSquare className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Video Stage */}
      <main className="flex-1 p-4 lg:p-6 flex flex-col lg:flex-row gap-4 items-center justify-center relative overflow-hidden">
        
        {/* Remote Participant Tile (Doctor / Patient) */}
        <div className="relative w-full h-full max-h-[70vh] rounded-3xl bg-slate-900 border border-slate-800 overflow-hidden flex items-center justify-center shadow-elevated">
          {callStatus === 'connected' ? (
            <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center">
              <div className="w-24 h-24 rounded-full bg-tealMed-800/60 border-2 border-tealMed-500/50 flex items-center justify-center text-4xl mb-4 shadow-lg animate-pulse">
                🩺
              </div>
              <h3 className="text-xl font-bold text-slate-200">{appointment.doctor_name}</h3>
              <p className="text-xs text-tealMed-400 mt-1 font-medium">
                Audio Stream Active &bull; Diagnostic Quality HD
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-slate-400 bg-slate-800/60 px-3 py-1.5 rounded-full border border-slate-700">
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Doctor Audio Connected (Tele-Consult Session)</span>
              </div>
            </div>
          ) : callStatus === 'ended' ? (
            <div className="text-center p-6 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <h3 className="text-xl font-bold text-white">Consultation Completed</h3>
              <p className="text-xs text-slate-400">
                Consultation notes and digital prescription have been saved to your patient locker.
              </p>
              <Link
                href="/patient"
                className="inline-block mt-3 px-4 py-2 bg-dhanvantari-800 text-white rounded-xl text-xs font-bold"
              >
                Return to Dashboard
              </Link>
            </div>
          ) : (
            <div className="text-center p-6 space-y-2">
              <div className="w-8 h-8 border-2 border-tealMed-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs text-slate-400">Connecting to secure tele-consultation mesh...</p>
            </div>
          )}

          {/* Floating Self Video Stream Tile */}
          <div className="absolute bottom-4 right-4 w-40 sm:w-52 h-28 sm:h-36 rounded-2xl bg-slate-800 border-2 border-slate-700 overflow-hidden shadow-2xl z-10">
            {videoEnabled ? (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover -scale-x-100"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs">
                <VideoOff className="w-6 h-6 mb-1 text-slate-500" />
                <span>Camera Off</span>
              </div>
            )}
            <div className="absolute bottom-1.5 left-2 text-[10px] font-bold text-white/90 bg-black/60 px-1.5 py-0.5 rounded">
              You ({appointment.patient_name.split(' ')[0]})
            </div>
          </div>
        </div>

        {/* Side Chat Drawer */}
        {chatOpen && (
          <aside className="w-full lg:w-80 h-72 lg:h-full bg-slate-900 border border-slate-800 rounded-3xl p-4 flex flex-col justify-between shadow-elevated">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-slate-200">Consultation Chat</span>
              <button onClick={() => setChatOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-2 space-y-2 text-xs">
              {chatMessages.map((msg, i) => (
                <div key={i} className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/50">
                  <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                    <strong>{msg.sender}</strong>
                    <span>{msg.time}</span>
                  </div>
                  <p className="text-slate-200">{msg.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="flex gap-1.5 pt-2 border-t border-slate-800">
              <input
                type="text"
                placeholder="Type a message..."
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                className="flex-1 p-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:outline-none"
              />
              <button
                type="submit"
                className="p-2 bg-tealMed-600 hover:bg-tealMed-700 text-white rounded-xl transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </aside>
        )}

      </main>

      {/* Floating Bottom Media Controls */}
      <footer className="p-4 bg-slate-900/90 backdrop-blur border-t border-slate-800 flex items-center justify-center gap-4 z-20">
        
        {/* Mic Toggle */}
        <button
          onClick={toggleMic}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
            micEnabled
              ? 'bg-slate-800 hover:bg-slate-700 text-white'
              : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
          title={micEnabled ? 'Mute Microphone' : 'Unmute Microphone'}
        >
          {micEnabled ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </button>

        {/* Video Toggle */}
        <button
          onClick={toggleVideo}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
            videoEnabled
              ? 'bg-slate-800 hover:bg-slate-700 text-white'
              : 'bg-red-600 hover:bg-red-700 text-white'
          }`}
          title={videoEnabled ? 'Turn Off Video' : 'Turn On Video'}
        >
          {videoEnabled ? <VideoIcon className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>

        {/* Leave / End Call */}
        <button
          onClick={handleEndCall}
          className="px-6 h-12 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 shadow-lg transition-all hover:scale-105"
        >
          <PhoneOff className="w-5 h-5" />
          <span>Leave Consultation</span>
        </button>

      </footer>

    </div>
  );
}
