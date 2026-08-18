import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';

const TRANSCRIPT_DIR = path.join(process.cwd(), 'data', 'transcripts');

function ensureTranscriptDir() {
  if (!fs.existsSync(TRANSCRIPT_DIR)) {
    fs.mkdirSync(TRANSCRIPT_DIR, { recursive: true });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      orderId,
      invoiceNumber,
      customerName,
      customerPhone,
      recipientEmail,
      messages,
      deliverables,
      qcChecklist,
      stageHistory,
      grandTotal,
    } = body;

    if (!invoiceNumber) {
      return NextResponse.json({ error: 'Invoice Number diperlukan' }, { status: 400 });
    }

    ensureTranscriptDir();

    const timestamp = new Date().toLocaleString('id-ID');
    const targetEmail = recipientEmail || 'cs@pobo.co.id';

    // 1. Build Formatted HTML Transcript Report
    const messagesHtml = (messages || [])
      .map((m: any) => {
        const isSys = m.isSystemEvent || m.senderRole === 'System';
        return `
          <div style="margin-bottom: 12px; padding: 10px 14px; border-radius: 8px; background-color: ${
            isSys ? '#f3f4f6' : '#ffffff'
          }; border: 1px solid #e5e7eb;">
            <div style="font-size: 11px; color: #6b7280; margin-bottom: 4px; display: flex; justify-content: space-between;">
              <strong>${m.senderName} (${m.senderRole || 'Staff'})</strong>
              <span style="font-family: monospace;">${m.timestamp}</span>
            </div>
            <div style="font-size: 13px; color: #1f2937; line-height: 1.5; white-space: pre-wrap;">${m.text}</div>
            ${
              m.attachmentUrl
                ? `<div style="margin-top: 6px; font-size: 11px;"><a href="${m.attachmentUrl}" style="color: #dc2626; text-decoration: underline;">📎 Lampiran: ${
                    m.attachmentName || 'Download Berkas'
                  }</a></div>`
                : ''
            }
          </div>
        `;
      })
      .join('');

    const fullHtmlDocument = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Transkrip Percakapan Proyek - ${invoiceNumber}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f9fafb; margin: 0; padding: 24px; color: #111827; }
          .container { max-width: 800px; margin: 0 auto; background: #ffffff; border-radius: 12px; border: 1px solid #e5e7eb; padding: 32px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
          .header { border-bottom: 2px solid #dc2626; padding-bottom: 16px; margin-bottom: 24px; }
          .logo { font-size: 24px; font-weight: 900; color: #dc2626; letter-spacing: 2px; }
          .meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; font-size: 12px; }
          .badge { display: inline-block; padding: 4px 8px; border-radius: 9999px; font-size: 10px; font-weight: bold; text-transform: uppercase; background: #dcfce7; color: #166534; }
          .section-title { font-size: 14px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; color: #374151; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px; margin-top: 24px; margin-bottom: 12px; }
          .qc-box { background: #f0fdf4; border: 1px solid #bbf7d0; padding: 14px; border-radius: 8px; font-size: 12px; color: #166534; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <span class="logo">POBO APPAREL ERP</span>
              <span class="badge">OFFICIAL AUDIT TRANSCRIPT</span>
            </div>
            <h2 style="margin: 8px 0 4px 0; color: #111827;">Transkrip Lengkap Percakapan &amp; Log Proyek Pesanan</h2>
            <p style="margin: 0; font-size: 12px; color: #6b7280;">Diterbitkan otomatis oleh Sistem POBO pada ${timestamp}</p>
          </div>

          <div class="meta-grid">
            <div>
              <p style="margin: 4px 0;"><strong>No. Invoice / Nota:</strong> ${invoiceNumber}</p>
              <p style="margin: 4px 0;"><strong>Nama Pelanggan:</strong> ${customerName}</p>
              <p style="margin: 4px 0;"><strong>No. HP / WhatsApp:</strong> ${customerPhone || '-'}</p>
            </div>
            <div>
              <p style="margin: 4px 0;"><strong>Total Nilai Transaksi:</strong> Rp ${(grandTotal || 0).toLocaleString('id-ID')}</p>
              <p style="margin: 4px 0;"><strong>Status Terakhir:</strong> SELESAI / LULUS QC (ARCHIVED)</p>
              <p style="margin: 4px 0;"><strong>Email Tujuan Transkrip:</strong> ${targetEmail}</p>
            </div>
          </div>

          ${
            qcChecklist
              ? `
              <div class="qc-box">
                <strong>✓ Hasil Inspeksi Mutu Quality Control (QC):</strong>
                <p style="margin: 4px 0 0 0;">Diinspeksi oleh: <strong>${qcChecklist.inspectorName || 'QC Specialist'}</strong> • Status: <strong>LULUS (PASSED)</strong></p>
                <p style="margin: 2px 0 0 0;">Catatan: ${qcChecklist.notes || 'Seluruh standar jahitan, ukuran, sablon, dan packing telah memenuhi syarat mutu.'}</p>
              </div>
            `
              : ''
          }

          <div class="section-title">Riwayat Lengkap Percakapan Tim (Sales ➔ Desain ➔ Produksi ➔ QC)</div>
          <div style="background: #f9fafb; padding: 16px; border-radius: 8px; border: 1px solid #e5e7eb;">
            ${messagesHtml || '<p style="color: #9ca3af; font-size: 12px;">Tidak ada riwayat chat tercatat.</p>'}
          </div>

          <div style="margin-top: 32px; border-top: 1px solid #e5e7eb; padding-top: 16px; font-size: 11px; color: #9ca3af; text-align: center;">
            Dokumen ini dihasilkan secara otomatis oleh sistem POBO ERP sebagai arsip rekam jejak Customer Service &amp; QC.
          </div>
        </div>
      </body>
      </html>
    `;

    // 2. Save Permanent Transcripts on Disk
    const safeInvoice = invoiceNumber.replace(/[^a-zA-Z0-9-_]/g, '_');
    const transcriptFilePath = path.join(TRANSCRIPT_DIR, `${safeInvoice}_transcript.html`);
    const transcriptJsonPath = path.join(TRANSCRIPT_DIR, `${safeInvoice}_transcript.json`);

    fs.writeFileSync(transcriptFilePath, fullHtmlDocument, 'utf-8');
    fs.writeFileSync(
      transcriptJsonPath,
      JSON.stringify(
        {
          orderId,
          invoiceNumber,
          customerName,
          customerPhone,
          targetEmail,
          generatedAt: timestamp,
          messagesCount: (messages || []).length,
          messages,
          deliverables,
          qcChecklist,
        },
        null,
        2
      ),
      'utf-8'
    );

    // 3. Real SMTP / Gmail Dispatcher
    let emailSentStatus: 'delivered' | 'simulated' | 'failed_smtp' = 'simulated';
    let emailErrorMsg: string | null = null;

    const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
    const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASS || process.env.GMAIL_APP_PASSWORD;
    const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT) || 465;

    if (smtpUser && smtpPass) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpHost,
          port: smtpPort,
          secure: smtpPort === 465,
          auth: {
            user: smtpUser,
            pass: smtpPass,
          },
        });

        await transporter.sendMail({
          from: `"POBO ERP" <${smtpUser}>`,
          to: targetEmail,
          subject: `[POBO ERP] Transkrip Percakapan & Audit QC - ${invoiceNumber} (${customerName})`,
          html: fullHtmlDocument,
          attachments: [
            {
              filename: `${safeInvoice}_transcript.html`,
              content: fullHtmlDocument,
              contentType: 'text/html',
            },
          ],
        });

        emailSentStatus = 'delivered';
      } catch (err: any) {
        console.error('SMTP Dispatch Error:', err);
        emailErrorMsg = err.message;
        emailSentStatus = 'failed_smtp';
      }
    }

    const messageText =
      emailSentStatus === 'delivered'
        ? `Transkrip ${invoiceNumber} berhasil dikirim langsung ke Inbox Gmail (${targetEmail}) melalui SMTP Google!`
        : `Transkrip ${invoiceNumber} telah dikompilasi & disimpan di server. Anda dapat membuka langsung di Gmail Web atau mengunduh salinannya.`;

    return NextResponse.json({
      success: true,
      emailSentStatus,
      hasSmtpConfig: Boolean(smtpUser && smtpPass),
      emailErrorMsg,
      message: messageText,
      transcriptUrl: `/api/chat/transcript?invoice=${encodeURIComponent(invoiceNumber)}`,
      fileSaved: transcriptFilePath,
      targetEmail,
      timestamp,
      totalMessagesRecorded: (messages || []).length,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// GET /api/chat/transcript?invoice=xxx -> View or download saved HTML transcript
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const invoice = searchParams.get('invoice');

  if (!invoice) {
    return NextResponse.json({ error: 'Invoice param required' }, { status: 400 });
  }

  ensureTranscriptDir();
  const safeInvoice = invoice.replace(/[^a-zA-Z0-9-_]/g, '_');
  const transcriptFilePath = path.join(TRANSCRIPT_DIR, `${safeInvoice}_transcript.html`);

  if (!fs.existsSync(transcriptFilePath)) {
    return NextResponse.json({ error: 'Transkrip belum dibuat atau tidak ditemukan' }, { status: 404 });
  }

  const html = fs.readFileSync(transcriptFilePath, 'utf-8');
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
    },
  });
}
