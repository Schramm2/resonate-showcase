import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json({
    received: true,
    demo: true,
    billing: 'simulated',
    externalAction: false,
    message: 'Webhook handling is disabled in the public showcase.',
  });
}
