'use client';

import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { useAuth, PRESET_USERS, UserRole } from '@/context/AuthContext';
import Link from 'next/link';
import {
  ShoppingCart, Clock, PackageCheck, CreditCard, Users,
  ArrowRight, ShieldCheck, CheckCircle2, AlertTriangle, FileSpreadsheet,
  Plus, DollarSign, Layers, UserCheck
} from 'lucide-react';

export default function DashboardPage() {
  const { user, switchRole } = useAuth();
  const { orders, activeShift, designOrders, customers, vendorPos } = useData();

  const totalSales = orders.reduce((sum, o) => sum + o.grandTotal, 0);
  const pendingDesignCount = designOrders.filter((d) => d.status === 'Pending Design' || d.status === 'Mismatch Blocked').length;
  const totalPiutang = customers.reduce((sum, c) => sum + c.piutangBalance, 0);
  const totalVendorPoCount = vendorPos.length;

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#181820] border border-[#282836] p-6 rounded-2xl">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              Selamat Datang, <span className="text-red-500">{user?.name}</span> 👋
            </h1>
            <p className="text-xs text-gray-400 mt-1">
              Dashboard POBO Modul POS, Accounting, AI Validation, Stage Design & Auto Vendor PO.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/pos/inhouse"
              className="btn-primary text-xs"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Buka POS Inhouse</span>
            </Link>
            <Link
              href="/pos/mitra"
              className="btn-secondary text-xs"
            >
              <Layers className="w-4 h-4 text-red-400" />
              <span>POS Mitra (Simple)</span>
            </Link>
          </div>
        </div>

        {/* 7 User Roles Quick Switcher Panel for Easy Testing */}
        <div className="bg-[#181820] border border-[#282836] p-5 rounded-2xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-300 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-red-500" />
              <span>PILIH UJI HAK AKSES USER (7 ROLE LENGKAP)</span>
            </span>
            <span className="text-[10px] text-gray-400">Aktif: <strong className="text-red-400">{user?.name} ({user?.roleLabel})</strong></span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {(['admin', 'sales', 'design', 'accounting', 'qc', 'kasir', 'mitra'] as UserRole[]).map((r) => {
              const preset = PRESET_USERS.find((u) => u.role === r);
              const isActive = user?.role === r;

              return (
                <button
                  key={r}
                  onClick={() => switchRole(r)}
                  className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                    isActive
                      ? 'bg-red-600 border-red-500 text-white shadow-lg shadow-red-600/30 font-bold'
                      : 'bg-[#14141a] border-[#282836] text-gray-400 hover:border-gray-500 hover:text-white'
                  }`}
                >
                  <span className="text-xs font-extrabold uppercase">{r}</span>
                  <span className={`text-[10px] truncate max-w-full ${isActive ? 'text-white/90' : 'text-gray-400'}`}>
                    {preset?.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Shift Cashier Status Banner */}
        <div className={`p-4 rounded-2xl border flex items-center justify-between ${
          activeShift ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300' : 'bg-amber-950/20 border-amber-500/30 text-amber-300'
        }`}>
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wider">Status Shift Kasir</div>
              <div className="text-sm font-semibold">
                {activeShift
                  ? `Shift Aktif: ${activeShift.shiftNumber} | Kasir: ${activeShift.cashierName} | Saldo Awal: Rp ${activeShift.startingCash.toLocaleString('id-ID')}`
                  : 'Kasir Belum Membuka Shift. Harap lakukan Buka Kasir terlebih dahulu sebelum transaksi.'}
              </div>
            </div>
          </div>
          <Link
            href="/shifts"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeShift ? 'bg-emerald-600/30 border border-emerald-500/40 hover:bg-emerald-600/40 text-emerald-200' : 'bg-amber-600/30 border border-amber-500/40 hover:bg-amber-600/40 text-amber-200'
            }`}
          >
            {activeShift ? 'Tutup / Audit Kasir' : 'Buka Kasir Sekarang'}
          </Link>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-[#181820] border border-[#282836] p-5 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-gray-400 text-xs">
              <span>Total Penjualan POS</span>
              <ShoppingCart className="w-4 h-4 text-red-400" />
            </div>
            <div className="text-xl font-extrabold text-white">
              Rp {totalSales.toLocaleString('id-ID')}
            </div>
            <div className="text-[11px] text-gray-400 flex items-center justify-between pt-2 border-t border-[#282836]">
              <span>{orders.length} Transaksi Terproses</span>
              <span className="text-emerald-400 font-semibold">Live POS</span>
            </div>
          </div>

          <div className="bg-[#181820] border border-[#282836] p-5 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-gray-400 text-xs">
              <span>Antrian Stage Design</span>
              <PackageCheck className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-xl font-extrabold text-amber-400">
              {pendingDesignCount} Orders
            </div>
            <div className="text-[11px] text-gray-400 flex items-center justify-between pt-2 border-t border-[#282836]">
              <span>Perlu Validasi Qty</span>
              <Link href="/design" className="text-amber-400 hover:underline">Periksa →</Link>
            </div>
          </div>

          <div className="bg-[#181820] border border-[#282836] p-5 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-gray-400 text-xs">
              <span>Piutang Customer (DP)</span>
              <CreditCard className="w-4 h-4 text-blue-400" />
            </div>
            <div className="text-xl font-extrabold text-blue-400">
              Rp {totalPiutang.toLocaleString('id-ID')}
            </div>
            <div className="text-[11px] text-gray-400 flex items-center justify-between pt-2 border-t border-[#282836]">
              <span>Sisa Tagihan DP</span>
              <Link href="/piutang" className="text-blue-400 hover:underline">Detail →</Link>
            </div>
          </div>

          <div className="bg-[#181820] border border-[#282836] p-5 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-gray-400 text-xs">
              <span>Auto Issue PO Vendor</span>
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl font-extrabold text-emerald-400">
              {totalVendorPoCount} PO Issued
            </div>
            <div className="text-[11px] text-gray-400 flex items-center justify-between pt-2 border-t border-[#282836]">
              <span>Otomatis dari POS</span>
              <Link href="/vendor-pos" className="text-emerald-400 hover:underline">Lihat PO →</Link>
            </div>
          </div>
        </div>

        {/* Workflow Showcase Modules */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Orders List with AI Transfer Status */}
          <div className="lg:col-span-2 bg-[#181820] border border-[#282836] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#282836] pb-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-red-500" />
                <span>Transaksi POS Terbaru & AI Validasi Transfer</span>
              </h2>
              <Link href="/pos/inhouse" className="text-xs text-red-400 hover:underline flex items-center gap-1">
                <span>Ke Kasir POS</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="p-3.5 rounded-xl bg-[#14141a] border border-[#282836] flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-[#38384a] transition-all">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-white">{o.posNumber}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                        o.posType === 'mitra' ? 'bg-purple-900/40 text-purple-300 border border-purple-500/30' : 'bg-red-900/40 text-red-300 border border-red-500/30'
                      }`}>
                        {o.posType}
                      </span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                        o.paymentStatus === 'Lunas' ? 'badge-green' : 'badge-amber'
                      }`}>
                        {o.paymentStatus}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400">
                      {o.customerName} | {o.items.length} Barang | {o.paymentType}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 justify-between md:justify-end">
                    <div className="text-right">
                      <div className="text-xs font-bold text-white">Rp {o.grandTotal.toLocaleString('id-ID')}</div>
                      {o.remainingBalance > 0 && (
                        <div className="text-[10px] text-blue-400 font-semibold">
                          Sisa DP: Rp {o.remainingBalance.toLocaleString('id-ID')}
                        </div>
                      )}
                    </div>

                    {/* AI Validation Status Badge */}
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold px-2.5 py-1 rounded-lg bg-[#222230] border border-[#303042]">
                      <ShieldCheck className={`w-3.5 h-3.5 ${o.aiValidationStatus === 'validated' ? 'text-emerald-400' : 'text-amber-400 animate-pulse'}`} />
                      <span className={o.aiValidationStatus === 'validated' ? 'text-emerald-400' : 'text-amber-400'}>
                        {o.aiValidationStatus === 'validated' ? 'AI Validated' : 'Pending AI Check'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Design Anti-Cheat Status Panel */}
          <div className="bg-[#181820] border border-[#282836] rounded-2xl p-5 space-y-4">
            <div className="border-b border-[#282836] pb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-amber-500" />
                <span>Anti-Cheat Stage Design</span>
              </h2>
              <Link href="/design" className="text-xs text-amber-400 hover:underline">Lihat Semua</Link>
            </div>

            <p className="text-xs text-gray-400">
              Di stage ini Qty dari Sales/Jubelio disembunyikan (<strong className="text-amber-400">0</strong>). Designer menginput qty desain hasil hitung visual.
            </p>

            <div className="space-y-3">
              {designOrders.map((d) => (
                <div key={d.id} className="p-3 rounded-xl bg-[#14141a] border border-[#282836] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{d.orderNumber}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      d.status === 'Approved Production' ? 'badge-green' : d.status === 'Matched' ? 'badge-blue' : 'badge-amber'
                    }`}>
                      {d.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-400">{d.customerName}</div>
                  <div className="flex items-center justify-between text-[11px] pt-1 text-gray-400">
                    <span>{d.items.length} SKU Produk</span>
                    <Link href="/design" className="text-amber-400 font-semibold hover:underline">
                      Input Qty →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
