import { NextRequest, NextResponse } from 'next/server';
import {
  authenticateHospitalRequest,
  executeHospitalAction,
} from '@/lib/api-emr';

export async function POST(req: NextRequest) {
  try {
    const auth = authenticateHospitalRequest(req.headers);
    if (!auth.success || !auth.hospital) {
      return NextResponse.json(
        {
          success: false,
          status: auth.status,
          error: auth.error,
          message: auth.message,
        },
        { status: auth.status }
      );
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          status: 400,
          error: 'BAD_REQUEST',
          message: 'Malformed or missing JSON request payload.',
        },
        { status: 400 }
      );
    }

    const result = executeHospitalAction(auth.hospital, 'discharge', body);
    return NextResponse.json(result, { status: result.status });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        status: 500,
        error: 'INTERNAL_SERVER_ERROR',
        message: error?.message || 'Server error occurred during hospital discharge.',
      },
      { status: 500 }
    );
  }
}
