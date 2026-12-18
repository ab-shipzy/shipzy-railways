import { NextResponse } from 'next/server';
import { rebookShipment } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req, { params }) {
  try {
    const body = await req.json();
    const count = parseInt(body.boxCount, 10);
    if (!count || count < 1) {
      return NextResponse.json({ error: 'Invalid box count' }, { status: 400 });
    }
    const result = await rebookShipment(params.id, count);
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    return NextResponse.json({ error: err.message || 'Rebook failed' }, { status: 500 });
  }
}
