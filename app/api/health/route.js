import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    store: process.env.STORE_NAME || 'QARVAN',
    version: '2.0.0',
  });
}

