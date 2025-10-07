import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'healthy',
    service: 'AI Meeting Minutes Extractor',
    timestamp: new Date().toISOString(),
    endpoints: {
      processMeeting: '/api/process-meeting'
    }
  });
}
