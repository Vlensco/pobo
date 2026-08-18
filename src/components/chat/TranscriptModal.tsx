'use client';

import React, { useState } from 'react';
import { useData } from '@/context/DataContext';
import {
  Mail, CheckCircle2, FileText, Printer, ExternalLink, X, Send,
  Download, Loader2, Copy, Check, Sparkles, Eye, Info
} from 'lucide-react';

interface TranscriptModalProps {
  orderId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function TranscriptModal({ orderId, isOpen, onClose }: TranscriptModalProps) {
  const { orders, chatMessages, projectRooms, exportAndSendTranscript } = useData();
  const order = orders.find((o) => o.id === orderId);

  const [email, setEmail] = useState('nicofransco@gmail.com');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'form' | 'preview'>('form');
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    transcriptUrl?: string;
    hasSmtpConfig?: boolean;
    emailSentStatus?: string;
  } | null>(null);

  if (!isOpen || !order) return null;

  const targetRoom = projectRooms.find((r) => r.orderId === orderId);
  const messages = chatMessages.filter(
    (m) => m.roomId === targetRoom?.id || m.roomId === `room-${orderId}`
  );
  const timestamp = new Date().toLocaleString('id-ID');

  // Build Standalone Rich HTML Card for direct Gmail Clipboard Copy
  const richHtmlContent = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 720px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; border: 1px solid #e5e7eb; padding: 24px; color: #111827; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
      <div style="border-bottom: 2px solid #dc2626; padding-bottom: 14px; margin-bottom: 20px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="font-size: 22px; font-weight: 900; color: #dc2626; letter-spacing: 1.5px; vertical-align: middle;">
              POBO APPAREL ERP
            </td>
            <td style="text-align: right; vertical-align: middle;">
              <span style="display: inline-block; padding: 4px 10px; border-radius: 9999px; font-size: 10px; font-weight: bold; text-transform: uppercase; background-color: #dcfce7; color: #166534; border: 1px solid #bbf7d0;">
                OFFICIAL AUDIT TRANSCRIPT
              </span>
            </td>
          </tr>
        </table>
        <h3 style="margin: 10px 0 4px 0; color: #111827; font-size: 16px; font-weight: bold;">
          Transkrip Lengkap Percakapan &amp; Log Proyek Pesanan
        </h3>
        <p style="margin: 0; font-size: 11px; color: #6b7280;">Diterbitkan otomatis oleh Sistem POBO ERP pada ${timestamp}</p>
      </div>

      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px; background-color: #f9fafb; border-radius: 8px; border: 1px solid #f3f4f6;">
        <tr>
          <td style="padding: 12px; vertical-align: top; width: 50%;">
            <p style="margin: 0 0 6px 0;"><strong>No. Invoice / Nota:</strong> <span style="color: #dc2626; font-family: monospace; font-weight: bold;">${order.invoiceNumber || order.posNumber}</span></p>
            <p style="margin: 0 0 6px 0;"><strong>Nama Pelanggan:</strong> ${order.customerName}</p>
            <p style="margin: 0;"><strong>No. HP / WhatsApp:</strong> ${order.customerPhone || '-'}</p>
          </td>
          <td style="padding: 12px; vertical-align: top; width: 50%;">
            <p style="margin: 0 0 6px 0;"><strong>Total Nilai Transaksi:</strong> <strong style="color: #111827;">Rp ${order.grandTotal.toLocaleString('id-ID')}</strong></p>
            <p style="margin: 0 0 6px 0;"><strong>Status Terakhir:</strong> <span style="color: #16a34a; font-weight: bold;">SELESAI / LULUS QC (ARCHIVED)</span></p>
            <p style="margin: 0;"><strong>Email Tujuan:</strong> ${email || 'cs@pobo.co.id'}</p>
          </td>
        </tr>
      </table>

      ${
        order.qcChecklist
          ? `
          <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 12px 14px; border-radius: 8px; font-size: 12px; color: #166534; margin-bottom: 20px;">
            <strong>✓ Hasil Inspeksi Mutu Quality Control (QC):</strong>
            <p style="margin: 4px 0 0 0;">Diinspeksi oleh: <strong>${order.qcChecklist.inspectorName || 'QC Specialist'}</strong> • Status: <strong>LULUS (PASSED)</strong></p>
            <p style="margin: 2px 0 0 0; color: #15803d;">Catatan: ${order.qcChecklist.notes || 'Seluruh jahitan, ukuran, sablon, dan packing telah memenuhi syarat mutu POBO.'}</p>
          </div>
        `
          : ''
      }

      <div style="font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5px; color: #374151; border-bottom: 1px solid #e5e7eb; padding-bottom: 6px; margin-bottom: 14px;">
        Riwayat Percakapan Tim (Sales ➔ Desain ➔ Produksi ➔ QC)
      </div>

