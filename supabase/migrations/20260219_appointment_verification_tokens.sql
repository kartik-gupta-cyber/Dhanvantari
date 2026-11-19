-- ============================================================================
-- DHANVANTARI PLATFORM: HASH-BASED APPOINTMENT VERIFICATION MIGRATION
-- Migration: 20260219_appointment_verification_tokens.sql
-- ============================================================================

-- Create Enum for Token Status if not exists
DO $$ BEGIN
    CREATE TYPE token_status_type AS ENUM ('active', 'consumed', 'expired', 'revoked');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 1. Table: appointment_verification_tokens
CREATE TABLE IF NOT EXISTS appointment_verification_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    appointment_id TEXT NOT NULL,
    clinic_id TEXT NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    consumed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    created_for TEXT NOT NULL,
    token_status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (token_status IN ('active', 'consumed', 'expired', 'revoked')),
    consumed_by_staff_id TEXT,

    -- Constraints
    CONSTRAINT uq_token_hash UNIQUE (token_hash),
    CONSTRAINT chk_consumed_timeline CHECK (consumed_at IS NULL OR consumed_at >= created_at)
);

-- 2. Performance & Security Indexes
CREATE INDEX IF NOT EXISTS idx_verification_token_hash ON appointment_verification_tokens (token_hash);
CREATE INDEX IF NOT EXISTS idx_verification_appointment_id ON appointment_verification_tokens (appointment_id);
CREATE INDEX IF NOT EXISTS idx_verification_clinic_id ON appointment_verification_tokens (clinic_id);
CREATE INDEX IF NOT EXISTS idx_verification_status ON appointment_verification_tokens (token_status);
CREATE INDEX IF NOT EXISTS idx_verification_expires_at ON appointment_verification_tokens (expires_at);

-- 3. Row Level Security (RLS)
ALTER TABLE appointment_verification_tokens ENABLE ROW LEVEL SECURITY;

-- Policy: Patients can view token status and metadata for their own appointments
-- NOTE: token_hash is never exposed in the patient frontend API or public views
CREATE POLICY patient_own_token_view ON appointment_verification_tokens
    FOR SELECT
    TO authenticated
    USING (created_for = auth.uid()::text);

-- Policy: Clinic staff can verify tokens matching their facility
CREATE POLICY clinic_staff_verification ON appointment_verification_tokens
    FOR UPDATE
    TO authenticated
    USING (clinic_id = (auth.jwt() ->> 'clinic_id'))
    WITH CHECK (clinic_id = (auth.jwt() ->> 'clinic_id'));

-- 4. Audit Table: appointment_verification_audit_logs
CREATE TABLE IF NOT EXISTS appointment_verification_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(50) NOT NULL,
    clinic_id TEXT,
    staff_id TEXT,
    appointment_id TEXT,
    appointment_code TEXT,
    token_preview VARCHAR(20) NOT NULL, -- Masked token (e.g. DHANV-****-K9X1), NEVER RAW TOKEN
    reason TEXT,
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_audit_clinic ON appointment_verification_audit_logs (clinic_id);
CREATE INDEX IF NOT EXISTS idx_audit_appointment ON appointment_verification_audit_logs (appointment_id);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON appointment_verification_audit_logs (created_at DESC);

ALTER TABLE appointment_verification_audit_logs ENABLE ROW LEVEL SECURITY;

-- Admins and Clinic Auditors can inspect audit ledger
CREATE POLICY admin_audit_view ON appointment_verification_audit_logs
    FOR SELECT
    TO authenticated
    USING ((auth.jwt() ->> 'role') IN ('admin', 'clinic_admin'));
