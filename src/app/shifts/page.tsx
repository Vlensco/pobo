'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import {
  Clock, DollarSign, CreditCard, ShieldCheck, CheckCircle2, AlertCircle,
  Plus, FileText, AlertTriangle, Check, RefreshCw, EyeOff, Sparkles,
  Layers, ArrowRight, Download, Calculator
} from 'lucide-react';

export default function ShiftsPage() {
  const { shifts, activeShift, openShift, closeShiftBlind } = useData();
  const { user } = useAuth();

  // Open Shift Form
  const [startingCash, setStartingCash] = useState<number>(500000);
  const [openNotes, setOpenNotes] = useState<string>('Shift Kasir Operasional');

  // Blind Close Shift Form (Pure Blind Count)
  const [blindCash, setBlindCash] = useState<string>('');
  const [blindTransfer, setBlindTransfer] = useState<string>('');
  const [closeNotes, setCloseNotes] = useState<string>('');
  const [showBlindModal, setShowBlindModal] = useState(false);

  // Reconciliation Result Modal
  const [auditResult, setAuditResult] = useState<{
    shiftNumber: string;
    cashierName: string;
    openedAt: string;
    closedAt: string;
    startingCash: number;
    expectedCash: number;
    actualCash: number;
    cashDiff: number;
    expectedTransfer: number;
    actualTransfer: number;
    transferDiff: number;
    totalExpected: number;
    totalActual: number;
    totalDiff: number;
    isMatched: boolean;
    notes?: string;
  } | null>(null);

  const handleOpenShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    openShift(startingCash, user.id, user.name, openNotes);
    alert('Shift Kasir Berhasil Dibuka!');
  };

  const handleBlindSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShift) return;

    const actualCashNum = Number(blindCash) || 0;
    const actualTransferNum = Number(blindTransfer) || 0;

    const res = closeShiftBlind(actualCashNum, actualTransferNum, closeNotes);

    setAuditResult({
      shiftNumber: activeShift.shiftNumber,
      cashierName: activeShift.cashierName,
      openedAt: activeShift.openedAt,
      closedAt: new Date().toLocaleString('id-ID'),
      startingCash: activeShift.startingCash,
      expectedCash: activeShift.expectedCash,
      actualCash: actualCashNum,
      cashDiff: res.cashDiff,
      expectedTransfer: activeShift.transferSalesTotal,
      actualTransfer: actualTransferNum,
      transferDiff: res.transferDiff,
      totalExpected: activeShift.expectedCash + activeShift.transferSalesTotal,
      totalActual: actualCashNum + actualTransferNum,
      totalDiff: (actualCashNum + actualTransferNum) - (activeShift.expectedCash + activeShift.transferSalesTotal),
      isMatched: res.isMatched,
      notes: closeNotes,
    });

    setShowBlindModal(false);
    setBlindCash('');
    setBlindTransfer('');
    setCloseNotes('');
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#282836] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-red-500" />
              <span>Shift Kasir &amp; Buka / Tutup Kasir (Blind Test Audit Jubelio)</span>
            </h1>
            <p className="text-xs text-gray-400">
              Sistem rekonsiliasi &amp; blind audit kasir: kasir menghitung fisik uang tunai &amp; bukti transfer tanpa contekan sistem untuk verifikasi audit anti-fraud.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs px-3 py-1.5 rounded-xl border border-[#282836] bg-[#14141a] text-gray-300 font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Blind Audit Mode: Active</span>
            </span>
          </div>
        </div>

        {/* Active Shift Dashboard or Open Shift Form */}
        {activeShift ? (
          <div className="bg-[#181820] border border-[#282836] p-6 rounded-2xl space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#282836] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                <div>
                  <h2 className="text-base font-extrabold text-white flex items-center gap-2">
                    <span>{activeShift.shiftNumber}</span>
                    <span className="badge-green text-[10px]">AKTIF</span>
                  </h2>
                  <p className="text-xs text-gray-400">Kasir: <strong className="text-white">{activeShift.cashierName}</strong> | Dibuka: {activeShift.openedAt}</p>
                </div>
              </div>

              <button
                onClick={() => setShowBlindModal(true)}
                className="btn-primary text-xs bg-red-600 hover:bg-red-700 py-2.5 px-4 flex items-center gap-2 shadow-lg shadow-red-600/30"
              >
                <EyeOff className="w-4 h-4" />
                <span>Tutup Shift &amp; Blind Audit Kasir →</span>
              </button>
            </div>

            {/* Live Figures Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#14141a] border border-[#282836] space-y-1">
                <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Saldo Awal Modal Kas</span>
                <div className="text-lg font-bold text-white">Rp {activeShift.startingCash.toLocaleString('id-ID')}</div>
                <div className="text-[10px] text-gray-500">Uang kembalian awal di laci</div>
              </div>

              <div className="p-4 rounded-xl bg-[#14141a] border border-emerald-500/20 bg-emerald-950/10 space-y-1">
                <span className="text-[11px] text-emerald-400 font-bold uppercase tracking-wider">+ Penjualan Cash (Tunai)</span>
                <div className="text-lg font-extrabold text-emerald-400">Rp {activeShift.cashSalesTotal.toLocaleString('id-ID')}</div>
                <div className="text-[10px] text-gray-400">Total penerimaan uang tunai</div>
              </div>

              <div className="p-4 rounded-xl bg-[#14141a] border border-blue-500/20 bg-blue-950/10 space-y-1">
                <span className="text-[11px] text-blue-400 font-bold uppercase tracking-wider">Penjualan Bank Transfer</span>
                <div className="text-lg font-extrabold text-blue-400">Rp {activeShift.transferSalesTotal.toLocaleString('id-ID')}</div>
                <div className="text-[10px] text-gray-400">BCA, Mandiri, BRI, QRIS</div>
              </div>

              <div className="p-4 rounded-xl bg-[#14141a] border border-amber-500/30 bg-amber-950/20 space-y-1">
                <span className="text-[11px] text-amber-300 font-bold uppercase tracking-wider">Ekspektasi Fisik Cash</span>
                <div className="text-lg font-extrabold text-amber-300">Rp {activeShift.expectedCash.toLocaleString('id-ID')}</div>
                <div className="text-[10px] text-amber-400/80">Saldo Awal + Penjualan Tunai</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#181820] border border-[#282836] p-6 rounded-2xl space-y-4 max-w-lg mx-auto shadow-2xl">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-red-500" />
              <span>Buka Shift Kasir Baru</span>
            </h2>
            <p className="text-xs text-gray-400">Masukkan modal awal uang kembalian untuk memulai operasional transaksi POS hari ini.</p>

            <form onSubmit={handleOpenShift} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-300">Saldo Awal Modal Cash di Laci (Rp) *</label>
                <input
                  type="number"
                  value={startingCash}
                  onChange={(e) => setStartingCash(Number(e.target.value))}
                  className="input-field text-sm font-bold text-emerald-400"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-gray-300">Catatan Shift</label>
                <input
                  type="text"
                  value={openNotes}
                  onChange={(e) => setOpenNotes(e.target.value)}
                  className="input-field text-xs"
                />
              </div>

              <button type="submit" className="w-full btn-primary py-2.5 text-xs justify-center font-bold">
                Mulai Buka Shift Kasir Sekarang
              </button>
            </form>
          </div>
        )}

        {/* Shift History Table */}
        <div className="bg-[#181820] border border-[#282836] p-6 rounded-2xl space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-red-500" />
              <span>Riwayat Audit Rekonsiliasi Shift Kasir</span>
            </div>
            <span className="text-xs text-gray-400">{shifts.length} Total Shift Tercatat</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#282836] text-gray-400 bg-[#14141a]">
                  <th className="py-3 px-3">No Shift</th>
                  <th className="py-3 px-3">Kasir</th>
                  <th className="py-3 px-3">Buka - Tutup</th>
                  <th className="py-3 px-3">Saldo Awal</th>
                  <th className="py-3 px-3">Sales Cash</th>
                  <th className="py-3 px-3">Sales Transfer</th>
                  <th className="py-3 px-3">Hasil Fisik Cash</th>
                  <th className="py-3 px-3">Hasil Fisik Transfer</th>
                  <th className="py-3 px-3">Selisih Cash</th>
                  <th className="py-3 px-3">Audit Rekonsiliasi</th>
                  <th className="py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#282836]">
                {shifts.map((s) => (
                  <tr key={s.id} className="hover:bg-[#14141a] transition-colors">
                    <td className="py-3 px-3 font-bold text-white font-mono">{s.shiftNumber}</td>
                    <td className="py-3 px-3 text-gray-300 font-semibold">{s.cashierName}</td>
                    <td className="py-3 px-3 text-gray-400 text-[11px]">{s.openedAt} {s.closedAt ? `→ ${s.closedAt}` : ''}</td>
                    <td className="py-3 px-3 text-white">Rp {s.startingCash.toLocaleString('id-ID')}</td>
                    <td className="py-3 px-3 text-emerald-400 font-semibold">Rp {s.cashSalesTotal.toLocaleString('id-ID')}</td>
                    <td className="py-3 px-3 text-blue-400 font-semibold">Rp {s.transferSalesTotal.toLocaleString('id-ID')}</td>
                    <td className="py-3 px-3 font-bold text-white">{s.actualCash !== undefined ? `Rp ${s.actualCash.toLocaleString('id-ID')}` : '-'}</td>
                    <td className="py-3 px-3 font-bold text-white">{s.actualTransfer !== undefined ? `Rp ${s.actualTransfer.toLocaleString('id-ID')}` : '-'}</td>
                    <td className="py-3 px-3 font-bold">
                      {s.difference !== undefined ? (
                        <span className={s.difference === 0 ? 'text-emerald-400' : s.difference < 0 ? 'text-red-400' : 'text-amber-400'}>
                          {s.difference === 0 ? 'Rp 0 (Pas)' : s.difference > 0 ? `+Rp ${s.difference.toLocaleString('id-ID')}` : `-Rp ${Math.abs(s.difference).toLocaleString('id-ID')}`}
                        </span>
                      ) : '-'}
                    </td>
                    <td className="py-3 px-3">
                      {s.status === 'closed' ? (
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${
                          s.auditStatus === 'matched' || s.difference === 0
                            ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/30'
                            : 'bg-red-950/40 text-red-300 border-red-500/30'
                        }`}>
                          {s.auditStatus === 'matched' || s.difference === 0 ? '✓ MATCH' : '⚠️ DISCREPANCY'}
                        </span>
                      ) : (
                        <span className="text-[10px] text-gray-500">Sedang Berjalan</span>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${s.status === 'open' ? 'badge-green' : 'badge-amber'}`}>
                        {s.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── MODAL 1: BLIND COUNT INPUT FORM (TIDAK ADA CONTEKAN TOTAL SISTEM) ── */}
        {showBlindModal && activeShift && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-lg p-6 rounded-2xl space-y-5 shadow-2xl animate-fade-in">
              <div className="flex items-center gap-3 border-b border-[#282836] pb-3">
                <div className="w-10 h-10 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center shrink-0">
                  <EyeOff className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-white">Blind Count Audit Tutup Kasir</h3>
                  <p className="text-xs text-gray-400">Shift: <strong className="text-white">{activeShift.shiftNumber}</strong> ({activeShift.cashierName})</p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-amber-300 text-xs space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-amber-400" />
                  <span>Aturan Blind Audit Jubelio &amp; Accounting</span>
                </div>
                <p className="text-[11px] text-amber-200/90 leading-relaxed">
                  Harap hitung uang fisik tunai di laci dan rekap total bukti transfer/slip bank Anda secara manual. Angka ekspektasi sistem sengaja disembunyikan untuk keperluan validasi audit.
                </p>
              </div>

              <form onSubmit={handleBlindSubmit} className="space-y-4 text-xs">
                {/* Field 1: Fisik Cash */}
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-200 flex items-center gap-1.5">
                    <DollarSign className="w-4 h-4 text-emerald-400" />
                    <span>Hitungan Fisik Uang Tunai di Laci (Cash Fisik) *</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Masukkan total hitungan fisik uang kertas & koin (Rp)..."
                    value={blindCash}
                    onChange={(e) => setBlindCash(e.target.value)}
                    className="input-field text-sm font-bold text-emerald-400"
                    required
                  />
                  <span className="text-[10px] text-gray-500 block">Total seluruh uang cash yang ada di cash drawer saat ini.</span>
                </div>

                {/* Field 2: Rekap Transfer */}
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-200 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-blue-400" />
                    <span>Rekap Total Bukti Transfer / Slip EDC Bank *</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Masukkan total rekap slip transfer bank (Rp)..."
                    value={blindTransfer}
                    onChange={(e) => setBlindTransfer(e.target.value)}
                    className="input-field text-sm font-bold text-blue-400"
                    required
                  />
                  <span className="text-[10px] text-gray-500 block">Total nominal seluruh bukti transfer &amp; slip pembayaran yang Anda terima.</span>
                </div>

                {/* Field 3: Catatan Shift */}
                <div className="space-y-1.5">
                  <label className="font-bold text-gray-300">Catatan / Keterangan Penutupan Kasir</label>
                  <input
                    type="text"
                    placeholder="mis: Operasional shift lancar, uang fisik cocok..."
                    value={closeNotes}
                    onChange={(e) => setCloseNotes(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#282836]">
                  <button
                    type="button"
                    onClick={() => setShowBlindModal(false)}
                    className="btn-secondary text-xs px-4"
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn-primary text-xs px-5 bg-red-600 hover:bg-red-700 font-bold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Submit &amp; Buka Rekonsiliasi Audit →</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── MODAL 2: AUDIT RECONCILIATION RESULT REPORT (DISCLOSE SISTEM VS FISIK) ── */}
        {auditResult && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-xl p-6 rounded-2xl space-y-5 shadow-2xl animate-fade-in">
              <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    auditResult.isMatched ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {auditResult.isMatched ? <CheckCircle2 className="w-6 h-6" /> : <AlertTriangle className="w-6 h-6" />}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-white">Hasil Rekonsiliasi Audit Shift Kasir</h3>
                    <p className="text-xs text-gray-400">Shift: <strong className="text-white">{auditResult.shiftNumber}</strong> ({auditResult.cashierName})</p>
                  </div>
                </div>

                <span className={`text-xs px-3 py-1 rounded-full font-bold border ${
                  auditResult.isMatched
                    ? 'bg-emerald-950/50 text-emerald-300 border-emerald-500/40'
                    : 'bg-red-950/50 text-red-300 border-red-500/40'
                }`}>
                  {auditResult.isMatched ? '✓ AUDIT MATCH (SESUAI)' : '⚠️ SELISIH TERDETEKSI'}
                </span>
              </div>

              {/* Breakdown Table */}
              <div className="overflow-hidden rounded-xl border border-[#282836]">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-[#14141a] text-gray-400 border-b border-[#282836]">
                      <th className="py-2.5 px-3">Komponen Kas</th>
                      <th className="py-2.5 px-3">Ekspektasi Sistem</th>
                      <th className="py-2.5 px-3">Hitungan Fisik</th>
                      <th className="py-2.5 px-3">Selisih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#282836] bg-[#181820]">
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-white">Kas Tunai di Laci</td>
                      <td className="py-2.5 px-3 text-gray-300">Rp {auditResult.expectedCash.toLocaleString('id-ID')}</td>
                      <td className="py-2.5 px-3 text-emerald-400 font-bold">Rp {auditResult.actualCash.toLocaleString('id-ID')}</td>
                      <td className="py-2.5 px-3 font-extrabold">
                        <span className={auditResult.cashDiff === 0 ? 'text-emerald-400' : auditResult.cashDiff < 0 ? 'text-red-400' : 'text-amber-400'}>
                          {auditResult.cashDiff === 0 ? 'Rp 0 (Cocok)' : `Rp ${auditResult.cashDiff.toLocaleString('id-ID')}`}
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-3 font-semibold text-white">Rekap Transfer Bank</td>
                      <td className="py-2.5 px-3 text-gray-300">Rp {auditResult.expectedTransfer.toLocaleString('id-ID')}</td>
                      <td className="py-2.5 px-3 text-blue-400 font-bold">Rp {auditResult.actualTransfer.toLocaleString('id-ID')}</td>
                      <td className="py-2.5 px-3 font-extrabold">
                        <span className={auditResult.transferDiff === 0 ? 'text-emerald-400' : auditResult.transferDiff < 0 ? 'text-red-400' : 'text-amber-400'}>
                          {auditResult.transferDiff === 0 ? 'Rp 0 (Cocok)' : `Rp ${auditResult.transferDiff.toLocaleString('id-ID')}`}
                        </span>
                      </td>
                    </tr>
                    <tr className="bg-[#14141a] font-bold border-t border-[#282836]">
                      <td className="py-3 px-3 text-white uppercase text-[11px]">Total Omset Shift</td>
                      <td className="py-3 px-3 text-white">Rp {auditResult.totalExpected.toLocaleString('id-ID')}</td>
                      <td className="py-3 px-3 text-white">Rp {auditResult.totalActual.toLocaleString('id-ID')}</td>
                      <td className="py-3 px-3 font-extrabold">
                        <span className={auditResult.totalDiff === 0 ? 'text-emerald-400' : 'text-red-400'}>
                          {auditResult.totalDiff === 0 ? '✓ MATCH 100%' : `Selisih: Rp ${auditResult.totalDiff.toLocaleString('id-ID')}`}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Accounting Integrated Notification */}
              <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>Hasil rekonsiliasi audit shift kasir telah tersimpan ke Jurnal Keuangan &amp; Modul Accounting.</span>
              </div>

              <div className="flex justify-end pt-2 border-t border-[#282836]">
                <button
                  onClick={() => setAuditResult(null)}
                  className="btn-primary text-xs px-6 py-2"
                >
                  Tutup Laporan Rekonsiliasi
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
