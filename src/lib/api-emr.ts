// ============================================================================
// DHANVANTARI PLATFORM — EMR / HMIS WEBHOOK & INTEGRATION ENGINE
// Shared backend validation, authentication, idempotency, and audit logging
// ============================================================================

import type { Clinic, Hospital, Appointment, IntegrationLog } from '../types';
import { storage } from './storage.ts';






export interface WebhookAuthResult {
  success: boolean;
  clinic?: Clinic;
  hospital?: Hospital;
  status: number;
  error?: string;
  message?: string;
}

export interface WebhookProcessResult<T = any> {
  success: boolean;
  status: number;
  event_id?: string;
  event_type?: string;
  message?: string;
  error?: string;
  data?: T;
  received_at?: string;
  processed_at?: string;
  idempotent_replay?: boolean;
}

/**
 * Mask API secret keys so they are never exposed in logs, API responses, or browser code.
 * Example: 'dhanv_live_sanjeevani_89a7f32bc0' -> 'dhanv_live_••••••••••••2bc0'
 */
export function maskSecretKey(key?: string): string {
  if (!key) return '••••••••••••••••';
  const trimmed = key.trim();
  if (trimmed.length <= 10) {
    return '••••••••••••';
  }
  const prefix = trimmed.substring(0, Math.min(10, Math.floor(trimmed.length / 3)));
  const suffix = trimmed.substring(trimmed.length - 4);
  return `${prefix}••••••••••••${suffix}`;
}

/**
 * Authenticates inbound API requests using Bearer token or x-api-key header.
 * Validates against active, verified clinics in storage.
 */
export function authenticateClinicRequest(
  headers: Headers | Record<string, string | null | undefined>
): WebhookAuthResult {
  const getHeader = (name: string): string | null => {
    if (typeof (headers as Headers).get === 'function') {
      return (headers as Headers).get(name);
    }
    const val = (headers as Record<string, string | null | undefined>)[name] ||
      (headers as Record<string, string | null | undefined>)[name.toLowerCase()];
    return val || null;
  };

  const authHeader = getHeader('authorization');
  const xApiKey = getHeader('x-api-key');
  let providedKey: string | null = null;

  if (xApiKey && xApiKey.trim()) {
    providedKey = xApiKey.trim();
  } else if (authHeader && authHeader.startsWith('Bearer ')) {
    providedKey = authHeader.substring(7).trim();
  }

  if (!providedKey) {
    return {
      success: false,
      status: 401,
      error: 'UNAUTHORIZED',
      message: 'Missing API key. Provide Bearer token in Authorization header or x-api-key header.',
    };
  }

  const clinics = storage.getClinics();
  const matchedClinic = clinics.find(
    (c) => c.api_key && c.api_key.trim() === providedKey
  );

  if (!matchedClinic) {
    return {
      success: false,
      status: 401,
      error: 'UNAUTHORIZED',
      message: 'Invalid API key or clinic integration not registered in Dhanvantari Health Network.',
    };
  }

  if (matchedClinic.api_enabled === false) {
    return {
      success: false,
      status: 403,
      error: 'INTEGRATION_DISABLED',
      message: 'EMR API integration is currently disabled for this clinic.',
    };
  }

  return {
    success: true,
    status: 200,
    clinic: matchedClinic,
  };
}

/**
 * Authenticates hospital HMIS requests using Bearer token or x-api-key.
 */
export function authenticateHospitalRequest(
  headers: Headers | Record<string, string | null | undefined>
): WebhookAuthResult {
  const getHeader = (name: string): string | null => {
    if (typeof (headers as Headers).get === 'function') {
      return (headers as Headers).get(name);
    }
    const val = (headers as Record<string, string | null | undefined>)[name] ||
      (headers as Record<string, string | null | undefined>)[name.toLowerCase()];
    return val || null;
  };

  const authHeader = getHeader('authorization');
  const xApiKey = getHeader('x-api-key');
  let providedKey: string | null = null;

  if (xApiKey && xApiKey.trim()) {
    providedKey = xApiKey.trim();
  } else if (authHeader && authHeader.startsWith('Bearer ')) {
    providedKey = authHeader.substring(7).trim();
  }

  if (!providedKey) {
    return {
      success: false,
      status: 401,
      error: 'UNAUTHORIZED',
      message: 'Missing hospital API key. Provide Bearer token or x-api-key header.',
    };
  }

  const hospitals = storage.getHospitals();
  const matchedHospital = hospitals.find(
    (h) => h.api_key && h.api_key.trim() === providedKey
  );

  if (!matchedHospital) {
    return {
      success: false,
      status: 401,
      error: 'UNAUTHORIZED',
      message: 'Invalid hospital API key or HMIS integration not registered.',
    };
  }

  return {
    success: true,
    status: 200,
    hospital: matchedHospital,
  };
}

