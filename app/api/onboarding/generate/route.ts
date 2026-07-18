import { NextResponse } from 'next/server';
import { demoIdentity } from '@/lib/demo';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  return NextResponse.json({
    data: {
      ...demoIdentity,
      tone_description: body.rawInput
        ? `Synthetic profile generated deterministically from the first ${String(body.rawInput).slice(0, 80).length} characters of demo input.`
        : demoIdentity.tone_description,
    },
    demo: true,
    simulated: true,
    externalAction: false,
  });
}
