// ============================================================================
// DHANVANTARI PLATFORM — CLINIC PATIENT TOKEN VERIFICATION WEBHOOK
// Route: POST /api/v1/clinic/verify-token
// ============================================================================

import { NextRequest, NextResponse } from 'next/server';
import { verifyPatientAppointmentToken } from '@/lib/token-verification';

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

    const { token, clinic_id, staff_id } = body;

    // Extract headers as fallback
    const effectiveClinicId =
      clinic_id || req.headers.get('x-clinic-id') || req.headers.get('X-Facility-ID') || '';
    const effectiveStaffId =
      staff_id || req.headers.get('x-staff-id') || req.headers.get('X-Staff-ID') || '';
    const clientIp =
      req.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
      req.headers.get('x-real-ip') ||
      '127.0.0.1';

    const result = verifyPatientAppointmentToken({
      rawToken: token,
      clinicId: effectiveClinicId,
      staffId: effectiveStaffId,
      clientIp,
    });

    return NextResponse.json(
      {
        success: result.success,
        error: result.error,
        message: result.message,
        appointment: result.appointment,
        checked_in_at: result.checked_in_at,
        verified_by: result.verified_by,
      },
      { status: result.status }
    );
  } catch (error: any) {
    console.error('Error in /api/v1/clinic/verify-token:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'INTERNAL_SERVER_ERROR',
        message: error.message || 'An unexpected error occurred during token verification',
      },
      { status: 500 }
    );
  }
}
