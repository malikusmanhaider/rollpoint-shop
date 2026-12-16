import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    store: process.env.STORE_NAME || 'Rolls Point',
    version: '2.0.0',
  });
}