      <div style="background-color: #f9fafb; padding: 14px; border-radius: 8px; border: 1px solid #e5e7eb;">
        ${
          messages.length > 0
            ? messages
                .map((m) => {
                  const isSys = m.isSystemEvent || m.senderRole === 'System';
                  return `
                    <div style="margin-bottom: 10px; padding: 8px 12px; border-radius: 8px; background-color: ${
                      isSys ? '#f3f4f6' : '#ffffff'
                    }; border: 1px solid #e5e7eb;">
                      <table style="width: 100%; border-collapse: collapse; margin-bottom: 4px; font-size: 10px; color: #6b7280;">
                        <tr>
                          <td><strong>${m.senderName} (${m.senderRole || 'Staff'})</strong></td>
                          <td style="text-align: right; font-family: monospace;">${m.timestamp}</td>
                        </tr>
                      </table>
                      <div style="font-size: 12px; color: #1f2937; line-height: 1.4; white-space: pre-wrap;">${m.text}</div>
                    </div>
                  `;
                })
                .join('')
            : '<p style="color: #9ca3af; font-size: 12px; margin: 0;">Tidak ada catatan chat tercatat.</p>'
        }
      </div>

      <div style="margin-top: 24px; border-top: 1px solid #e5e7eb; padding-top: 12px; font-size: 10px; color: #9ca3af; text-align: center;">
        Dokumen ini dihasilkan secara otomatis oleh sistem POBO ERP sebagai arsip rekam jejak resmi Customer Service &amp; QC.
      </div>
    </div>
  `;

  const handleCopyRichHtml = async () => {
    try {
      const blobHtml = new Blob([richHtmlContent], { type: 'text/html' });
      const blobText = new Blob(
        [
          `POBO APPAREL ERP - Transkrip Proyek ${order.invoiceNumber}\nPelanggan: ${order.customerName}\nTotal Transaksi: Rp ${order.grandTotal.toLocaleString('id-ID')}`
        ],
        { type: 'text/plain' }
      );

      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/html': blobHtml,
            'text/plain': blobText,
          }),
        ]);
        setCopied(true);
        setTimeout(() => setCopied(false), 3500);
      }
    } catch (e) {
      alert('Gunakan browser Chrome / Edge untuk menyalin Rich HTML ke clipboard.');
    }
  };

  const handleOpenGmailWeb = () => {
    const subject = encodeURIComponent(`[POBO ERP] Transkrip Percakapan Proyek & Log QC - ${order.invoiceNumber} (${order.customerName})`);
    const transcriptFullUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/api/chat/transcript?invoice=${encodeURIComponent(order.invoiceNumber || order.posNumber)}`;
    const body = encodeURIComponent(
      `Halo,\n\nBerikut tautan dan ringkasan transkrip resmi percakapan tim POBO serta rekam jejak Quality Control (QC) untuk Pesanan:\n\n• No. Invoice / Nota: ${order.invoiceNumber}\n• Pelanggan: ${order.customerName}\n• Total Nilai: Rp ${order.grandTotal.toLocaleString('id-ID')}\n\nDokumen Arsip Lengkap (HTML/Cetak PDF):\n${transcriptFullUrl}\n\nSalam,\nPOBO Apparel ERP System`
    );
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email.trim())}&su=${subject}&body=${body}`;
    window.open(gmailUrl, '_blank');
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await exportAndSendTranscript(order.id, email.trim());
      setResult(res as any);
    } catch (err: any) {
      setResult({
        success: false,
        message: err.message || 'Terjadi kesalahan saat memproses transkrip.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenNewTab = () => {
    const url = result?.transcriptUrl || `/api/chat/transcript?invoice=${encodeURIComponent(order.invoiceNumber || order.posNumber)}`;
    window.open(url, '_blank');
  };

  const handlePrint = () => {
    const url = result?.transcriptUrl || `/api/chat/transcript?invoice=${encodeURIComponent(order.invoiceNumber || order.posNumber)}`;
    const printWindow = window.open(url, '_blank');
    if (printWindow) {
      printWindow.onload = () => {
        printWindow.print();
      };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-[#18181f] border border-[#323240] rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl space-y-0 text-zinc-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#282834] bg-[#121216] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-600/10 text-red-500 border border-red-500/30 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <span>Kirim Transkrip Proyek ke Gmail</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-mono border border-emerald-500/30">
                  {order.invoiceNumber}
                </span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Kompilasi riwayat percakapan tim, berkas desain, dan log QC menjadi dokumen arsip resmi.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle Tabs */}
            <div className="flex items-center p-1 rounded-xl bg-[#101014] border border-[#262632] text-xs font-semibold">
              <button
                type="button"
                onClick={() => setActiveTab('form')}
                className={`px-3 py-1 rounded-lg transition-all ${
                  activeTab === 'form' ? 'bg-red-600 text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Kirim &amp; Salin
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1 ${
                  activeTab === 'preview' ? 'bg-red-600 text-white font-bold' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Live Preview</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-[#24242c] transition-all ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        {activeTab === 'form' ? (
          <div className="p-6 space-y-5">
            {/* Order Summary Pill */}
            <div className="p-3.5 rounded-xl bg-[#121216] border border-[#262632] grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-zinc-400 text-[11px]">Nama Pelanggan:</span>
                <p className="font-bold text-zinc-100">{order.customerName}</p>
              </div>
              <div>
                <span className="text-zinc-400 text-[11px]">Total Transaksi:</span>
                <p className="font-mono font-bold text-red-400">Rp {order.grandTotal.toLocaleString('id-ID')}</p>
              </div>
            </div>

            {/* Quick 1-Click Feature: Copy Visual Rich Card to Paste in Gmail */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-red-950/40 via-[#1c1822] to-[#16161f] border border-red-500/40 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-red-400" />
                      <span>Salin Kartu Transkrip Berwarna (Rich HTML Card)</span>
                    </span>
                    <span className="text-[10px] px-2 py-0.2 rounded-full bg-red-600/30 text-red-300 font-bold border border-red-500/40">
                      Rekomendasi
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-300 leading-relaxed">
                    Klik tombol di samping untuk menyalin seluruh kartu visual dokumen lengkap (header merah, status, tabel, dan kotak chat). Kemudian buka Gmail dan tekan <strong className="text-white bg-zinc-800 px-1.5 py-0.5 rounded font-mono">Ctrl + V</strong> di kolom pesan!
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyRichHtml}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 shrink-0 transition-all shadow-lg ${
                    copied
                      ? 'bg-emerald-600 text-white shadow-emerald-950/40'
                      : 'bg-red-600 hover:bg-red-700 text-white shadow-red-950/40'
                  }`}
                >
                  {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? '✓ Kartu Tersalin!' : 'Salin Visual Card'}</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSend} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-300 mb-1.5 flex items-center justify-between">
                  <span>Alamat Gmail / Email Penerima:</span>
                  <span className="text-[10px] text-zinc-400 font-normal">Contoh: cs@pobo.co.id, nicofransco@gmail.com</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="masukkan.email@gmail.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#101014] border border-[#323240] text-zinc-100 text-xs focus:ring-1 focus:ring-red-500 focus:border-red-500 outline-none"
                  />
                </div>
              </div>

              {/* Status Result Notification */}
              {result && (
                <div
                  className={`p-4 rounded-xl text-xs space-y-2 border ${
                    result.success
                      ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                      : 'bg-red-950/40 border-red-500/40 text-red-300'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold">
                    {result.success ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" /> : <X className="w-4 h-4 text-red-400 shrink-0" />}
                    <span>{result.message}</span>
                  </div>
                  {result.success && (
                    <div className="pt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleOpenGmailWeb}
                        className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5 shadow"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Buka di Gmail Web</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyRichHtml}
                        className="px-3 py-1.5 rounded-lg bg-[#22222c] hover:bg-[#2e2e3a] text-zinc-200 font-bold text-xs flex items-center gap-1.5 border border-[#363646]"
                      >
                        <Copy className="w-3.5 h-3.5 text-zinc-400" />
                        <span>{copied ? '✓ Kartu Disalin' : 'Salin Format Visual (Ctrl+V)'}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleOpenGmailWeb}
                    className="px-3.5 py-2 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-300 text-xs font-bold flex items-center gap-1.5 transition-all border border-red-500/40"
                    title="Buka composer Gmail Web di tab baru"
                  >
                    <Mail className="w-3.5 h-3.5 text-red-400" />
                    <span>Buka Gmail Web</span>
                  </button>
                  <button
                    type="button"
                    onClick={handlePrint}
                    className="px-3.5 py-2 rounded-xl bg-[#22222a] hover:bg-[#2c2c36] text-zinc-300 text-xs font-semibold flex items-center gap-1.5 transition-all border border-[#363644]"
                  >
                    <Printer className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Cetak / PDF</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl bg-[#202028] hover:bg-[#2a2a34] text-zinc-400 hover:text-zinc-200 text-xs font-semibold transition-all"
                  >
                    Tutup
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-red-900/30 transition-all"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    <span>{loading ? 'Menyimpan...' : 'Kirim via Server'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        ) : (
          /* Live Preview Tab */
          <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
            <div className="flex items-center justify-between text-xs text-zinc-400 border-b border-[#262632] pb-2">
              <span className="font-semibold text-zinc-200">Pratinjau Format Dokumen Transkrip:</span>
              <button
                type="button"
                onClick={handleCopyRichHtml}
                className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? '✓ Tersalin!' : 'Salin Visual Card'}</span>
              </button>
            </div>
            <div
              className="bg-white rounded-xl p-4 text-black overflow-hidden shadow-inner"
              dangerouslySetInnerHTML={{ __html: richHtmlContent }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
