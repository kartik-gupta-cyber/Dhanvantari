import { NextRequest, NextResponse } from 'next/server';
import {
  authenticateHospitalRequest,
  executeHospitalTestConnection,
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

    const result = executeHospitalTestConnection(auth.hospital);
    return NextResponse.json(result, { status: result.status });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        status: 500,
        error: 'INTERNAL_SERVER_ERROR',
        message: error?.message || 'Server error occurred during hospital connection test.',
      },
      { status: 500 }
    );
  }
}
