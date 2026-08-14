'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { Customer } from '@/lib/poboData';
import { CreditCard, DollarSign, CheckCircle2, Search, ArrowRight, User } from 'lucide-react';

export default function PiutangPage() {
  const { customers, payPiutang } = useData();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustToPay, setSelectedCustToPay] = useState<Customer | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);

  const customersWithPiutang = customers.filter((c) => c.piutangBalance > 0);
  const filteredList = customersWithPiutang.filter(
    (c) => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.phone.includes(searchTerm)
  );

  const totalPiutangAll = customersWithPiutang.reduce((sum, c) => sum + c.piutangBalance, 0);

  const handleSettlePiutang = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustToPay || payAmount <= 0) return;

    payPiutang(selectedCustToPay.id, payAmount);
    alert(`Pembayaran Piutang Sebesar Rp ${payAmount.toLocaleString('id-ID')} Berhasil Disimpan!`);
    setSelectedCustToPay(null);
    setPayAmount(0);
  };

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#282836] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-400" />
              <span>Track Piutang Customer (Sisa DP Terkoneksi ke POS)</span>
            </h1>
            <p className="text-xs text-gray-400">
              Pelacakan sisa pembayaran Down Payment (DP) pelanggan secara real-time dan opsi pelunasan langsung.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-500/30 text-xs">
            <span className="text-gray-400 block font-semibold">Total Piutang Berjalan:</span>
            <strong className="text-base text-blue-400 font-extrabold">Rp {totalPiutangAll.toLocaleString('id-ID')}</strong>
          </div>
        </div>

        {/* Search */}
        <div className="bg-[#181820] border border-[#282836] p-4 rounded-2xl">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Cari pelanggan piutang berdasarkan nama atau WA..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-9 text-xs"
            />
          </div>
        </div>

        {/* Piutang Table */}
        <div className="bg-[#181820] border border-[#282836] p-6 rounded-2xl space-y-4">
          <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">
            Daftar Tagihan Piutang Customer ({filteredList.length})
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#282836] text-gray-400">
                  <th className="py-2.5 px-3">Kode Customer</th>
                  <th className="py-2.5 px-3">Nama Pelanggan</th>
                  <th className="py-2.5 px-3">No HP / Email</th>
                  <th className="py-2.5 px-3">Total Belanja</th>
                  <th className="py-2.5 px-3">Sisa Piutang DP</th>
                  <th className="py-2.5 px-3 text-right">Aksi Pelunasan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#282836]">
                {filteredList.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-gray-500">
                      Tidak ada piutang customer saat ini. Semua tagihan DP lunas!
                    </td>
                  </tr>
                ) : (
                  filteredList.map((c) => (
                    <tr key={c.id} className="hover:bg-[#14141a]">
                      <td className="py-3 px-3 font-mono font-bold text-gray-300">{c.code}</td>
                      <td className="py-3 px-3 font-bold text-white">{c.name}</td>
                      <td className="py-3 px-3 text-gray-400">{c.phone}</td>
                      <td className="py-3 px-3 text-white">Rp {c.totalSpent.toLocaleString('id-ID')}</td>
                      <td className="py-3 px-3 font-extrabold text-blue-400">
                        Rp {c.piutangBalance.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => {
                            setSelectedCustToPay(c);
                            setPayAmount(c.piutangBalance);
                          }}
                          className="btn-primary py-1.5 px-3 text-[11px] bg-blue-600 hover:bg-blue-700"
                        >
                          <DollarSign className="w-3.5 h-3.5" />
                          <span>Bayar Pelunasan</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Settle Payment */}
        {selectedCustToPay && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4">
              <h3 className="font-extrabold text-sm text-white">Form Pelunasan Piutang DP</h3>
              <div className="p-3 rounded-xl bg-[#14141a] text-xs space-y-1">
                <div className="text-gray-400">Pelanggan: <strong className="text-white">{selectedCustToPay.name}</strong></div>
                <div className="text-gray-400">Sisa Tagihan DP: <strong className="text-blue-400">Rp {selectedCustToPay.piutangBalance.toLocaleString('id-ID')}</strong></div>
              </div>

              <form onSubmit={handleSettlePiutang} className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Nominal Pembayaran (Rp)</label>
                  <input
                    type="number"
                    max={selectedCustToPay.piutangBalance}
                    value={payAmount}
                    onChange={(e) => setPayAmount(Number(e.target.value))}
                    className="input-field text-sm"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setSelectedCustToPay(null)} className="btn-secondary">
                    Batal
                  </button>
                  <button type="submit" className="btn-primary bg-blue-600 hover:bg-blue-700">
                    Proses Pelunasan Piutang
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
