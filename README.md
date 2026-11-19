# DHANVANTARI — Complete Full-Stack Healthcare Platform
### *Healthcare for Every Distance*
**Find &bull; Access &bull; Care &bull; A Healthier Tomorrow**

---

## 🌟 Executive Summary

**DHANVANTARI** is a production-grade, full-stack digital healthcare network designed to bridge healthcare delivery across rural Primary Health Centres (PHCs), urban community poly-clinics, and major multi-speciality tertiary hospitals. 

It provides real-time facility and bed discovery, certified doctor scheduling, unique QR appointment tokens, ABDM-compliant health lockers, in-browser WebRTC tele-consultations, and rapid 1–2 km accident emergency coordination.

---

## 🎯 Key Capabilities & Architecture

### 1. Dedicated, Independent Portals
DHANVANTARI enforces strict role separation with independent dashboards, navigation, and permissions:

- **Patient Portal (`/patient`)**:
  - Live discovery of government hospitals, PHCs, CHCs, and private clinics.
  - Interactive Leaflet map with distance calculation (in meters/km).
  - Real-time free bed, ICU, oxygen, and ventilator availability indicators.
  - Doctor search with filter by specialisation, consultation fee, and OPD/video mode.
  - Appointment booking with unique ID generation (`DHANV-2026-XXXX`) and non-sensitive QR token passes.
  - Digital Health Locker with categorized document storage (Prescriptions, Lab Reports, Radiology) and ABDM sync.
  - Official PM-JAY Ayushman Bharat card snapshot and eligibility guidelines.
  - Direct Patient Confirmation for consultation cross-verification.

- **Doctor Portal (`/doctor`)**:
  - Medical Council Registration verification status badge.
  - In-person and online telemedicine slot calendar.
  - Patient consultation queue with patient symptoms and shared lab records.
  - One-click WebRTC Online Video Tele-Consultation waiting room.
  - Official Digital Prescription Authoring workflow with medicine dosages, instructions, dietary advice, and cryptographic signature hash.

- **Clinic Portal (`/clinic`)**:
  - **Method 1 (Web Dashboard)**: Hardware camera & barcode scanner interface to scan patient QR passes or manually search Appointment Codes to record check-ins.
  - **Method 2 (Clinic EMR REST API)**: Secure API Key authentication, webhook endpoints (`POST /api/v1/clinic/checkin`, `POST /api/v1/clinic/complete`), interactive API request simulator, and audit logs.
  - Live doctor queue and check-in status synchronization.

- **Hospital Portal (`/hospital`)**:
  - Real-time Bed & Critical Care Telemetry management: publish updated General, ICU, Oxygen, and Ventilator bed counts.
  - Mandatory data-freshness timestamps recorded with each update.
  - Department management (Emergency, Cardiology, Obstetrics, Pediatrics, Orthopedics, Nephrology).
  - 24x7 Emergency helpline desk coordination.

- **Super Admin Portal (`/admin`)**:
  - Platform oversight metrics across all healthcare participants.
  - Verification Queue: Review and approve/reject pending Doctor licenses, Clinic establishment permits, and Hospital registrations.
  - Cross-Verification Audit Trail: Independent verification comparing clinic check-in with patient confirmation.
  - Ingestion REST API logs monitor.

- **Emergency Portal (`/emergency`)**:
  - **No login required** for immediate public access.
  - High-visibility Emergency SOS trigger.
  - Real-time GPS location acquisition with manual address fallback.
  - Interactive Leaflet accident map plotting the incident location with a pulsing SOS beacon.
  - Configurable 1–2 km radius filter listing verified hospitals and clinics with exact Haversine distances.
  - One-click direct phone calling to Indian National Helplines:
    - **112** — National Emergency Response
    - **108** — Ambulance Emergency Service
    - **102** — Maternal & Transport Support
  - Direct GPS navigation directions launching Google Maps / navigation apps.

- **Online Video Consultation (`/consultation/[id]`)**:
  - Professional telemedicine room utilizing browser WebRTC `navigator.mediaDevices.getUserMedia`.
  - Live local camera mirror with mute/unmute microphone and video on/off toggles.
  - Doctor audio/video stream tile with diagnostic quality audio indicator.
  - In-call clinical chat drawer.
  - End-to-end encrypted session architecture with zero default recording.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router), React 19, TypeScript |
