import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const content = typeof body.content === 'string' ? body.content.trim() : '';
  if (!content) return NextResponse.json({ error: 'Content is required' }, { status: 400 });

  return NextResponse.json({
    success: true,
    data: {
      id: 'memory-demo-server-response',
      content,
      is_active: true,
      embedding: null,
    },
    demo: true,
    simulated: true,
    externalAction: false,
  });
}
