import { NextRequest, NextResponse } from 'next/server';
import {
  authenticateClinicRequest,
  executeClinicTestConnection,
} from '@/lib/api-emr';

export async function POST(req: NextRequest) {
  try {
    const auth = authenticateClinicRequest(req.headers);
    if (!auth.success || !auth.clinic) {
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

    let body: any = {};
    try {
      body = await req.json();
    } catch {
      // Optional body for test connection
      body = {};
    }

    const result = executeClinicTestConnection(auth.clinic, body);
    return NextResponse.json(result, { status: result.status });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        status: 500,
        error: 'INTERNAL_SERVER_ERROR',
        message: error?.message || 'Server error occurred during connection test.',
      },
      { status: 500 }
    );
  }
}
