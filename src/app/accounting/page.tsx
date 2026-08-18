'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { Customer, POSOrder } from '@/lib/poboData';
import {
  CreditCard, FileSpreadsheet, DollarSign, Search, CheckCircle2, Download,
  TrendingUp, Wallet, AlertTriangle, ArrowUpRight, Calendar, User, ShieldCheck, Check, Clock
} from 'lucide-react';

export default function AccountingPage() {
  const { customers, orders, shifts, payPiutang, recordOrderPayment } = useData();

  const [activeTab, setActiveTab] = useState<'piutang' | 'transactions' | 'audit_shifts'>('piutang');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustToPay, setSelectedCustToPay] = useState<Customer | null>(null);
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<'Cash' | 'Transfer'>('Transfer');

  // Filter customers with piutang
  const piutangCustomers = customers.filter((c) => c.piutangBalance > 0);
  const totalPiutangBalance = customers.reduce((sum, c) => sum + c.piutangBalance, 0);

  // Financial Report Summaries
  const totalOmsetSales = orders.reduce((sum, o) => sum + o.grandTotal, 0);
  const totalPaidCash = orders.filter((o) => o.paymentType === 'Cash').reduce((sum, o) => sum + o.paidAmount, 0);
  const totalPaidTransfer = orders.filter((o) => o.paymentType === 'Transfer').reduce((sum, o) => sum + o.paidAmount, 0);
  const totalPaidAll = orders.reduce((sum, o) => sum + o.paidAmount, 0);

  const handlePayPiutangSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustToPay || payAmount <= 0) return;

    payPiutang(selectedCustToPay.id, payAmount);
    alert(`Pembayaran pelunasan piutang Rp ${payAmount.toLocaleString('id-ID')} untuk ${selectedCustToPay.name} berhasil dicatat di Accounting!`);
    setSelectedCustToPay(null);
    setPayAmount(0);
  };

  // Export Data to CSV
  const handleExportCSV = (type: 'piutang' | 'transactions' | 'audit_shifts') => {
    let csvContent = 'data:text/csv;charset=utf-8,';

    if (type === 'piutang') {
      csvContent += 'Kode Pelanggan,Nama Pelanggan,No WhatsApp,Total Transaksi,Sisa Piutang DP\n';
      piutangCustomers.forEach((c) => {
        csvContent += `"${c.code}","${c.name}","${c.phone}","${c.totalSpent}","${c.piutangBalance}"\n`;
      });
    } else if (type === 'transactions') {
      csvContent += 'No Invoice,Pelanggan,Tim,Tanggal,Tahap,Metode,Grand Total,Dibayar,Sisa Piutang,Status Bayar,Status Ambil\n';
      orders.forEach((o) => {
        csvContent += `"${o.invoiceNumber || o.posNumber}","${o.customerName}","${o.teamName || '-'}","${o.date}","${o.currentStage || 'Sales'}","${o.paymentType}","${o.grandTotal}","${o.paidAmount}","${o.remainingBalance}","${o.paymentStatus}","${o.isPickedUp ? 'Sudah Diambil' : 'Belum Diambil'}"\n`;
      });
    } else {
      csvContent += 'Shift No,Kasir,Waktu Buka,Waktu Tutup,Fisik Cash,Sistem Cash,Selisih Cash,Fisik Transfer,Sistem Transfer,Selisih Transfer,Status Audit\n';
      shifts.forEach((s) => {
        csvContent += `"${s.shiftNumber}","${s.cashierName}","${s.openedAt}","${s.closedAt || '-'}","${s.actualCash ?? '-'}","${s.expectedCash ?? s.cashSalesTotal}","${s.difference ?? 0}","${s.actualTransfer ?? '-'}","${s.expectedTransfer ?? s.transferSalesTotal}","${s.transferDifference ?? 0}","${s.auditStatus || 'OK'}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `POBO_Accounting_${type}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#282836] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-red-500" />
              <span>Modul Accounting &amp; Keuangan (Live Piutang, Transaksi &amp; Blind Audit)</span>
            </h1>
            <p className="text-xs text-gray-400">
              Sinkronisasi otomatis kasir POS, audit rekonsiliasi kasir, track piutang DP customer, dan laporan transaksi real-time.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleExportCSV(activeTab)}
              className="btn-primary text-xs bg-emerald-600 hover:bg-emerald-700 font-bold shadow-md shadow-emerald-600/20 flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Export {activeTab.toUpperCase()} ke Excel / CSV</span>
            </button>
          </div>
        </div>

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-[#181820] border border-[#282836] space-y-1">
            <div className="text-[11px] font-bold text-gray-400 uppercase">Total Omset Penjualan</div>
            <div className="text-2xl font-extrabold text-red-500">Rp {totalOmsetSales.toLocaleString('id-ID')}</div>
            <div className="text-[10px] text-gray-400">Akumulasi {orders.length} transaksi</div>
          </div>

          <div className="p-4 rounded-2xl bg-[#181820] border border-[#282836] space-y-1">
            <div className="text-[11px] font-bold text-gray-400 uppercase">Penerimaan Kas Tunai</div>
            <div className="text-2xl font-extrabold text-emerald-400">Rp {totalPaidCash.toLocaleString('id-ID')}</div>
            <div className="text-[10px] text-emerald-500/80">Tercatat di laci kasir POS</div>
          </div>

          <div className="p-4 rounded-2xl bg-[#181820] border border-[#282836] space-y-1">
            <div className="text-[11px] font-bold text-gray-400 uppercase">Penerimaan Bank Transfer</div>
            <div className="text-2xl font-extrabold text-blue-400">Rp {totalPaidTransfer.toLocaleString('id-ID')}</div>
            <div className="text-[10px] text-blue-500/80">BCA, Mandiri, BRI &amp; QRIS</div>
          </div>

          <div className="p-4 rounded-2xl bg-[#181820] border border-amber-500/30 bg-amber-950/10 space-y-1">
            <div className="text-[11px] font-bold text-amber-400 uppercase">Total Piutang Berjalan (DP)</div>
            <div className="text-2xl font-extrabold text-amber-300">Rp {totalPiutangBalance.toLocaleString('id-ID')}</div>
            <div className="text-[10px] text-amber-400/80">{piutangCustomers.length} pelanggan belum lunas</div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-2 border-b border-[#282836] pb-2">
          <button
            onClick={() => setActiveTab('piutang')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'piutang'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-[#181820] text-gray-400 hover:text-white border border-[#282836]'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Track Piutang Customer ({piutangCustomers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('transactions')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'transactions'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-[#181820] text-gray-400 hover:text-white border border-[#282836]'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Laporan Transaksi Sales ({orders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('audit_shifts')}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'audit_shifts'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-[#181820] text-gray-400 hover:text-white border border-[#282836]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Rekap Blind Audit Kasir ({shifts.length})</span>
          </button>
        </div>

        {/* TAB 1: TRACK PIUTANG */}
        {activeTab === 'piutang' && (
          <div className="space-y-4">
            <div className="bg-[#181820] border border-[#282836] rounded-2xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-[#282836] flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Daftar Tagihan Piutang Customer Berjalan ({piutangCustomers.length})
                </span>
                <span className="text-xs text-gray-400">Total Piutang: Rp {totalPiutangBalance.toLocaleString('id-ID')}</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#14141a] border-b border-[#282836] text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      <th className="py-3.5 px-4">Kode &amp; Pelanggan</th>
                      <th className="py-3.5 px-4">No WhatsApp</th>
                      <th className="py-3.5 px-4">Pesanan Terkait</th>
                      <th className="py-3.5 px-4">Total Belanja</th>
                      <th className="py-3.5 px-4">Sisa Piutang DP</th>
                      <th className="py-3.5 px-4 text-right">Aksi Pelunasan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#282836] text-xs">
                    {piutangCustomers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-gray-500">
                          Tidak ada piutang pending. Seluruh invoice POS telah 100% Lunas!
                        </td>
                      </tr>
                    ) : (
                      piutangCustomers.map((cust) => {
                        const custOrders = orders.filter((o) => o.customerId === cust.id || o.customerName.toLowerCase() === cust.name.toLowerCase());
                        return (
                          <tr key={cust.id} className="hover:bg-[#1f1f2c] transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="font-bold text-white text-xs">{cust.name}</div>
                              <div className="text-[10px] font-mono text-gray-400">{cust.code}</div>
                            </td>

                            <td className="py-3.5 px-4 text-gray-300">
                              {cust.phone}
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="space-y-1">
                                {custOrders.map((co) => (
                                  <div key={co.id} className="flex items-center gap-1.5 text-[11px]">
                                    <span className="font-mono text-red-400">{co.invoiceNumber || co.posNumber}</span>
                                    <span className={`text-[9px] px-1.5 rounded font-bold ${co.paymentStatus === 'Lunas' ? 'badge-green' : 'badge-amber'}`}>
                                      {co.paymentStatus}
                                    </span>
                                  </div>
                                ))}
                              </div>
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
                                className="btn-primary text-xs py-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 font-bold flex items-center gap-1 ml-auto shadow-sm"
                              >
                                <DollarSign className="w-3.5 h-3.5" />
                                <span>Bayar Pelunasan</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LAPORAN TRANSAKSI */}
        {activeTab === 'transactions' && (
          <div className="space-y-4">
            <div className="bg-[#181820] border border-[#282836] rounded-2xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-[#282836] flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Daftar Seluruh Transaksi POS ({orders.length})
                </span>
                <span className="text-xs text-gray-400">Total Omset: Rp {totalOmsetSales.toLocaleString('id-ID')}</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#14141a] border-b border-[#282836] text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      <th className="py-3.5 px-4">No Invoice</th>
                      <th className="py-3.5 px-4">Pelanggan</th>
                      <th className="py-3.5 px-4">Tahap Order</th>
                      <th className="py-3.5 px-4">Metode Bayar</th>
                      <th className="py-3.5 px-4">Grand Total</th>
                      <th className="py-3.5 px-4">Dibayar</th>
                      <th className="py-3.5 px-4">Sisa Piutang</th>
                      <th className="py-3.5 px-4">Status Bayar</th>
                      <th className="py-3.5 px-4">Pengambilan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#282836] text-xs">
                    {orders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-[#1f1f2c] transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-red-400 text-xs">
                          {ord.invoiceNumber || ord.posNumber}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{ord.customerName}</div>
                          {ord.teamName && <div className="text-[10px] text-gray-400">{ord.teamName}</div>}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-[#14141a] text-gray-300 border border-[#282836]">
                            {ord.currentStage || 'Sales'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-gray-300">{ord.paymentType}</span>
                        </td>
                        <td className="py-3.5 px-4 font-bold text-white">
                          Rp {ord.grandTotal.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-emerald-400">
                          Rp {ord.paidAmount.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-amber-400">
                          Rp {ord.remainingBalance.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                            ord.paymentStatus === 'Lunas'
                              ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/30'
                              : ord.paymentStatus === 'Unpaid'
                              ? 'bg-red-950/40 text-red-300 border border-red-500/30'
                              : 'bg-amber-950/40 text-amber-300 border border-amber-500/30'
                          }`}>
                            {ord.paymentStatus}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {ord.isPickedUp ? (
                            <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-emerald-950/40 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 w-fit">
                              <Check className="w-3 h-3" />
                              <span>Diambil</span>
                            </span>
                          ) : (
                            <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-amber-950/40 text-amber-300 border border-amber-500/30 flex items-center gap-1 w-fit">
                              <Clock className="w-3 h-3" />
                              <span>Belum</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: REKAP BLIND AUDIT KASIR */}
        {activeTab === 'audit_shifts' && (
          <div className="space-y-4">
            <div className="bg-[#181820] border border-[#282836] rounded-2xl overflow-hidden shadow-xl">
              <div className="p-4 border-b border-[#282836] flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Hasil Rekonsiliasi Blind Test Audit Shift Kasir ({shifts.length})
                </span>
                <span className="text-xs text-gray-400">Sinkronisasi Jubelio-Style ke Accounting</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#14141a] border-b border-[#282836] text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                      <th className="py-3.5 px-4">Shift &amp; Kasir</th>
                      <th className="py-3.5 px-4">Waktu Buka / Tutup</th>
                      <th className="py-3.5 px-4">Fisik Cash vs Sistem</th>
                      <th className="py-3.5 px-4">Selisih Cash</th>
                      <th className="py-3.5 px-4">Fisik Transfer vs Sistem</th>
                      <th className="py-3.5 px-4">Selisih Transfer</th>
                      <th className="py-3.5 px-4">Status Audit</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#282836] text-xs">
                    {shifts.map((sh) => {
                      const isMatch = sh.auditStatus === 'matched' || sh.auditStatus === 'MATCH' || (!sh.difference && !sh.transferDifference);
                      return (
                        <tr key={sh.id} className="hover:bg-[#1f1f2c] transition-colors">
                          <td className="py-3.5 px-4">
                            <div className="font-mono font-bold text-red-400">{sh.shiftNumber}</div>
                            <div className="text-[10px] text-gray-300">{sh.cashierName}</div>
                          </td>

                          <td className="py-3.5 px-4 text-gray-400 text-[11px]">
                            <div>Buka: {sh.openedAt}</div>
                            <div>Tutup: {sh.closedAt || 'Aktif (Berjalan)'}</div>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">
                              Fisik: Rp {(sh.actualCash ?? sh.cashSalesTotal).toLocaleString('id-ID')}
                            </div>
                            <div className="text-[10px] text-gray-400">
                              Sistem: Rp {(sh.expectedCash ?? sh.cashSalesTotal).toLocaleString('id-ID')}
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className={`font-mono font-bold ${
                              (sh.difference || 0) === 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}>
                              {(sh.difference || 0) === 0 ? 'Rp 0 (Pas)' : `Rp ${(sh.difference || 0).toLocaleString('id-ID')}`}
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            <div className="font-bold text-white">
                              Fisik: Rp {(sh.actualTransfer ?? sh.transferSalesTotal).toLocaleString('id-ID')}
                            </div>
                            <div className="text-[10px] text-gray-400">
                              Sistem: Rp {(sh.expectedTransfer ?? sh.transferSalesTotal).toLocaleString('id-ID')}
                            </div>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className={`font-mono font-bold ${
                              (sh.transferDifference || 0) === 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}>
                              {(sh.transferDifference || 0) === 0 ? 'Rp 0 (Pas)' : `Rp ${(sh.transferDifference || 0).toLocaleString('id-ID')}`}
                            </span>
                          </td>

                          <td className="py-3.5 px-4">
                            <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase ${
                              sh.status === 'open'
                                ? 'bg-blue-950/50 text-blue-300 border border-blue-500/40'
                                : isMatch
                                ? 'bg-emerald-950/50 text-emerald-300 border border-emerald-500/40'
                                : 'bg-red-950/50 text-red-300 border border-red-500/40'
                            }`}>
                              {sh.status === 'open' ? 'SHIFT AKTIF' : isMatch ? 'AUDIT MATCH (PAS)' : 'DISCREPANCY (SELISIH)'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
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
                  <button type="submit" className="btn-primary text-xs bg-emerald-600 hover:bg-emerald-700 font-bold">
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

