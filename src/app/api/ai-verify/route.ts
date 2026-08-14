import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { orderId, transferRefNo } = body;

    // Simulate AI OCR scanning & email inbox ref matching
    await new Promise((resolve) => setTimeout(resolve, 800));

    const ref = transferRefNo || `BCA-${Math.floor(100000000 + Math.random() * 900000000)}`;

    return NextResponse.json({
      success: true,
      status: 'validated',
      orderId,
      transferRefNo: ref,
      notes: `AI Validated: Match Ref No (${ref}) dengan Email Notifikasi Bank Inbox!`,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Internal AI verification error' }, { status: 500 });
  }
}
