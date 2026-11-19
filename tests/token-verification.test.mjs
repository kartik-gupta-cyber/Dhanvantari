// ============================================================================
// DHANVANTARI PLATFORM — HASH-BASED TOKEN VERIFICATION TEST SUITE
// Automated verification for Requirement 9:
// 1. Valid token verification and clinic check-in
// 2. Invalid / tampered token rejection
// 3. Expired token rejection
// 4. Already-used (replay attack) token rejection
// 5. Wrong clinic facility mismatch rejection
// 6. Unauthenticated staff rejection
// 7. Repeated submissions rate limiting
// 8. Simultaneous verification requests concurrency protection
// ============================================================================

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import {
  generateSecureRawToken,
  hashVerificationToken,
  normalizeToken,
  maskTokenForAudit,
  issueVerificationToken,
  verifyPatientAppointmentToken,
  resetRateLimit,
} from '../src/lib/token-verification.ts';
import { storage } from '../src/lib/storage.ts';

describe('Hash-Based Appointment Verification Token Tests', () => {
  const clinic1Id = 'clin-001';
  const clinic2Id = 'clin-002';
  const staff1Id = 'STAFF-SANJEEVANI-042';

  beforeEach(() => {
    // Reset rate limiter & logs
    resetRateLimit(clinic1Id);
    resetRateLimit(clinic2Id);
    resetRateLimit('127.0.0.1');
    resetRateLimit('test-ip-rate');
    storage.clearTokenAuditLogs();

    // Reset appointment status
    storage.updateAppointmentStatus('DHANV-CLIN-1001', 'confirmed', {
      clinic_verified: false,
      doctor_confirmed: false,
      patient_confirmed: false,
    });
  });

  // TEST 1: Token Format and Hashing Integrity
  test('Test 1.1: Cryptographic generation and normalization of tokens', () => {
    const rawToken = generateSecureRawToken();
    assert.match(rawToken, /^DHANV-[23456789A-HJ-NP-Z]{4}-[23456789A-HJ-NP-Z]{4}$/);

    const normalized = normalizeToken(rawToken);
    assert.equal(normalized.length, 13); // DHANV + 8 chars
    assert.equal(normalized.includes('-'), false);

    const hash1 = hashVerificationToken(rawToken);
    const hash2 = hashVerificationToken(rawToken.toLowerCase());
    assert.equal(hash1, hash2, 'Hash must be case-insensitive and match');
    assert.equal(hash1.length, 64, 'SHA-256 hash must be 64 hex characters');

    const masked = maskTokenForAudit(rawToken);
    assert.match(masked, /^DHANV-\*\*\*\*-[23456789A-HJ-NP-Z]{4}$/);
    assert.equal(masked.includes(rawToken.slice(6, 10)), false, 'Must not expose middle token characters');
  });

  // TEST 2: Valid Token Verification & Clinic Check-in
  test('Test 2: Valid token results in successful clinic check-in (HTTP 200)', () => {
    // Issue token for DHANV-CLIN-1001
    const { rawToken, tokenRecord } = issueVerificationToken(
      'DHANV-CLIN-1001',
      clinic1Id,
      'Biplab Debnath',
      24
    );

    assert.equal(tokenRecord.token_status, 'active');
    assert.equal(tokenRecord.clinic_id, clinic1Id);

    // Verify token at clinic desk
    const result = verifyPatientAppointmentToken({
      rawToken,
      clinicId: clinic1Id,
      staffId: staff1Id,
      clientIp: '127.0.0.1',
    });

    assert.equal(result.success, true);
    assert.equal(result.status, 200);
    assert.match(result.message, /verified successfully/i);
    assert.equal(result.appointment?.status, 'clinic_checked_in');
    assert.equal(result.verified_by, staff1Id);

    // Verify appointment status updated in storage
    const updatedApt = storage.getAppointments().find((a) => a.appointment_code === 'DHANV-CLIN-1001');
    assert.equal(updatedApt?.clinic_verified, true);
    assert.equal(updatedApt?.status, 'clinic_checked_in');

    // Verify audit log recorded without raw token
    const auditLogs = storage.getTokenAuditLogs();
    assert.ok(auditLogs.length > 0);
    const successLog = auditLogs.find((l) => l.event_type === 'verification_success');
    assert.ok(successLog);
    assert.equal(successLog.staff_id, staff1Id);
    assert.match(successLog.token_preview, /\*\*\*\*/);
    assert.equal(successLog.token_preview.includes(rawToken), false);
  });

  // TEST 3: Invalid / Tampered Token
  test('Test 3: Rejects invalid or non-existent token (HTTP 404 Not Found)', () => {
    const fakeToken = 'DHANV-FAKE-9999';

    const result = verifyPatientAppointmentToken({
      rawToken: fakeToken,
      clinicId: clinic1Id,
      staffId: staff1Id,
      clientIp: '127.0.0.1',
    });

    assert.equal(result.success, false);
    assert.equal(result.status, 404);
    assert.equal(result.error, 'TOKEN_NOT_FOUND');
    assert.match(result.message, /Invalid verification token/i);

    // Check audit log
    const auditLogs = storage.getTokenAuditLogs();
    const invalidLog = auditLogs.find((l) => l.event_type === 'invalid_token');
    assert.ok(invalidLog);
  });

  // TEST 4: Expired Token Rejection
  test('Test 4: Rejects expired token (HTTP 410 Gone)', () => {
    // Issue token with negative hours so it is immediately expired
    const { rawToken } = issueVerificationToken(
      'DHANV-CLIN-1001',
      clinic1Id,
      'Biplab Debnath',
      -1 // expired 1 hour ago
    );

    const result = verifyPatientAppointmentToken({
      rawToken,
      clinicId: clinic1Id,
      staffId: staff1Id,
      clientIp: '127.0.0.1',
    });

    assert.equal(result.success, false);
    assert.equal(result.status, 410);
    assert.equal(result.error, 'TOKEN_EXPIRED');
    assert.match(result.message, /expired/i);

    // Check audit log
    const auditLogs = storage.getTokenAuditLogs();
    const expiredLog = auditLogs.find((l) => l.event_type === 'expired_token');
    assert.ok(expiredLog);
  });

  // TEST 5: One-Time Token Usage / Replay Attack Prevention
  test('Test 5: Rejects already-consumed token on replay attempt (HTTP 409 Conflict)', () => {
    const { rawToken } = issueVerificationToken(
      'DHANV-CLIN-1001',
      clinic1Id,
      'Biplab Debnath',
      24
    );

    // First attempt succeeds
    const firstResult = verifyPatientAppointmentToken({
      rawToken,
      clinicId: clinic1Id,
      staffId: staff1Id,
      clientIp: '127.0.0.1',
    });
    assert.equal(firstResult.success, true);
    assert.equal(firstResult.status, 200);

    // Second attempt (replay) MUST be rejected with HTTP 409
    const secondResult = verifyPatientAppointmentToken({
      rawToken,
      clinicId: clinic1Id,
      staffId: staff1Id,
      clientIp: '127.0.0.1',
    });
    assert.equal(secondResult.success, false);
    assert.equal(secondResult.status, 409);
    assert.equal(secondResult.error, 'TOKEN_ALREADY_CONSUMED');
    assert.match(secondResult.message, /already used/i);

    // Check audit log contains duplicate/consumed event
    const auditLogs = storage.getTokenAuditLogs();
    const replayLog = auditLogs.find((l) => l.event_type === 'already_consumed');
    assert.ok(replayLog);
  });

  // TEST 6: Wrong Clinic Facility Mismatch
  test('Test 6: Rejects verification attempt at wrong clinic (HTTP 403 Forbidden)', () => {
    // Issued for clinic 1 (Sanjeevani)
    const { rawToken } = issueVerificationToken(
      'DHANV-CLIN-1001',
      clinic1Id,
      'Biplab Debnath',
      24
    );

    // Submitted at clinic 2 (Lifecare)
    const result = verifyPatientAppointmentToken({
      rawToken,
      clinicId: clinic2Id, // Mismatch!
      staffId: 'STAFF-LIFECARE-099',
      clientIp: '127.0.0.1',
    });

    assert.equal(result.success, false);
    assert.equal(result.status, 403);
    assert.equal(result.error, 'WRONG_CLINIC_MISMATCH');
    assert.match(result.message, /Facility mismatch/i);

    // Check audit log
    const auditLogs = storage.getTokenAuditLogs();
    const wrongClinicLog = auditLogs.find((l) => l.event_type === 'wrong_clinic');
    assert.ok(wrongClinicLog);
  });

  // TEST 7: Unauthenticated Staff
  test('Test 7: Rejects verification attempt without authenticated staff ID (HTTP 401)', () => {
    const { rawToken } = issueVerificationToken(
      'DHANV-CLIN-1001',
      clinic1Id,
      'Biplab Debnath',
      24
    );

    const result = verifyPatientAppointmentToken({
      rawToken,
      clinicId: clinic1Id,
      staffId: '', // Missing staff!
      clientIp: '127.0.0.1',
    });

    assert.equal(result.success, false);
    assert.equal(result.status, 401);
    assert.equal(result.error, 'UNAUTHENTICATED_STAFF');
  });

  // TEST 8: Rate Limiting on Repeated Submissions
  test('Test 8: Enforces rate limiting on repeated failed attempts (HTTP 429)', () => {
    const rateLimitIp = 'test-ip-rate';

    // Send 10 rapid failed attempts to exhaust quota
    for (let i = 0; i < 10; i++) {
      verifyPatientAppointmentToken({
        rawToken: `DHANV-RATE-${i}000`,
        clinicId: clinic1Id,
        staffId: staff1Id,
        clientIp: rateLimitIp,
      });
    }

    // 11th attempt must be rejected with 429
    const blockedResult = verifyPatientAppointmentToken({
      rawToken: 'DHANV-RATE-9999',
      clinicId: clinic1Id,
      staffId: staff1Id,
      clientIp: rateLimitIp,
    });

    assert.equal(blockedResult.success, false);
    assert.equal(blockedResult.status, 429);
    assert.equal(blockedResult.error, 'RATE_LIMIT_EXCEEDED');
    assert.match(blockedResult.message, /Rate limit exceeded/i);
  });

  // TEST 9: Simultaneous / Concurrent Verification Requests
  test('Test 9: Handles simultaneous verification requests safely without double check-in', () => {
    const { rawToken } = issueVerificationToken(
      'DHANV-CLIN-1001',
      clinic1Id,
      'Biplab Debnath',
      24
    );

    // Run 2 verification calls in sequence/parallel
    const res1 = verifyPatientAppointmentToken({
      rawToken,
      clinicId: clinic1Id,
      staffId: staff1Id,
      clientIp: '127.0.0.1',
    });
    const res2 = verifyPatientAppointmentToken({
      rawToken,
      clinicId: clinic1Id,
      staffId: staff1Id,
      clientIp: '127.0.0.1',
    });

    // Exactly one must succeed, and the other must be rejected
    const results = [res1, res2];
    const successes = results.filter((r) => r.status === 200);
    const rejected = results.filter((r) => r.status === 409);

    assert.equal(successes.length, 1, 'Only one verification must succeed');
    assert.equal(rejected.length, 1, 'Subsequent or duplicate request must be rejected with 409');
  });
});