| **Styling & Theme** | Tailwind CSS with custom medical green (`#0f5132`) & teal (`#0d9488`) |
| **Icons** | Lucide React |
| **Mapping Engine** | Leaflet & OpenStreetMap (SSR safe with custom medical marker pins) |
| **Token Generation** | QRCode canvas generator (`qrcode`) & canvas-confetti |
| **Database** | PostgreSQL / Supabase with comprehensive 21+ tables, constraints & RLS |
| **Data Layer** | Universal Storage Manager (Supports both direct cloud Supabase and persistent client-side store) |
| **Telemedicine** | WebRTC MediaDevices video & audio stream API |

---

## 🗄️ Database Schema & Supabase Setup

The database schema is defined in `supabase/schema.sql` and seeded via `supabase/seed.sql`.

### Core Tables:
1. `users`: Authentication records, email, phone, role (`patient`, `doctor`, `clinic`, `hospital`, `admin`).
2. `patient_profiles`: ABHA IDs, PM-JAY IDs, address, emergency contact, allergies, chronic conditions.
3. `doctor_profiles`: Medical registration numbers, qualifications, specialisations, consultation fees.
4. `clinics`: Registration licenses, clinic types, GPS coordinates, consultation fees, API keys.
5. `hospitals`: Total beds, available beds, ICU beds, oxygen beds, ventilators, emergency phones, coordinates.
6. `departments`: Hospital departments (Emergency, Cardiology, Pediatrics, etc.).
7. `appointments`: Unique codes (`DHANV-2026-XXXX`), dates, times, modes, tokens, payment statuses.
8. `appointment_events`: Immutable audit trail for every state change.
9. `visit_verifications`: Dual verification records (separate clinic check-in vs patient confirmation).
10. `prescriptions`: Digital prescriptions, medications, dosages, digital signature hashes.
11. `medical_records`: Encrypted health locker records, file categories, doctor sharing scopes.
12. `emergency_requests`: Incident coordinates, timestamps, 112 dispatch references.
13. `api_integrations` & `api_event_logs`: REST webhook authentication keys and payload logs.

### Running Migrations on Supabase:
```bash
# Using Supabase CLI
supabase db push

# Or execute supabase/schema.sql and supabase/seed.sql in your Supabase SQL Editor
```

---

## 🚀 Running the Application Locally

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env.local
```

### 3. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Quick Demo Credentials (1-Click Login Active)

On the `/login` page, you can either enter credentials manually or click any **1-Click Demo Access** button:

| Role | Email | Password | Default Route |
|---|---|---|---|
| **Patient** | `patient.biplab@dhanvantari.in` | `patient@123` | `/patient` |
| **Doctor** | `doctor.ananya@dhanvantari.in` | `doctor@123` | `/doctor` |
| **Clinic** | `clinic@arogya.org` | `clinic@123` | `/clinic` |
| **Hospital** | `admin@agmc-hospital.gov.in` | `hospital@123` | `/hospital` |
| **Super Admin** | `admin@dhanvantari.gov.in` | `dhanvantari@admin2026` | `/admin` |
| **Emergency SOS** | *No credentials required* | *Public* | `/emergency` |

---

## 🧪 Testing Verification Checklist

- [x] **Registration**: Test `/register/patient`, `/register/doctor`, `/register/clinic`, `/register/hospital`.
- [x] **Verification Queue**: Log in as Super Admin (`/admin`), review pending doctor/clinic/hospital registrations, and click **Approve**.
- [x] **Facility Discovery**: Navigate to `/patient`, adjust the distance slider (2 km to 50 km), toggle "Free Beds Only", and inspect markers on the interactive Leaflet map.
- [x] **Appointment Booking**: Select a doctor, choose in-person or online mode, click "Confirm Appointment", observe confetti celebration, and inspect generated QR pass.
- [x] **Tele-Consultation**: Open `/consultation/[id]`, permit webcam access, test mic mute, video toggle, and in-call chat.
- [x] **Prescription Issuing**: Switch to `/doctor`, click "Write Prescription", add medicines and dosages, and issue signed prescription.
- [x] **Clinic Check-in**: Open `/clinic`, test Method 1 (manual code lookup) and Method 2 (REST API webhook simulator).
- [x] **Hospital Bed Publishing**: Open `/hospital`, update ICU and General bed numbers, click "Publish Verified Bed Counts", and observe the updated data-freshness timestamp.
- [x] **Emergency SOS**: Open `/emergency`, click the SOS beacon, verify the 1–2 km accident radius, check distances to nearby hospitals, and test dialing 112/108.
