import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json({
    success: true,
    demo: true,
    simulated: true,
    externalAction: false,
    message: 'Account deletion is simulated; no external account or data exists.',
  });
}