/**
 * Validates check-in payload fields.
 */
export function validateCheckinPayload(body: any): { valid: boolean; error?: string } {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body must be a valid JSON object.' };
  }
  if (!body.appointment_code || typeof body.appointment_code !== 'string' || !body.appointment_code.trim()) {
    return { valid: false, error: 'Field `appointment_code` is required and must be a non-empty string.' };
  }
  return { valid: true };
}

/**
 * Validates visit-completed payload fields.
 */
export function validateVisitCompletedPayload(body: any): { valid: boolean; error?: string } {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body must be a valid JSON object.' };
  }
  if (!body.appointment_code || typeof body.appointment_code !== 'string' || !body.appointment_code.trim()) {
    return { valid: false, error: 'Field `appointment_code` is required and must be a non-empty string.' };
  }
  return { valid: true };
}

/**
 * Core business engine to process POST /api/v1/clinic/checkin.
 */
export function executeClinicCheckin(
  clinic: Clinic,
  payload: any,
  rawHeaders?: Headers | Record<string, string | null | undefined>
): WebhookProcessResult {
  const receivedAt = new Date().toISOString();
  const eventId = payload.event_id || `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const idempotencyKey = payload.idempotency_key || payload.event_id;

  // 1. Validate payload
  const validation = validateCheckinPayload(payload);
  if (!validation.valid) {
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: payload?.appointment_code || 'UNKNOWN',
      event_type: 'clinic.checkin',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'failed',
      http_status: 400,
      error_message: validation.error,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 400,
      event_id: eventId,
      error: 'BAD_REQUEST',
      message: validation.error,
    };
  }

  const aptCode = payload.appointment_code.trim().toUpperCase();

  // 2. Idempotency Check
  if (idempotencyKey && storage.isEventProcessed(idempotencyKey)) {
    const errorMsg = `Duplicate event: Event ID/idempotency key '${idempotencyKey}' has already been processed.`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: 'clinic.checkin',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'duplicate',
      http_status: 409,
      error_message: errorMsg,
      idempotency_key: idempotencyKey,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 409,
      event_id: eventId,
      error: 'DUPLICATE_EVENT',
      message: errorMsg,
    };
  }

  // 3. Find appointment in registry
  const appointments = storage.getAppointments();
  const apt = appointments.find(
    (a) => a.appointment_code.toUpperCase() === aptCode || a.qr_code_hash.toUpperCase() === aptCode
  );

  if (!apt) {
    const errorMsg = `Appointment code '${aptCode}' not found in Dhanvantari registry.`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: 'clinic.checkin',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'failed',
      http_status: 404,
      error_message: errorMsg,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 404,
      event_id: eventId,
      error: 'APPOINTMENT_NOT_FOUND',
      message: errorMsg,
    };
  }

  // 4. Appointment-to-Clinic Matching
  if (apt.clinic_id && apt.clinic_id !== clinic.id) {
    const errorMsg = `Wrong Clinic: Appointment '${aptCode}' belongs to '${apt.facility_name}' (${apt.clinic_id}), not '${clinic.name}' (${clinic.id}). Access forbidden.`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: 'clinic.checkin',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'failed',
      http_status: 403,
      error_message: errorMsg,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 403,
      event_id: eventId,
      error: 'WRONG_CLINIC',
      message: errorMsg,
    };
  }

  // 5. Cancelled check
  if (apt.status === 'cancelled') {
    const errorMsg = `Cannot process check-in: Appointment '${aptCode}' has been cancelled.`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: 'clinic.checkin',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'failed',
      http_status: 400,
      error_message: errorMsg,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 400,
      event_id: eventId,
      error: 'APPOINTMENT_CANCELLED',
      message: errorMsg,
    };
  }

  // 6. Expired check
  if (apt.is_expired) {
    const errorMsg = `Cannot process check-in: Appointment '${aptCode}' has expired.`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: 'clinic.checkin',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'failed',
      http_status: 400,
      error_message: errorMsg,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 400,
      event_id: eventId,
      error: 'APPOINTMENT_EXPIRED',
      message: errorMsg,
    };
  }

  // Check if date is in the past without checkin
  if (apt.appointment_date) {
    const aptDate = new Date(apt.appointment_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // If appointment is older than 2 days in the past and still pending
    if (aptDate.getTime() < today.getTime() - 2 * 86400000 && apt.status === 'confirmed') {
      const errorMsg = `Cannot process check-in: Appointment '${aptCode}' scheduled for ${apt.appointment_date} has expired.`;
      storage.addIntegrationLog({
        event_id: eventId,
        appointment_code: aptCode,
        event_type: 'clinic.checkin',
        facility_id: clinic.id,
        facility_name: clinic.name,
        received_at: receivedAt,
        status: 'failed',
        http_status: 400,
        error_message: errorMsg,
        client_name: clinic.name,
      });
      return {
        success: false,
        status: 400,
        event_id: eventId,
        error: 'APPOINTMENT_EXPIRED',
        message: errorMsg,
      };
    }
  }

  // 7. Already Checked-in check
  if (apt.status === 'clinic_checked_in' || apt.clinic_verified === true) {
    const errorMsg = `Appointment '${aptCode}' is already checked in at the clinic desk (verified at ${apt.clinic_verified_at || 'earlier'}).`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: 'clinic.checkin',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'duplicate',
      http_status: 409,
      error_message: errorMsg,
      idempotency_key: idempotencyKey,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 409,
      event_id: eventId,
      error: 'ALREADY_CHECKED_IN',
      message: errorMsg,
    };
  }

  // 8. Execute Clinic Check-in
  // Note: Only clinic_verified is updated. doctor_confirmed remains separate.
  const updated = storage.updateAppointmentStatus(apt.id, 'clinic_checked_in', {
    clinic_verified: true,
  });

  // Record idempotency
  if (idempotencyKey) {
    storage.recordProcessedEvent(idempotencyKey, {
      event_type: 'clinic.checkin',
      appointment_code: aptCode,
      facility_id: clinic.id,
      timestamp: receivedAt,
    });
  }

  // Record successful integration log
  storage.addIntegrationLog({
    event_id: eventId,
    appointment_code: aptCode,
    event_type: 'clinic.checkin',
    facility_id: clinic.id,
    facility_name: clinic.name,
    received_at: receivedAt,
    status: 'success',
    http_status: 200,
    idempotency_key: idempotencyKey,
    client_name: clinic.name,
  });

  return {
    success: true,
    status: 200,
    event_id: eventId,
    event_type: 'clinic.checkin',
    message: 'Patient check-in recorded successfully at clinic reception desk.',
    received_at: receivedAt,
    processed_at: new Date().toISOString(),
    data: {
      appointment_code: updated?.appointment_code,
      patient_name: updated?.patient_name,
      doctor_name: updated?.doctor_name,
      facility_name: updated?.facility_name,
      status: updated?.status,
      clinic_verified: updated?.clinic_verified,
      clinic_verified_at: updated?.clinic_verified_at,
      doctor_confirmed: !!updated?.doctor_confirmed,
      patient_confirmed: !!updated?.patient_confirmed,
      is_cross_verified: updated?.status === 'cross_verified',
    },
  };
}

/**
 * Core business engine to process POST /api/v1/clinic/visit-completed.
 */
export function executeClinicVisitCompleted(
  clinic: Clinic,
  payload: any,
  rawHeaders?: Headers | Record<string, string | null | undefined>
): WebhookProcessResult {
  const receivedAt = new Date().toISOString();
  const eventId = payload.event_id || `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const idempotencyKey = payload.idempotency_key || payload.event_id;

  // 1. Validate payload
  const validation = validateVisitCompletedPayload(payload);
  if (!validation.valid) {
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: payload?.appointment_code || 'UNKNOWN',
      event_type: 'clinic.visit-completed',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'failed',
      http_status: 400,
      error_message: validation.error,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 400,
      event_id: eventId,
      error: 'BAD_REQUEST',
      message: validation.error,
    };
  }

  const aptCode = payload.appointment_code.trim().toUpperCase();

  // 2. Idempotency Check
  if (idempotencyKey && storage.isEventProcessed(idempotencyKey)) {
    const errorMsg = `Duplicate event: Event ID/idempotency key '${idempotencyKey}' has already been processed.`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: 'clinic.visit-completed',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'duplicate',
      http_status: 409,
      error_message: errorMsg,
      idempotency_key: idempotencyKey,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 409,
      event_id: eventId,
      error: 'DUPLICATE_EVENT',
      message: errorMsg,
    };
  }

  // 3. Find appointment in registry
  const appointments = storage.getAppointments();
  const apt = appointments.find(
    (a) => a.appointment_code.toUpperCase() === aptCode || a.qr_code_hash.toUpperCase() === aptCode
  );

  if (!apt) {
    const errorMsg = `Appointment code '${aptCode}' not found in Dhanvantari registry.`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: 'clinic.visit-completed',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'failed',
      http_status: 404,
      error_message: errorMsg,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 404,
      event_id: eventId,
      error: 'APPOINTMENT_NOT_FOUND',
      message: errorMsg,
    };
  }

  // 4. Appointment-to-Clinic Matching
  if (apt.clinic_id && apt.clinic_id !== clinic.id) {
    const errorMsg = `Wrong Clinic: Appointment '${aptCode}' belongs to '${apt.facility_name}' (${apt.clinic_id}), not '${clinic.name}' (${clinic.id}). Access forbidden.`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: 'clinic.visit-completed',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'failed',
      http_status: 403,
      error_message: errorMsg,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 403,
      event_id: eventId,
      error: 'WRONG_CLINIC',
      message: errorMsg,
    };
  }

  // 5. Cancelled check
  if (apt.status === 'cancelled') {
    const errorMsg = `Cannot complete visit: Appointment '${aptCode}' has been cancelled.`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: 'clinic.visit-completed',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'failed',
      http_status: 400,
      error_message: errorMsg,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 400,
      event_id: eventId,
      error: 'APPOINTMENT_CANCELLED',
      message: errorMsg,
    };
  }

  // 6. Expired check
  if (apt.is_expired) {
    const errorMsg = `Cannot complete visit: Appointment '${aptCode}' has expired.`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: 'clinic.visit-completed',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'failed',
      http_status: 400,
      error_message: errorMsg,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 400,
      event_id: eventId,
      error: 'APPOINTMENT_EXPIRED',
      message: errorMsg,
    };
  }

  // 7. Check if already completed
  if (apt.status === 'consultation_completed' || apt.status === 'cross_verified' || apt.doctor_confirmed === true) {
    const errorMsg = `Visit for appointment '${aptCode}' is already completed (status: ${apt.status}).`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: 'clinic.visit-completed',
      facility_id: clinic.id,
      facility_name: clinic.name,
      received_at: receivedAt,
      status: 'duplicate',
      http_status: 409,
      error_message: errorMsg,
      idempotency_key: idempotencyKey,
      client_name: clinic.name,
    });
    return {
      success: false,
      status: 409,
      event_id: eventId,
      error: 'ALREADY_COMPLETED',
      message: errorMsg,
    };
  }

  // 8. Execute Visit Completion
  // Requirement 7 & 8: Doctor confirmation is recorded independently.
  // Cross-verification triggers ONLY when clinic_verified && doctor_confirmed && patient_confirmed!
  const updated = storage.updateAppointmentStatus(apt.id, 'consultation_completed', {
    doctor_confirmed: true,
  });

  // Record idempotency
  if (idempotencyKey) {
    storage.recordProcessedEvent(idempotencyKey, {
      event_type: 'clinic.visit-completed',
      appointment_code: aptCode,
      facility_id: clinic.id,
      timestamp: receivedAt,
    });
  }

  // Record integration log
  storage.addIntegrationLog({
    event_id: eventId,
    appointment_code: aptCode,
    event_type: 'clinic.visit-completed',
    facility_id: clinic.id,
    facility_name: clinic.name,
    received_at: receivedAt,
    status: 'success',
    http_status: 200,
    idempotency_key: idempotencyKey,
    client_name: clinic.name,
  });

  return {
    success: true,
    status: 200,
    event_id: eventId,
    event_type: 'clinic.visit-completed',
    message: 'Doctor consultation & clinic visit completed successfully.',
    received_at: receivedAt,
    processed_at: new Date().toISOString(),
    data: {
      appointment_code: updated?.appointment_code,
      patient_name: updated?.patient_name,
      doctor_name: updated?.doctor_name,
      facility_name: updated?.facility_name,
      status: updated?.status,
      clinic_verified: !!updated?.clinic_verified,
      clinic_verified_at: updated?.clinic_verified_at,
      doctor_confirmed: updated?.doctor_confirmed,
      doctor_confirmed_at: updated?.doctor_confirmed_at,
      patient_confirmed: !!updated?.patient_confirmed,
      is_cross_verified: updated?.status === 'cross_verified',
    },
  };
}

