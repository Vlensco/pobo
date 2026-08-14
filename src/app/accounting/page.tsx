'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { Customer } from '@/lib/poboData';
import {
  CreditCard, FileSpreadsheet, DollarSign, Search, CheckCircle2, Download,
  TrendingUp, Wallet, AlertTriangle, ArrowUpRight, Calendar, User
} from 'lucide-react';

export default function AccountingPage() {
  const { customers, orders, payPiutang } = useData();

  const [activeTab, setActiveTab] = useState<'piutang' | 'reports'>('piutang');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustToPay, setSelectedCustToPay] = useState<Customer | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);

  // Filter customers with piutang
  const piutangCustomers = customers.filter((c) => c.piutangBalance > 0);
  const totalPiutangBalance = customers.reduce((sum, c) => sum + c.piutangBalance, 0);

  // Financial Report Summaries
  const totalOmsetSales = orders.reduce((sum, o) => sum + o.grandTotal, 0);
  const totalPaidCash = orders.filter((o) => o.paymentType === 'Cash').reduce((sum, o) => sum + o.paidAmount, 0);
  const totalPaidTransfer = orders.filter((o) => o.paymentType === 'Transfer').reduce((sum, o) => sum + o.paidAmount, 0);

  const handlePayPiutangSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustToPay || payAmount <= 0) return;
    payPiutang(selectedCustToPay.id, payAmount);
    alert(`Pembayaran pelunasan piutang Rp ${payAmount.toLocaleString('id-ID')} untuk ${selectedCustToPay.name} berhasil dicatat!`);
    setSelectedCustToPay(null);
    setPayAmount(0);
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#282836] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-red-500" />
              <span>Modul Accounting & Keuangan (Track Piutang & Laporan)</span>
            </h1>
            <p className="text-xs text-gray-400">
              Pusat pelacakan sisa piutang DP pelanggan, penerimaan pembayaran pelunasan, dan unduh laporan transaksi keuangan sales.
            </p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-2 border-b border-[#282836] pb-2">
          <button
            onClick={() => setActiveTab('piutang')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'piutang'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-[#181820] text-gray-400 hover:text-white border border-[#282836]'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Track Piutang Customer (Rp {totalPiutangBalance.toLocaleString('id-ID')})</span>
          </button>

          <button
            onClick={() => setActiveTab('reports')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'reports'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-[#181820] text-gray-400 hover:text-white border border-[#282836]'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Laporan Transaksi & Keuangan</span>
          </button>
        </div>

        {/* Tab 1: Track Piutang */}
        {activeTab === 'piutang' && (
          <div className="space-y-5">
            {/* Top Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#181820] border border-[#282836] space-y-1">
                <div className="text-[11px] font-bold text-gray-400 uppercase">Total Piutang Belum Lunas</div>
                <div className="text-2xl font-extrabold text-amber-400">Rp {totalPiutangBalance.toLocaleString('id-ID')}</div>
              </div>

              <div className="p-4 rounded-2xl bg-[#181820] border border-[#282836] space-y-1">
                <div className="text-[11px] font-bold text-gray-400 uppercase">Jumlah Pelanggan Memiliki DP Partial</div>
                <div className="text-2xl font-extrabold text-white">{piutangCustomers.length} <span className="text-xs font-normal text-gray-400">Orang</span></div>
              </div>

              <div className="p-4 rounded-2xl bg-[#181820] border border-[#282836] space-y-1">
                <div className="text-[11px] font-bold text-gray-400 uppercase">Total Transaksi Selesai</div>
                <div className="text-2xl font-extrabold text-emerald-400">{orders.length} <span className="text-xs font-normal text-gray-400">Nota</span></div>
              </div>
            </div>

            {/* Piutang Table */}
            <div className="bg-[#181820] border border-[#282836] rounded-2xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-[#282836] flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">Daftar Pelanggan Memiliki Piutang DP</span>
                <span className="text-xs text-gray-400">Catat penerimaan sisa bayar di tombol "Bayar Piutang"</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#14141a] border-b border-[#282836] text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      <th className="py-3.5 px-4">Kode & Pelanggan</th>
                      <th className="py-3.5 px-4">No. Telepon / WA</th>
                      <th className="py-3.5 px-4">Total Belanja Kumulatif</th>
                      <th className="py-3.5 px-4">Sisa Piutang DP</th>
                      <th className="py-3.5 px-4 text-right">Aksi Pelunasan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#282836] text-xs">
                    {piutangCustomers.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-gray-500">
                          Tidak ada piutang pending. Seluruh transaksi 100% Lunas!
                        </td>
                      </tr>
                    ) : (
                      piutangCustomers.map((cust) => (
                        <tr key={cust.id} className="hover:bg-[#1f1f2c] transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white text-xs">{cust.name}</div>
                            <div className="text-[10px] font-mono text-gray-400">{cust.code}</div>
                          </td>

                          <td className="py-3.5 px-4 text-gray-300">
                            {cust.phone}
                          </td>

                          <td className="py-3.5 px-4 font-bold text-gray-200">
                            Rp {cust.totalSpent.toLocaleString('id-ID')}
                          </td>

                          <td className="py-3.5 px-4 font-extrabold text-amber-400">
                            Rp {cust.piutangBalance.toLocaleString('id-ID')}
                          </td>

                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => {
                                setSelectedCustToPay(cust);
                                setPayAmount(cust.piutangBalance);
                              }}
                              className="btn-primary text-xs py-1 px-3 bg-emerald-600 hover:bg-emerald-700"
                            >
                              <DollarSign className="w-3.5 h-3.5" />
                              <span>Bayar Piutang</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Laporan */}
        {activeTab === 'reports' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#181820] border border-[#282836] space-y-1">
                <div className="text-[11px] font-bold text-gray-400 uppercase">Total Pendapatan Sales</div>
                <div className="text-2xl font-extrabold text-red-400">Rp {totalOmsetSales.toLocaleString('id-ID')}</div>
              </div>

              <div className="p-4 rounded-2xl bg-[#181820] border border-[#282836] space-y-1">
                <div className="text-[11px] font-bold text-gray-400 uppercase">Penerimaan Tunai (Cash)</div>
                <div className="text-2xl font-extrabold text-emerald-400">Rp {totalPaidCash.toLocaleString('id-ID')}</div>
              </div>

              <div className="p-4 rounded-2xl bg-[#181820] border border-[#282836] space-y-1">
                <div className="text-[11px] font-bold text-gray-400 uppercase">Penerimaan Bank Transfer</div>
                <div className="text-2xl font-extrabold text-blue-400">Rp {totalPaidTransfer.toLocaleString('id-ID')}</div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#181820] border border-[#282836] space-y-4">
              <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                <h3 className="font-extrabold text-base text-white">Unduh Laporan Keuangan POS</h3>
                <button
                  onClick={() => alert('Laporan Keuangan POS berhasil diunduh dalam format Excel!')}
                  className="btn-primary text-xs py-2 px-4"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Excel (.xlsx)</span>
                </button>
              </div>

              <p className="text-xs text-gray-400">
                Ekspor rincian pemasukan tunai, transfer bank, sisa piutang DP, dan omset harian seluruh transaksi POS ke format laporan Excel.
              </p>
            </div>
          </div>
        )}

        {/* ── Modal Settlement Pay Piutang ─────────────────────────────────── */}
        {selectedCustToPay && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4 shadow-2xl">
              <h3 className="font-extrabold text-base text-white">Catat Pelunasan Piutang</h3>
              <p className="text-xs text-gray-400">Pelanggan: <strong className="text-white">{selectedCustToPay.name}</strong> ({selectedCustToPay.code})</p>

              <form onSubmit={handlePayPiutangSubmit} className="space-y-3 text-xs">
                <div>
                  <label className="font-bold text-gray-300 block mb-1">Nominal Pembayaran Pelunasan (Rp)</label>
                  <input
                    type="number"
                    max={selectedCustToPay.piutangBalance}
                    required
                    value={payAmount}
                    onChange={(e) => setPayAmount(Number(e.target.value))}
                    className="input-field text-xs font-bold text-emerald-400"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCustToPay(null)}
                    className="btn-secondary text-xs"
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn-primary text-xs bg-emerald-600 hover:bg-emerald-700">
                    Simpan Pelunasan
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
