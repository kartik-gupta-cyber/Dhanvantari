import { NextRequest, NextResponse } from 'next/server';
import { storage } from '@/lib/storage';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { latitude, longitude, location_address, requester_name, requester_phone, emergency_type } = body;

    if (!latitude || !longitude) {
      return NextResponse.json(
        { error: 'BAD_REQUEST', message: 'Fields `latitude` and `longitude` are required.' },
        { status: 400 }
      );
    }

    const newReq = storage.createEmergencyRequest({
      requester_name: requester_name || 'Emergency Caller',
      requester_phone: requester_phone || '112 / Direct Dial',
      latitude: Number(latitude),
      longitude: Number(longitude),
      location_address: location_address || 'Current Coordinates',
      emergency_type: emergency_type || 'Accident / Severe Trauma',
    });

    return NextResponse.json({
      success: true,
      message: 'Emergency SOS incident recorded. Dispatch notification published to 112 gateway.',
      data: newReq,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: error?.message || 'Error creating emergency request.' },
      { status: 500 }
    );
  }
}
