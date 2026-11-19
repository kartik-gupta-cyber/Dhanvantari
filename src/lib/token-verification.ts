// ============================================================================
// DHANVANTARI PLATFORM — HASH-BASED APPOINTMENT VERIFICATION ENGINE
// Cryptographically secure, one-time patient check-in token system.
// Stores ONLY SHA-256 hashes in database. Never logs or stores raw tokens.
// ============================================================================

import crypto from 'crypto';
import { storage } from './storage.ts';
import type {
  AppointmentVerificationToken,
  TokenVerificationAuditLog,
  Appointment,
  AppointmentStatus,
} from '../types/index.ts';

// Alphanumeric alphabet without easily confused characters (excludes 0, O, 1, I)
const TOKEN_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Normalizes a verification token for consistent hashing
 * Strips out whitespace, dashes, and converts to uppercase
 */
export function normalizeToken(token: string): string {
  if (!token) return '';
  return token.trim().toUpperCase().replace(/[\s-]/g, '');
}

/**
 * Generates a cryptographically secure random verification token.
 * Formatted as DHANV-XXXX-XXXX for clear readability and QR compatibility.
 */
export function generateSecureRawToken(): string {
  const bytes = crypto.randomBytes(8);
  let part1 = '';
  let part2 = '';
  for (let i = 0; i < 4; i++) {
    part1 += TOKEN_ALPHABET[bytes[i] % TOKEN_ALPHABET.length];
  }
  for (let i = 4; i < 8; i++) {
    part2 += TOKEN_ALPHABET[bytes[i] % TOKEN_ALPHABET.length];
  }
  return `DHANV-${part1}-${part2}`;
}

/**
 * Generates SHA-256 cryptographic hash of a verification token.
 * Never store the plain token; only store this hash.
 */
export function hashVerificationToken(rawToken: string): string {
  const normalized = normalizeToken(rawToken);
  return crypto.createHash('sha256').update(normalized).digest('hex');
}

/**
 * Creates a safe preview of a token for audit logging without exposing secrets.
 * e.g. "DHANV-7842-K9X1" -> "DHANV-****-K9X1"
 */
export function maskTokenForAudit(rawToken: string): string {
  if (!rawToken || rawToken.length < 6) return '****';
  const clean = rawToken.trim().toUpperCase();
  const last4 = clean.slice(-4);
  return `DHANV-****-${last4}`;
}

// ----------------------------------------------------------------------------
// Rate Limiter: Tracks failed / repeated verification attempts per clinic or IP
// ----------------------------------------------------------------------------
const rateLimitStore = new Map<string, { count: number; firstAttempt: number }>();
const MAX_ATTEMPTS_PER_WINDOW = 10;
const RATE_WINDOW_MS = 60 * 1000; // 1 minute window

export function checkRateLimit(key: string): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now - record.firstAttempt > RATE_WINDOW_MS) {
    rateLimitStore.set(key, { count: 1, firstAttempt: now });
    return { allowed: true, remaining: MAX_ATTEMPTS_PER_WINDOW - 1 };
  }

  if (record.count >= MAX_ATTEMPTS_PER_WINDOW) {
    return { allowed: false, remaining: 0 };
  }

  record.count += 1;
  return { allowed: true, remaining: MAX_ATTEMPTS_PER_WINDOW - record.count };
}

export function resetRateLimit(key: string): void {
  rateLimitStore.delete(key);
}

// In-memory concurrency locks to prevent race-condition double consumption
const tokenProcessingLocks = new Set<string>();

// ----------------------------------------------------------------------------
// Issue Token: Creates and securely hashes a new one-time token for an appointment
// ----------------------------------------------------------------------------
export interface IssueTokenResult {
  success: boolean;
  rawToken: string;
  tokenRecord: Omit<AppointmentVerificationToken, 'token_hash'>;
  qrPayload: string;
}

