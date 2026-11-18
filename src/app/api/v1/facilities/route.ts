import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

export async function GET(req: NextRequest) {
  try {
    const hospitals = storage.getHospitals();
    const clinics = storage.getClinics();
    return NextResponse.json({
      success: true,
      data: {
        hospitals,
        clinics,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: error?.message || 'Error fetching facilities.' },
      { status: 500 }
    );
  }
}
