import { NextResponse } from 'next/server';
import { getMongo } from '@/lib/mongo';
import { ObjectId } from 'mongodb';

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  try {
    const db = await getMongo();
    const doc = await db.collection('shipment_docs').findOne({ _id: new ObjectId(params.docId) });
    if (!doc) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const buf = Buffer.from(doc.data, 'base64');
    return new NextResponse(buf, {
      headers: {
        'Content-Type': doc.mimeType || 'application/octet-stream',
        'Content-Disposition': `inline; filename="${doc.filename}"`,
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const db = await getMongo();
    await db.collection('shipment_docs').deleteOne({ _id: new ObjectId(params.docId) });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
