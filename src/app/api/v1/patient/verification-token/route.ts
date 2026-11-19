// ============================================================================
// DHANVANTARI PLATFORM — PATIENT VERIFICATION TOKEN GENERATION / RETRIEVAL
// Route: POST /api/v1/patient/verification-token
// ============================================================================

import { NextRequest, NextResponse } from 'next/server';
import { getOrCreatePatientToken } from '@/lib/token-verification';

export async function POST(req: NextRequest) {
  try {
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: 'INVALID_JSON',
          message: 'Request body must be valid JSON',
        },
        { status: 400 }
      );
    }

    const { appointment_code, appointment_id, patient_name } = body;
    const targetId = appointment_code || appointment_id;

    if (!targetId) {
      return NextResponse.json(
        {
          success: false,
          error: 'MISSING_APPOINTMENT_ID',
          message: 'appointment_code or appointment_id is required',
        },
        { status: 400 }
      );
    }

    const result = getOrCreatePatientToken(targetId, patient_name || 'Patient');

    return NextResponse.json(
      {
        success: true,
        token: result.rawToken,
        qr_payload: result.qrPayload,
        expires_at: result.tokenRecord.expires_at,
        token_status: result.tokenRecord.token_status,
        appointment_code: result.tokenRecord.appointment_code,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error in /api/v1/patient/verification-token:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'TOKEN_GENERATION_FAILED',
        message: error.message || 'Failed to issue appointment verification token',
      },
      { status: 400 }
    );
  }
}
