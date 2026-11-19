// ============================================================================
// DHANVANTARI PLATFORM — CLINIC EMR & HMIS WEBHOOK TEST SUITE
// Automated verification for Requirement 9:
// - Invalid API keys
// - Missing API keys
// - Wrong clinic (facility mismatch)
// - Invalid appointment code
// - Expired appointments
// - Successful check-in event processing
// - Duplicate events (idempotency protection)
// - Separate check-in and doctor-confirmed consultation completion (Req 7)
// - Cross-verification only when independent confirmations received (Req 8)
// - Test connection endpoint (Req 3)
// - Masked secrets verification (Req 5)
// ============================================================================

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import {
  authenticateClinicRequest,
  executeClinicCheckin,
  executeClinicVisitCompleted,
  executeClinicTestConnection,
  maskSecretKey,
} from '../src/lib/api-emr.ts';
import { storage } from '../src/lib/storage.ts';

describe('Clinic EMR API Webhook Integration Tests', () => {
  const validClinicKey = 'dhanv_live_sanjeevani_89a7f32bc0';
  const validClinic2Key = 'dhanv_live_lifecare_39f8e12ac1';
  let clinic1;
  let clinic2;

  beforeEach(() => {
    // Reset test state and processed events
    storage.clearProcessedEvents();
    const clinics = storage.getClinics();
    clinic1 = clinics.find((c) => c.id === 'clin-001') || clinics[0];
    clinic2 = clinics.find((c) => c.id === 'clin-002') || clinics[1];

    // Ensure test appointments are reset
    storage.updateAppointmentStatus('DHANV-CLIN-1001', 'confirmed', {
      clinic_verified: false,
      doctor_confirmed: false,
      patient_confirmed: false,
    });
  });

  // TEST 1: Missing API Key
  test('Test 1: Rejects request with missing API key (HTTP 401 Unauthorized)', () => {
    const authResult = authenticateClinicRequest({});
    assert.equal(authResult.success, false);
    assert.equal(authResult.status, 401);
    assert.equal(authResult.error, 'UNAUTHORIZED');
    assert.match(authResult.message, /Missing API key/);
  });

  // TEST 2: Invalid API Key
  test('Test 2: Rejects request with invalid or spoofed API key (HTTP 401 Unauthorized)', () => {
    const authResult = authenticateClinicRequest({
      authorization: 'Bearer dhanv_invalid_secret_key_99999999',
    });
    assert.equal(authResult.success, false);
    assert.equal(authResult.status, 401);
    assert.equal(authResult.error, 'UNAUTHORIZED');
    assert.match(authResult.message, /Invalid API key/);
  });

  // TEST 3: Valid Authentication
  test('Test 3: Successfully authenticates valid Bearer and x-api-key headers', () => {
    const authBearer = authenticateClinicRequest({
      authorization: `Bearer ${validClinicKey}`,
    });
    assert.equal(authBearer.success, true);
    assert.equal(authBearer.status, 200);
    assert.equal(authBearer.clinic?.id, 'clin-001');

    const authXApiKey = authenticateClinicRequest({
      'x-api-key': validClinicKey,
    });
    assert.equal(authXApiKey.success, true);
    assert.equal(authXApiKey.status, 200);
    assert.equal(authXApiKey.clinic?.id, 'clin-001');
  });

  // TEST 4: Invalid Appointment Code
  test('Test 4: Returns HTTP 404 when appointment does not exist in registry', () => {
    const payload = {
      event_id: 'evt_test_invalid_apt',
      appointment_code: 'DHANV-NONEXISTENT-9999',
    };
    const result = executeClinicCheckin(clinic1, payload);
    assert.equal(result.success, false);
    assert.equal(result.status, 404);
    assert.equal(result.error, 'APPOINTMENT_NOT_FOUND');
    assert.match(result.message, /not found in Dhanvantari registry/);
  });

  // TEST 5: Wrong Clinic (Facility Mismatch)
  test('Test 5: Returns HTTP 403 Forbidden when appointment belongs to another clinic', () => {
    // DHANV-CLIN-2002 belongs to clin-002 (Lifecare)
    // clinic1 (Sanjeevani) tries to check it in
    const payload = {
      event_id: 'evt_test_wrong_clinic',
      appointment_code: 'DHANV-CLIN-2002',
    };
    const result = executeClinicCheckin(clinic1, payload);
    assert.equal(result.success, false);
    assert.equal(result.status, 403);
    assert.equal(result.error, 'WRONG_CLINIC');
    assert.match(result.message, /Access forbidden/);
  });

  // TEST 6: Expired Appointment
  test('Test 6: Returns HTTP 400 Bad Request when appointment is expired', () => {
    // DHANV-CLIN-EXP9 is an expired appointment
    const payload = {
      event_id: 'evt_test_expired_apt',
      appointment_code: 'DHANV-CLIN-EXP9',
    };
    const result = executeClinicCheckin(clinic1, payload);
    assert.equal(result.success, false);
    assert.equal(result.status, 400);
    assert.equal(result.error, 'APPOINTMENT_EXPIRED');
    assert.match(result.message, /expired/);
  });

  // TEST 7: Successful Check-in Event Processing
  test('Test 7: Processes valid check-in, records clinic_verified=true, leaves doctor_confirmed separate', () => {
    const payload = {
      event_id: 'evt_test_checkin_success_001',
      idempotency_key: 'idemp_chk_success_001',
      appointment_code: 'DHANV-CLIN-1001',
    };

    const result = executeClinicCheckin(clinic1, payload);
    assert.equal(result.success, true);
    assert.equal(result.status, 200);
    assert.equal(result.event_type, 'clinic.checkin');
    assert.equal(result.data?.status, 'clinic_checked_in');
    assert.equal(result.data?.clinic_verified, true);
    assert.ok(result.data?.clinic_verified_at);
    // Requirement 7 & 8: Doctor confirmation is separate and NOT yet confirmed
    assert.equal(result.data?.doctor_confirmed, false);
    assert.equal(result.data?.patient_confirmed, false);
    assert.equal(result.data?.is_cross_verified, false);
  });

  // TEST 8: Duplicate Event / Idempotency Protection
  test('Test 8: Rejects duplicate event ID / idempotency key with HTTP 409 Conflict', () => {
    const payload = {
      event_id: 'evt_test_duplicate_chk',
      idempotency_key: 'idemp_duplicate_002',
      appointment_code: 'DHANV-CLIN-1001',
    };

    // First attempt succeeds
    const firstResult = executeClinicCheckin(clinic1, payload);
    assert.equal(firstResult.success, true);

    // Second attempt with exact same idempotency key fails with 409 Conflict
    const secondResult = executeClinicCheckin(clinic1, payload);
    assert.equal(secondResult.success, false);
    assert.equal(secondResult.status, 409);
    assert.equal(secondResult.error, 'DUPLICATE_EVENT');
    assert.match(secondResult.message, /has already been processed/);
  });

  // TEST 9: Separate Consultation Completion & Cross-Verification
  test('Test 9: Processes visit-completed independently, and only cross-verifies when clinic, doctor & patient confirm', () => {
    // 1. Clinic check-in
    executeClinicCheckin(clinic1, {
      event_id: 'evt_chk_step1',
      appointment_code: 'DHANV-CLIN-1001',
    });

    // Verify appointment status is clinic_checked_in
    let apt = storage.getAppointments().find((a) => a.appointment_code === 'DHANV-CLIN-1001');
    assert.equal(apt?.status, 'clinic_checked_in');
    assert.equal(apt?.clinic_verified, true);
    assert.equal(apt?.doctor_confirmed, false);

    // 2. Doctor visit-completed (POST /api/v1/clinic/visit-completed)
    const completeResult = executeClinicVisitCompleted(clinic1, {
      event_id: 'evt_visit_step2',
      appointment_code: 'DHANV-CLIN-1001',
      clinical_notes: 'Fever resolved with Paracetamol. Chest clear. Advised oral hydration.',
    });

    assert.equal(completeResult.success, true);
    assert.equal(completeResult.status, 200);
    assert.equal(completeResult.event_type, 'clinic.visit-completed');
    assert.equal(completeResult.data?.doctor_confirmed, true);
    // Requirement 8: Since patient has NOT yet confirmed, status must be consultation_completed, NOT cross_verified!
    assert.equal(completeResult.data?.status, 'consultation_completed');
    assert.equal(completeResult.data?.is_cross_verified, false);

    apt = storage.getAppointments().find((a) => a.appointment_code === 'DHANV-CLIN-1001');
    assert.equal(apt?.status, 'consultation_completed');

    // 3. Patient confirms consultation independently
    storage.updateAppointmentStatus('DHANV-CLIN-1001', 'patient_confirmed', {
      patient_confirmed: true,
    });

    // Now all 3 parties (clinic_verified, doctor_confirmed, patient_confirmed) are true!
    apt = storage.getAppointments().find((a) => a.appointment_code === 'DHANV-CLIN-1001');
    assert.equal(apt?.status, 'cross_verified');
    assert.equal(apt?.clinic_verified, true);
    assert.equal(apt?.doctor_confirmed, true);
    assert.equal(apt?.patient_confirmed, true);
  });

  // TEST 10: Test Connection Endpoint (Requirement 3)
  test('Test 10: Executes test-connection and returns authenticated clinic metadata', () => {
    const testResult = executeClinicTestConnection(clinic1);
    assert.equal(testResult.success, true);
    assert.equal(testResult.status, 200);
    assert.equal(testResult.event_type, 'clinic.test-connection');
    assert.equal(testResult.data?.clinic?.id, 'clin-001');
    assert.equal(testResult.data?.clinic?.name, 'Sanjeevani Polyclinic & Diagnostic Centre');
    assert.ok(testResult.data?.server_timestamp);
    assert.ok(testResult.event_id?.startsWith('evt_test_'));
  });

  // TEST 11: API Secret Masking & Leak Prevention (Requirement 5)
  test('Test 11: Masks secret keys properly and prevents key leakage in logs or responses', () => {
    const rawKey = 'dhanv_live_sanjeevani_89a7f32bc0';
    const masked = maskSecretKey(rawKey);
    assert.notEqual(masked, rawKey);
    assert.ok(masked.includes('••••••••'));
    assert.ok(!masked.includes('sanjeevani_89a7'));

    // Verify integration logs recorded during tests do not contain raw secrets
    const logs = storage.getIntegrationLogs('clin-001');
    assert.ok(logs.length > 0);
    for (const log of logs) {
      assert.ok(!JSON.stringify(log).includes(rawKey), 'Integration log must never contain raw API key');
    }
  });
});
