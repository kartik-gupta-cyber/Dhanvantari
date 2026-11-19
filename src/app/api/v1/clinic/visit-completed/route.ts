import { NextRequest, NextResponse } from 'next/server';
import {
  authenticateClinicRequest,
  executeClinicVisitCompleted,
} from '@/lib/api-emr';

export async function POST(req: NextRequest) {
  try {
    // 1. API Authentication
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

    // 2. Body Parsing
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

    // 3. Execution with validation, clinic matching, idempotency, doctor confirmation, and audit logging
    const result = executeClinicVisitCompleted(auth.clinic, body, req.headers);
    return NextResponse.json(result, { status: result.status });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        status: 500,
        error: 'INTERNAL_SERVER_ERROR',
        message: error?.message || 'An unexpected error occurred during visit completion.',
      },
      { status: 500 }
    );
  }
}