export function issueVerificationToken(
  appointmentId: string,
  clinicId: string,
  createdFor: string,
  expiryHours: number = 24
): IssueTokenResult {
  const rawToken = generateSecureRawToken();
  const tokenHash = hashVerificationToken(rawToken);

  const now = new Date();
  const expiresAt = new Date(now.getTime() + expiryHours * 60 * 60 * 1000).toISOString();

  // Look up appointment code if exists
  const apt = storage.getAppointments().find(
    (a) => a.id === appointmentId || a.appointment_code === appointmentId
  );

  const tokenRecord: AppointmentVerificationToken = {
    id: `tok-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    appointment_id: apt ? apt.id : appointmentId,
    appointment_code: apt ? apt.appointment_code : appointmentId,
    clinic_id: clinicId,
    token_hash: tokenHash,
    expires_at: expiresAt,
    consumed_at: null,
    created_at: now.toISOString(),
    created_for: createdFor,
    token_status: 'active',
  };

  // Save hash to database/storage (Never stores rawToken)
  storage.saveVerificationToken(tokenRecord);

  // Return rawToken ONLY to patient caller for display/QR
  const { token_hash: _, ...safeRecord } = tokenRecord;
  return {
    success: true,
    rawToken,
    tokenRecord: safeRecord,
    qrPayload: `DHANV-TOKEN:${rawToken}`,
  };
}

/**
 * Gets active token record for a patient appointment.
 * If token was previously issued and is still active, patient can retrieve or re-issue.
 */
export function getOrCreatePatientToken(
  appointmentIdOrCode: string,
  patientName: string
): IssueTokenResult {
  const apt = storage.getAppointments().find(
    (a) => a.id === appointmentIdOrCode || a.appointment_code === appointmentIdOrCode
  );

  if (!apt) {
    throw new Error(`Appointment ${appointmentIdOrCode} not found`);
  }

  const clinicId = apt.clinic_id || apt.hospital_id || 'clin-001';

  // Check if an existing active token exists
  const existingTokens = storage.getVerificationTokens();
  const activeExisting = existingTokens.find(
    (t) => (t.appointment_id === apt.id || t.appointment_code === apt.appointment_code) && t.token_status === 'active'
  );

  // If active existing token has expired by timestamp, mark it expired
  if (activeExisting) {
    if (new Date(activeExisting.expires_at) < new Date()) {
      storage.updateVerificationToken(activeExisting.id, { token_status: 'expired' });
    }
  }

  // Issue fresh token
  return issueVerificationToken(apt.id, clinicId, patientName || apt.patient_name);
}

// ----------------------------------------------------------------------------
// Clinic Verification Workflow
// ----------------------------------------------------------------------------
export interface VerifyTokenParams {
  rawToken: string;
  clinicId: string;
  staffId: string;
  clientIp?: string;
}

export interface VerifyTokenResult {
  success: boolean;
  status: number;
  error?: string;
  message: string;
  appointment?: {
    id: string;
    appointment_code: string;
    patient_name: string;
    patient_phone?: string;
    doctor_name: string;
    appointment_date: string;
    appointment_time: string;
    status: AppointmentStatus;
    facility_name: string;
  };
  checked_in_at?: string;
  verified_by?: string;
}

export function verifyPatientAppointmentToken(params: VerifyTokenParams): VerifyTokenResult {
  const { rawToken, clinicId, staffId, clientIp } = params;
  const ipKey = clientIp || clinicId || 'anonymous';
  const serverTimestamp = new Date().toISOString();

  // 1. Authenticate Clinic Staff
  if (!staffId || typeof staffId !== 'string' || staffId.trim().length === 0) {
    storage.addTokenAuditLog({
      event_type: 'unauthenticated',
      clinic_id: clinicId,
      staff_id: 'UNKNOWN',
      token_preview: maskTokenForAudit(rawToken),
      reason: 'Staff ID missing or unauthenticated clinic session',
      timestamp: serverTimestamp,
      ip_address: clientIp,
    });
    return {
      success: false,
      status: 401,
      error: 'UNAUTHENTICATED_STAFF',
      message: 'Authentication failed: Authorised clinic staff identity is required for patient check-in.',
    };
  }

  // 2. Rate Limiting Check
  const rateCheck = checkRateLimit(ipKey);
  if (!rateCheck.allowed) {
    storage.addTokenAuditLog({
      event_type: 'rate_limited',
      clinic_id: clinicId,
      staff_id: staffId,
      token_preview: maskTokenForAudit(rawToken),
      reason: 'Too many repeated verification attempts; rate limit exceeded',
      timestamp: serverTimestamp,
      ip_address: clientIp,
    });
    return {
      success: false,
      status: 429,
      error: 'RATE_LIMIT_EXCEEDED',
      message: 'Rate limit exceeded: Too many token verification attempts. Please wait 60 seconds before retrying.',
    };
  }

  // 3. Token Format Validation
  // Allow format: DHANV-XXXX-XXXX or raw alphanumeric strings with at least 6 chars
  const cleanInput = (rawToken || '').replace(/^DHANV-TOKEN:/i, '').trim();
  const normalized = normalizeToken(cleanInput);

  if (!normalized || normalized.length < 6) {
    storage.addTokenAuditLog({
      event_type: 'invalid_token',
      clinic_id: clinicId,
      staff_id: staffId,
      token_preview: maskTokenForAudit(rawToken),
      reason: 'Token string is empty or invalid format',
      timestamp: serverTimestamp,
      ip_address: clientIp,
    });
    return {
      success: false,
      status: 400,
      error: 'INVALID_TOKEN_FORMAT',
      message: 'Invalid verification token format. Please enter a valid 8-character token (e.g. DHANV-7842-K9X1).',
    };
  }

  // 4. Securely Hash Submitted Token
  const tokenHash = hashVerificationToken(cleanInput);

  // Replay Attack & Concurrency Lock
  if (tokenProcessingLocks.has(tokenHash)) {
    storage.addTokenAuditLog({
      event_type: 'already_consumed',
      clinic_id: clinicId,
      staff_id: staffId,
      token_preview: maskTokenForAudit(cleanInput),
      reason: 'Simultaneous duplicate verification request detected',
      timestamp: serverTimestamp,
      ip_address: clientIp,
    });
    return {
      success: false,
      status: 409,
      error: 'CONCURRENT_REQUEST',
      message: 'Verification in progress: This token is currently being processed by another desk.',
    };
  }

  try {
    tokenProcessingLocks.add(tokenHash);

    // 5. Find Matching Active Verification Record by Token Hash
    const record = storage.findVerificationTokenByHash(tokenHash);
    if (!record) {
      storage.addTokenAuditLog({
        event_type: 'invalid_token',
        clinic_id: clinicId,
        staff_id: staffId,
        token_preview: maskTokenForAudit(cleanInput),
        reason: 'No token matching this cryptographic hash found in database',
        timestamp: serverTimestamp,
        ip_address: clientIp,
      });
      return {
        success: false,
        status: 404,
        error: 'TOKEN_NOT_FOUND',
        message: 'Invalid verification token: No matching appointment verification record found.',
      };
    }

    // 6. Confirm Appointment Belongs to Clinic
    if (record.clinic_id && clinicId && record.clinic_id !== clinicId) {
      storage.addTokenAuditLog({
        event_type: 'wrong_clinic',
        clinic_id: clinicId,
        staff_id: staffId,
        appointment_id: record.appointment_id,
        appointment_code: record.appointment_code,
        token_preview: maskTokenForAudit(cleanInput),
        reason: `Token is assigned to clinic ${record.clinic_id}, but submitted by clinic ${clinicId}`,
        timestamp: serverTimestamp,
        ip_address: clientIp,
      });
      return {
        success: false,
        status: 403,
        error: 'WRONG_CLINIC_MISMATCH',
        message: `Facility mismatch: This appointment verification code belongs to a different clinic/hospital (${record.clinic_id}).`,
      };
    }

    // 7. Check if Token Has Already Been Used / Consumed (One-Time Token Usage)
    if (record.token_status === 'consumed' || record.consumed_at) {
      storage.addTokenAuditLog({
        event_type: 'already_consumed',
        clinic_id: clinicId,
        staff_id: staffId,
        appointment_id: record.appointment_id,
        appointment_code: record.appointment_code,
        token_preview: maskTokenForAudit(cleanInput),
        reason: `Replay attack / duplicate attempt: Token already consumed at ${record.consumed_at}`,
        timestamp: serverTimestamp,
        ip_address: clientIp,
      });
      return {
        success: false,
        status: 409,
        error: 'TOKEN_ALREADY_CONSUMED',
        message: `Token already used: This verification code was already consumed on ${new Date(record.consumed_at!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
      };
    }

    // 8. Check Expiration
    const nowTime = new Date();
    const expiryTime = new Date(record.expires_at);
    if (record.token_status === 'expired' || nowTime > expiryTime) {
      storage.updateVerificationToken(record.id, { token_status: 'expired' });
      storage.addTokenAuditLog({
        event_type: 'expired_token',
        clinic_id: clinicId,
        staff_id: staffId,
        appointment_id: record.appointment_id,
        appointment_code: record.appointment_code,
        token_preview: maskTokenForAudit(cleanInput),
        reason: `Token expired at ${record.expires_at}`,
        timestamp: serverTimestamp,
        ip_address: clientIp,
      });
      return {
        success: false,
        status: 410,
        error: 'TOKEN_EXPIRED',
        message: 'Expired token: This verification token has passed its validity window. Please ask patient to regenerate.',
      };
    }

    // 9. Lookup Matching Appointment
    const apt = storage.getAppointments().find(
      (a) => a.id === record.appointment_id || a.appointment_code === record.appointment_code
    );

    if (!apt) {
      return {
        success: false,
        status: 404,
        error: 'APPOINTMENT_NOT_FOUND',
        message: 'Internal error: Referenced appointment record was not found.',
      };
    }

    if (apt.status === 'cancelled') {
      return {
        success: false,
        status: 400,
        error: 'APPOINTMENT_CANCELLED',
        message: 'Cannot check in: This appointment was cancelled.',
      };
    }

    // 10. Atomically Mark Token as Consumed
    storage.updateVerificationToken(record.id, {
      token_status: 'consumed',
      consumed_at: serverTimestamp,
      consumed_by_staff_id: staffId,
    });

    // 11. Update Appointment Status: Establish Clinic Check-in ONLY
    // Doctor confirmation and patient confirmation MUST remain separate events (Requirement 5)
    storage.updateAppointmentStatus(apt.id, 'clinic_checked_in', {
      clinic_verified: true,
    });

    // 12. Record Successful Verification Audit Log (NEVER logs raw token!)
    storage.addTokenAuditLog({
      event_type: 'verification_success',
      clinic_id: clinicId,
      staff_id: staffId,
      appointment_id: apt.id,
      appointment_code: apt.appointment_code,
      token_preview: maskTokenForAudit(cleanInput),
      reason: 'Token successfully matched cryptographic hash and consumed',
      timestamp: serverTimestamp,
      ip_address: clientIp,
    });

    return {
      success: true,
      status: 200,
      message: 'Patient appointment verified successfully. Clinic check-in confirmed.',
      appointment: {
        id: apt.id,
        appointment_code: apt.appointment_code,
        patient_name: apt.patient_name,
        patient_phone: apt.patient_phone,
        doctor_name: apt.doctor_name,
        appointment_date: apt.appointment_date,
        appointment_time: apt.appointment_time,
        status: 'clinic_checked_in',
        facility_name: apt.facility_name,
      },
      checked_in_at: serverTimestamp,
      verified_by: staffId,
    };
  } finally {
    tokenProcessingLocks.delete(tokenHash);
  }
}