/**
 * Core business engine to process POST /api/v1/clinic/test-connection.
 */
export function executeClinicTestConnection(
  clinic: Clinic,
  payload?: any
): WebhookProcessResult {
  const receivedAt = new Date().toISOString();
  const eventId = `evt_test_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  storage.addIntegrationLog({
    event_id: eventId,
    appointment_code: undefined,
    event_type: 'clinic.test-connection',
    facility_id: clinic.id,
    facility_name: clinic.name,
    received_at: receivedAt,
    status: 'success',
    http_status: 200,
    client_name: clinic.name,
  });

  return {
    success: true,
    status: 200,
    event_id: eventId,
    event_type: 'clinic.test-connection',
    message: 'Connection test successful. Clinic EMR authenticated with Dhanvantari Health Network.',
    received_at: receivedAt,
    processed_at: new Date().toISOString(),
    data: {
      clinic: {
        id: clinic.id,
        name: clinic.name,
        registration_number: clinic.registration_number,
        clinic_type: clinic.clinic_type,
        api_enabled: clinic.api_enabled,
        webhook_url: clinic.api_webhook_url,
      },
      api_version: 'v1.0-emr-sync',
      server_timestamp: receivedAt,
    },
  };
}

/**
 * Hospital HMIS test connection.
 */
export function executeHospitalTestConnection(
  hospital: Hospital,
  payload?: any
): WebhookProcessResult {
  const receivedAt = new Date().toISOString();
  const eventId = `evt_hosp_test_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  storage.addIntegrationLog({
    event_id: eventId,
    appointment_code: undefined,
    event_type: 'hospital.test-connection',
    facility_id: hospital.id,
    facility_name: hospital.name,
    received_at: receivedAt,
    status: 'success',
    http_status: 200,
    client_name: hospital.name,
  });

  return {
    success: true,
    status: 200,
    event_id: eventId,
    event_type: 'hospital.test-connection',
    message: 'Connection test successful. Hospital HMIS authenticated with Dhanvantari State Health Network.',
    received_at: receivedAt,
    processed_at: new Date().toISOString(),
    data: {
      hospital: {
        id: hospital.id,
        name: hospital.name,
        facility_type: hospital.facility_type,
        registration_number: hospital.registration_number,
        total_beds: hospital.total_beds,
        available_beds: hospital.available_beds,
        webhook_url: hospital.api_webhook_url,
      },
      api_version: 'v1.0-hmis-sync',
      server_timestamp: receivedAt,
    },
  };
}

