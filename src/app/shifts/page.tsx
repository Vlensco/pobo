'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { Clock, DollarSign, CreditCard, ShieldCheck, CheckCircle2, AlertCircle, Plus, FileText } from 'lucide-react';

export default function ShiftsPage() {
  const { shifts, activeShift, openShift, closeShift } = useData();
  const { user } = useAuth();

  // Open Shift Form
  const [startingCash, setStartingCash] = useState<number>(500000);
  const [openNotes, setOpenNotes] = useState<string>('Shift Kasir Operasional');

  // Close Shift Form
  const [actualCash, setActualCash] = useState<number>(0);
  const [showCloseModal, setShowCloseModal] = useState(false);

  const handleOpenShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    openShift(startingCash, user.id, user.name, openNotes);
    alert('Shift Kasir Berhasil Dibuka!');
  };

  const handleCloseShift = (e: React.FormEvent) => {
    e.preventDefault();
    closeShift(actualCash);
    setShowCloseModal(false);
    alert('Shift Kasir Berhasil Ditutup & Diaudit!');
  };

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#282836] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-red-500" />
              <span>Shift Kasir & Buka / Tutup Kasir (Seperti Jubelio)</span>
            </h1>
            <p className="text-xs text-gray-400">
              Sistem rekonsiliasi kasir: kelola saldo awal, rekap total penjualan cash/transfer/DP, dan hitung selisih fisiknya.
            </p>
          </div>
        </div>

        {/* Active Shift Dashboard or Open Shift Form */}
        {activeShift ? (
          <div className="bg-[#181820] border border-[#282836] p-6 rounded-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#282836] pb-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                <div>
                  <h2 className="text-base font-extrabold text-white">{activeShift.shiftNumber} (AKTIF)</h2>
                  <p className="text-xs text-gray-400">Kasir: <strong className="text-white">{activeShift.cashierName}</strong> | Buka: {activeShift.openedAt}</p>
                </div>
              </div>

              <button
                onClick={() => {
                  setActualCash(activeShift.expectedCash);
                  setShowCloseModal(true);
                }}
                className="btn-primary text-xs bg-red-600 hover:bg-red-700"
              >
                Tutup Shift & Audit Fisik Cash →
              </button>
            </div>

            {/* Live Figures Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#14141a] border border-[#282836] space-y-1">
                <span className="text-[11px] text-gray-400 font-bold uppercase">Saldo Awal Cash</span>
                <div className="text-lg font-bold text-white">Rp {activeShift.startingCash.toLocaleString('id-ID')}</div>
              </div>

              <div className="p-4 rounded-xl bg-[#14141a] border border-[#282836] space-y-1">
                <span className="text-[11px] text-emerald-400 font-bold uppercase">+ Penjualan Cash</span>
                <div className="text-lg font-bold text-emerald-400">Rp {activeShift.cashSalesTotal.toLocaleString('id-ID')}</div>
              </div>

              <div className="p-4 rounded-xl bg-[#14141a] border border-[#282836] space-y-1">
                <span className="text-[11px] text-blue-400 font-bold uppercase">Penjualan Transfer</span>
                <div className="text-lg font-bold text-blue-400">Rp {activeShift.transferSalesTotal.toLocaleString('id-ID')}</div>
              </div>

              <div className="p-4 rounded-xl bg-[#14141a] border border-amber-500/30 bg-amber-950/20 space-y-1">
                <span className="text-[11px] text-amber-300 font-bold uppercase">Ekspektasi Fisik Cash</span>
                <div className="text-lg font-extrabold text-amber-300">Rp {activeShift.expectedCash.toLocaleString('id-ID')}</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#181820] border border-[#282836] p-6 rounded-2xl space-y-4 max-w-lg mx-auto">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Plus className="w-5 h-5 text-red-500" />
              <span>Buka Shift Kasir Baru</span>
            </h2>
            <form onSubmit={handleOpenShift} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-bold text-gray-300">Saldo Awal Modal Cash (Rp)</label>
                <input
                  type="number"
                  value={startingCash}
                  onChange={(e) => setStartingCash(Number(e.target.value))}
                  className="input-field text-sm"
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

              <button type="submit" className="w-full btn-primary py-2.5 text-xs justify-center">
                Mulai Buka Shift Kasir
              </button>
            </form>
          </div>
        )}

        {/* Shift History Table */}
        <div className="bg-[#181820] border border-[#282836] p-6 rounded-2xl space-y-4">
          <div className="text-sm font-bold text-white">Riwayat Audit Shift Kasir</div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#282836] text-gray-400">
                  <th className="py-2.5 px-3">No Shift</th>
                  <th className="py-2.5 px-3">Kasir</th>
                  <th className="py-2.5 px-3">Buka - Tutup</th>
                  <th className="py-2.5 px-3">Saldo Awal</th>
                  <th className="py-2.5 px-3">Sales Cash</th>
                  <th className="py-2.5 px-3">Sales Transfer</th>
                  <th className="py-2.5 px-3">Hasil Fisik Cash</th>
                  <th className="py-2.5 px-3">Selisih</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#282836]">
                {shifts.map((s) => (
                  <tr key={s.id} className="hover:bg-[#14141a]">
                    <td className="py-3 px-3 font-bold text-white">{s.shiftNumber}</td>
                    <td className="py-3 px-3 text-gray-300">{s.cashierName}</td>
                    <td className="py-3 px-3 text-gray-400">{s.openedAt} {s.closedAt ? `- ${s.closedAt}` : ''}</td>
                    <td className="py-3 px-3 text-white">Rp {s.startingCash.toLocaleString('id-ID')}</td>
                    <td className="py-3 px-3 text-emerald-400 font-semibold">Rp {s.cashSalesTotal.toLocaleString('id-ID')}</td>
                    <td className="py-3 px-3 text-blue-400 font-semibold">Rp {s.transferSalesTotal.toLocaleString('id-ID')}</td>
                    <td className="py-3 px-3 font-bold text-white">{s.actualCash ? `Rp ${s.actualCash.toLocaleString('id-ID')}` : '-'}</td>
                    <td className="py-3 px-3 font-bold">
                      {s.difference !== undefined ? (
                        <span className={s.difference === 0 ? 'text-emerald-400' : s.difference < 0 ? 'text-red-400' : 'text-amber-400'}>
                          Rp {s.difference.toLocaleString('id-ID')}
                        </span>
                      ) : '-'}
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

        {/* Modal Tutup Kasir */}
        {showCloseModal && activeShift && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4">
              <h3 className="font-extrabold text-sm text-white">Form Audit & Tutup Kasir</h3>

              <div className="p-3 rounded-xl bg-[#14141a] border border-[#282836] space-y-1.5 text-xs">
                <div className="flex justify-between text-gray-300">
                  <span>Ekspektasi Cash Laci:</span>
                  <span className="font-bold text-amber-300">Rp {activeShift.expectedCash.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <form onSubmit={handleCloseShift} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Hitungan Fisik Cash di Laci (Rp)</label>
                  <input
                    type="number"
                    value={actualCash}
                    onChange={(e) => setActualCash(Number(e.target.value))}
                    className="input-field text-sm"
                    required
                  />
                </div>

                <div className="p-3 rounded-xl bg-[#242432] text-xs flex items-center justify-between">
                  <span>Perhitungan Selisih:</span>
                  <strong className={actualCash - activeShift.expectedCash === 0 ? 'text-emerald-400' : 'text-red-400'}>
                    Rp {(actualCash - activeShift.expectedCash).toLocaleString('id-ID')}
                  </strong>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowCloseModal(false)} className="btn-secondary text-xs">
                    Batal
                  </button>
                  <button type="submit" className="btn-primary text-xs">
                    Konfirmasi Tutup Kasir
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
