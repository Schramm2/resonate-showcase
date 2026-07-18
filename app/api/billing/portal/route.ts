import { NextResponse } from 'next/server';

export async function POST() {
  return NextResponse.json({
    demo: true,
    billing: 'simulated',
    externalAction: false,
    message: 'No billing portal or external session was created.',
  });
}