/**
 * Hospital HMIS Webhook Action (checkin, admit, discharge).
 */
export function executeHospitalAction(
  hospital: Hospital,
  action: 'checkin' | 'admit' | 'discharge',
  payload: any
): WebhookProcessResult {
  const receivedAt = new Date().toISOString();
  const eventId = payload.event_id || `evt_hosp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const idempotencyKey = payload.idempotency_key || payload.event_id;
  const aptCode = (payload.appointment_code || payload.case_code || '').trim().toUpperCase();

  if (!aptCode) {
    const errorMsg = 'Field `appointment_code` or `case_code` is required.';
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: 'UNKNOWN',
      event_type: `hospital.${action}`,
      facility_id: hospital.id,
      facility_name: hospital.name,
      received_at: receivedAt,
      status: 'failed',
      http_status: 400,
      error_message: errorMsg,
      client_name: hospital.name,
    });
    return {
      success: false,
      status: 400,
      event_id: eventId,
      error: 'BAD_REQUEST',
      message: errorMsg,
    };
  }

  // Idempotency
  if (idempotencyKey && storage.isEventProcessed(idempotencyKey)) {
    const errorMsg = `Duplicate event: Event ID '${idempotencyKey}' has already been processed.`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: `hospital.${action}`,
      facility_id: hospital.id,
      facility_name: hospital.name,
      received_at: receivedAt,
      status: 'duplicate',
      http_status: 409,
      error_message: errorMsg,
      idempotency_key: idempotencyKey,
      client_name: hospital.name,
    });
    return {
      success: false,
      status: 409,
      event_id: eventId,
      error: 'DUPLICATE_EVENT',
      message: errorMsg,
    };
  }

  const appointments = storage.getAppointments();
  const apt = appointments.find(
    (a) => a.appointment_code.toUpperCase() === aptCode || a.qr_code_hash.toUpperCase() === aptCode
  );

  if (!apt) {
    const errorMsg = `Appointment or Case reference '${aptCode}' not found.`;
    storage.addIntegrationLog({
      event_id: eventId,
      appointment_code: aptCode,
      event_type: `hospital.${action}`,
      facility_id: hospital.id,
      facility_name: hospital.name,
      received_at: receivedAt,
      status: 'failed',
      http_status: 404,
      error_message: errorMsg,
      client_name: hospital.name,
    });
    return {
      success: false,
      status: 404,
      event_id: eventId,
      error: 'NOT_FOUND',
      message: errorMsg,
    };
  }

  let nextStatus = apt.status;
  if (action === 'checkin') {
    nextStatus = 'clinic_checked_in';
  } else if (action === 'admit') {
    nextStatus = 'consultation_in_progress';
  } else if (action === 'discharge') {
    nextStatus = 'consultation_completed';
  }

  const updated = storage.updateAppointmentStatus(apt.id, nextStatus, {
    clinic_verified: true,
    doctor_confirmed: action === 'discharge' ? true : apt.doctor_confirmed,
  });

  if (idempotencyKey) {
    storage.recordProcessedEvent(idempotencyKey, {
      event_type: `hospital.${action}`,
      appointment_code: aptCode,
      facility_id: hospital.id,
    });
  }

  storage.addIntegrationLog({
    event_id: eventId,
    appointment_code: aptCode,
    event_type: `hospital.${action}`,
    facility_id: hospital.id,
    facility_name: hospital.name,
    received_at: receivedAt,
    status: 'success',
    http_status: 200,
    idempotency_key: idempotencyKey,
    client_name: hospital.name,
  });

  return {
    success: true,
    status: 200,
    event_id: eventId,
    event_type: `hospital.${action}`,
    message: `Hospital HMIS event '${action}' processed successfully.`,
    received_at: receivedAt,
    processed_at: new Date().toISOString(),
    data: {
      appointment_code: updated?.appointment_code,
      patient_name: updated?.patient_name,
      doctor_name: updated?.doctor_name,
      facility_name: hospital.name,
      status: updated?.status,
      clinic_verified: updated?.clinic_verified,
      doctor_confirmed: updated?.doctor_confirmed,
      patient_confirmed: updated?.patient_confirmed,
      is_cross_verified: updated?.status === 'cross_verified',
    },
  };
}

