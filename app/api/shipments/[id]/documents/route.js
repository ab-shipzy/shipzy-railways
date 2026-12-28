import { NextResponse } from 'next/server';
import { getMongo } from '@/lib/mongo';

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  try {
    const db = await getMongo();
    const docs = await db.collection('shipment_docs')
      .find({ shipmentId: params.id }, { projection: { data: 0 } })
      .sort({ uploadedAt: -1 })
      .toArray();
    return NextResponse.json(docs.map(d => ({
      id: d._id.toString(),
      filename: d.filename,
      mimeType: d.mimeType,
      size: d.size,
      note: d.note || '',
      uploadedAt: d.uploadedAt,
    })));
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req, { params }) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    const note = form.get('note') || '';
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file' }, { status: 400 });
    }
    const buf = Buffer.from(await file.arrayBuffer());
    if (buf.length > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 });
    }
    const db = await getMongo();
    const doc = {
      shipmentId: params.id,
      filename: file.name || 'file',
      mimeType: file.type || 'application/octet-stream',
      size: buf.length,
      data: buf.toString('base64'),
      note: String(note),
      uploadedAt: new Date(),
    };
    const r = await db.collection('shipment_docs').insertOne(doc);
    return NextResponse.json({ ok: true, id: r.insertedId.toString() });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
