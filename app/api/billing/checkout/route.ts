import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const tier = ['free', 'pro', 'power'].includes(body.tier) ? body.tier : 'free';
  return NextResponse.json({
    demo: true,
    billing: 'simulated',
    externalAction: false,
    message: `Synthetic billing state changed to ${tier}. No Stripe session was created.`,
  });
}
