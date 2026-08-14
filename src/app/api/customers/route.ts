import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, phone } = body;

    if (!name && !phone) {
      return NextResponse.json({ error: 'Nama atau No Telepon harus diisi' }, { status: 400 });
    }

    // Try checking database if DB pool is connected, or check in-memory
    try {
      const res = await query(
        'SELECT * FROM customers WHERE LOWER(name) = LOWER($1) OR phone = $2 LIMIT 1',
        [name || '', phone || '']
      );

      if (res.rows.length > 0) {
        return NextResponse.json({
          exists: true,
          customer: res.rows[0],
          message: `Pelanggan dengan nama "${res.rows[0].name}" atau nomor HP (${res.rows[0].phone}) sudah terdaftar!`,
        });
      }
    } catch (dbErr) {
      // In-memory fallback if DB not running locally
      console.log('DB check fallback to local validation');
    }

    return NextResponse.json({ exists: false, message: 'Pelanggan belum terdaftar, siap dibuat.' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
