import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const apiKey = req.headers.get('x-api-key') || (authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null);

    const body = await req.json();
    const { appointment_code } = body;

    if (!appointment_code) {
      return NextResponse.json(
        {
          error: 'BAD_REQUEST',
          message: 'Field `appointment_code` is required.',
        },
        { status: 400 }
      );
    }

    const appointments = storage.getAppointments();
    const apt = appointments.find(
      (a) => a.appointment_code.toUpperCase() === appointment_code.toUpperCase()
    );

    if (!apt) {
      storage.addApiLog({
        client_name: apiKey ? `Key: ${apiKey.substring(0, 8)}...` : 'Anonymous Client',
        endpoint: '/api/v1/clinic/complete',
        http_method: 'POST',
        request_payload: JSON.stringify(body),
        response_status: 404,
      });

      return NextResponse.json(
        {
          error: 'NOT_FOUND',
          message: `Appointment code '${appointment_code}' not found in registry.`,
        },
        { status: 404 }
      );
    }

    const updated = storage.updateAppointmentStatus(apt.id, 'consultation_completed', {
      clinic_verified: true,
    });

    storage.addApiLog({
      client_name: apiKey ? `Clinic Key: ${apiKey.substring(0, 8)}...` : 'Clinic Integration EMR',
      endpoint: '/api/v1/clinic/complete',
      http_method: 'POST',
      request_payload: JSON.stringify(body),
      response_status: 200,
    });

    return NextResponse.json({
      success: true,
      message: 'Consultation marked as completed.',
      data: {
        appointment_code: updated?.appointment_code,
        patient_name: updated?.patient_name,
        doctor_name: updated?.doctor_name,
        status: updated?.status,
        clinic_verified: updated?.clinic_verified,
        is_cross_verified: updated?.status === 'cross_verified',
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        error: 'INTERNAL_ERROR',
        message: error?.message || 'Server error occurred during visit completion.',
      },
      { status: 500 }
    );
  }
}
