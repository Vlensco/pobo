'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { FileText, Download, FileSpreadsheet, Printer, Search, Filter } from 'lucide-react';

export default function ReportsPage() {
  const { orders, customers, shifts } = useData();

  const [activeTab, setActiveTab] = useState<'transaksi' | 'payment' | 'piutang'>('transaksi');

  // Excel Export Generator (CSV string download trigger)
  const downloadExcelReport = (type: 'transaksi' | 'payment' | 'piutang') => {
    let csvContent = 'data:text/csv;charset=utf-8,';

    if (type === 'transaksi') {
      csvContent += 'No Nota,Tipe POS,Pelanggan,Tanggal,Grand Total,Status Payment,Metode,Status AI Validasi\n';
      orders.forEach((o) => {
        csvContent += `"${o.posNumber}","${o.posType}","${o.customerName}","${o.date}","${o.grandTotal}","${o.paymentStatus}","${o.paymentType}","${o.aiValidationStatus}"\n`;
      });
    } else if (type === 'payment') {
      csvContent += 'No Nota,Pelanggan,Jenis Payment,Nominal Dibayar,Sisa Piutang DP,Metode Pembayaran\n';
      orders.forEach((o) => {
        csvContent += `"${o.posNumber}","${o.customerName}","${o.paymentStatus}","${o.paidAmount}","${o.remainingBalance}","${o.paymentType}"\n`;
      });
    } else {
      csvContent += 'Kode Customer,Nama Pelanggan,No Telepon,Total Belanja Kumulatif,Sisa Piutang DP\n';
      customers
        .filter((c) => c.piutangBalance > 0)
        .forEach((c) => {
          csvContent += `"${c.code}","${c.name}","${c.phone}","${c.totalSpent}","${c.piutangBalance}"\n`;
        });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `POBO_Report_${type}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#282836] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-red-500" />
              <span>Laporan Excel & PDF (Transaksi, Jenis Payment, Sisa DP/Piutang)</span>
            </h1>
            <p className="text-xs text-gray-400">
              Export rekapitulasi data POS dan Accounting dalam format Excel Spreadsheet (.csv / .xlsx) dan PDF.
            </p>
          </div>

          <button
            onClick={() => downloadExcelReport(activeTab)}
            className="btn-primary text-xs bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/30"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Download Excel ({activeTab.toUpperCase()})</span>
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-[#282836] pb-2">
          <button
            onClick={() => setActiveTab('transaksi')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'transaksi'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-[#181820] text-gray-400 hover:text-white border border-[#282836]'
            }`}
          >
            Laporan Transaksi POS
          </button>
          <button
            onClick={() => setActiveTab('payment')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'payment'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-[#181820] text-gray-400 hover:text-white border border-[#282836]'
            }`}
          >
            Laporan Jenis Payment (Cash vs Transfer)
          </button>
          <button
            onClick={() => setActiveTab('piutang')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'piutang'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-[#181820] text-gray-400 hover:text-white border border-[#282836]'
            }`}
          >
            Laporan Sisa DP (Piutang Customer)
          </button>
        </div>

        {/* Tab 1: Transaksi */}
        {activeTab === 'transaksi' && (
          <div className="bg-[#181820] border border-[#282836] p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">Preview Data Laporan Transaksi POS ({orders.length})</span>
              <span className="text-gray-400">Siap di-export ke Excel</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#282836] text-gray-400">
                    <th className="py-2 px-3">No Nota</th>
                    <th className="py-2 px-3">Tipe</th>
                    <th className="py-2 px-3">Pelanggan</th>
                    <th className="py-2 px-3">Tanggal</th>
                    <th className="py-2 px-3">Grand Total</th>
                    <th className="py-2 px-3">Status Payment</th>
                    <th className="py-2 px-3">AI Transfer Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#282836]">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-[#14141a]">
                      <td className="py-2.5 px-3 font-bold text-white font-mono">{o.posNumber}</td>
                      <td className="py-2.5 px-3 uppercase text-[10px] text-gray-400">{o.posType}</td>
                      <td className="py-2.5 px-3 font-semibold text-gray-200">{o.customerName}</td>
                      <td className="py-2.5 px-3 text-gray-400">{o.date}</td>
                      <td className="py-2.5 px-3 font-bold text-white">Rp {o.grandTotal.toLocaleString('id-ID')}</td>
                      <td className="py-2.5 px-3">
                        <span className={o.paymentStatus === 'Lunas' ? 'badge-green' : 'badge-amber'}>{o.paymentStatus}</span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={o.aiValidationStatus === 'validated' ? 'badge-green' : 'badge-amber'}>{o.aiValidationStatus}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Payment Breakdown */}
        {activeTab === 'payment' && (
          <div className="bg-[#181820] border border-[#282836] p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">Preview Data Laporan Jenis Payment</span>
              <span className="text-gray-400">Cash vs Transfer & Nominal Paid</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#282836] text-gray-400">
                    <th className="py-2 px-3">No Nota</th>
                    <th className="py-2 px-3">Pelanggan</th>
                    <th className="py-2 px-3">Metode Payment</th>
                    <th className="py-2 px-3">Status Payment</th>
                    <th className="py-2 px-3">Nominal Paid</th>
                    <th className="py-2 px-3">Sisa DP (Piutang)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#282836]">
                  {orders.map((o) => (
                    <tr key={o.id} className="hover:bg-[#14141a]">
                      <td className="py-2.5 px-3 font-bold text-white font-mono">{o.posNumber}</td>
                      <td className="py-2.5 px-3 text-gray-200">{o.customerName}</td>
                      <td className="py-2.5 px-3 font-bold text-red-400">{o.paymentType}</td>
                      <td className="py-2.5 px-3">{o.paymentStatus}</td>
                      <td className="py-2.5 px-3 font-bold text-emerald-400">Rp {o.paidAmount.toLocaleString('id-ID')}</td>
                      <td className="py-2.5 px-3 font-bold text-blue-400">Rp {o.remainingBalance.toLocaleString('id-ID')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 3: Piutang Customer */}
        {activeTab === 'piutang' && (
          <div className="bg-[#181820] border border-[#282836] p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">Preview Data Laporan Sisa DP / Piutang Customer</span>
              <span className="text-gray-400">Daftar Tagihan Aktif</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#282836] text-gray-400">
                    <th className="py-2 px-3">Kode Customer</th>
                    <th className="py-2 px-3">Nama Pelanggan</th>
                    <th className="py-2 px-3">No Telepon</th>
                    <th className="py-2 px-3">Total Belanja</th>
                    <th className="py-2 px-3">Sisa Piutang DP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#282836]">
                  {customers
                    .filter((c) => c.piutangBalance > 0)
                    .map((c) => (
                      <tr key={c.id} className="hover:bg-[#14141a]">
                        <td className="py-2.5 px-3 font-mono font-bold text-gray-300">{c.code}</td>
                        <td className="py-2.5 px-3 font-bold text-white">{c.name}</td>
                        <td className="py-2.5 px-3 text-gray-400">{c.phone}</td>
                        <td className="py-2.5 px-3 text-white">Rp {c.totalSpent.toLocaleString('id-ID')}</td>
                        <td className="py-2.5 px-3 font-extrabold text-blue-400">
                          Rp {c.piutangBalance.toLocaleString('id-ID')}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
