import { NextResponse } from 'next/server';
import { z } from 'zod';
import { handleCors, corsHeaders } from '@/lib/cors';
import { simulateDemoTransform } from '@/lib/demo';
import { transformSchema } from '@/lib/validation';

export async function OPTIONS(req: Request) {
  return handleCors(req) || new NextResponse(null, { status: 204 });
}

export async function POST(req: Request) {
  const corsError = handleCors(req);
  if (corsError) return corsError;

  try {
    const validated = transformSchema.parse(await req.json());
    const response = NextResponse.json(
      simulateDemoTransform(validated.inputText, validated.instructions),
    );
    Object.entries(corsHeaders(req.headers.get('origin'))).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
    return response;
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Validation failed', details: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'The deterministic showcase could not process this request.' }, { status: 500 });
  }
}
