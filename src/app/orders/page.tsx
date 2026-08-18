'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { POSOrder, OrderWorkflowStage, StageAssignment } from '@/lib/poboData';
import {
  ShoppingBag, Search, Eye, Calendar, User, Phone, MapPin, Tag, Clock,
  ShieldCheck, CreditCard, DollarSign, Lock, AlertCircle, CheckCircle2,
  Layers, ChevronRight, X, FileText, ArrowLeft, PenTool, Scissors,
  Shirt, Check, Sparkles, UserCheck, Play, Award, CheckCheck,
  Flame, MessageSquare, AlertTriangle, Printer
} from 'lucide-react';
import ProjectChatWidget from '@/components/chat/ProjectChatWidget';

const WORKFLOW_STAGES: {
  key: OrderWorkflowStage;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  defaultRole: string;
}[] = [
  {
    key: 'Sales',
    title: '1. Sales & Kasir',
    subtitle: 'Penerbitan Nota & DP',
    icon: ShoppingBag,
    defaultRole: 'Sales Inhouse',
  },
  {
    key: 'Desain',
    title: '2. Desain & Mockup',
    subtitle: 'Layout DTF / Pecah Pola',
    icon: PenTool,
    defaultRole: 'Designer',
  },
  {
    key: 'Produksi',
    title: '3. Produksi Vendor',
    subtitle: 'Sablon, Bordir, Sewing',
    icon: Scissors,
    defaultRole: 'Operator Produksi',
  },
  {
    key: 'QC',
    title: '4. Quality Control',
    subtitle: 'Inspeksi & Packing',
    icon: ShieldCheck,
    defaultRole: 'QC Inspector',
  },
  {
    key: 'Selesai',
    title: '5. Selesai / Siap Kirim',
    subtitle: 'Order Siap Diserahkan',
    icon: Award,
    defaultRole: 'Ekspedisi / Kasir',
  },
];

export default function OrdersPage() {
  const { orders, customers, takeOrderQuest, advanceOrderStage, recordOrderPayment, markOrderPickedUp } = useData();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Unpaid' | 'DP (Partial)' | 'Lunas'>('All');
  const [stageFilter, setStageFilter] = useState<string>('All');
  const [pickupFilter, setPickupFilter] = useState<'All' | 'Belum Diambil' | 'Sudah Diambil'>('All');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [orderDetailTab, setOrderDetailTab] = useState<'overview' | 'chat'>('overview');

  // Quick Payment Modal
  const [quickPayOrder, setQuickPayOrder] = useState<POSOrder | null>(null);
  const [quickPayAmount, setQuickPayAmount] = useState<number>(0);
  const [quickPayMethod, setQuickPayMethod] = useState<'Cash' | 'Transfer'>('Transfer');
  const [quickPayRef, setQuickPayRef] = useState<string>('');

  // Quick Pickup Modal
  const [pickupOrderModal, setPickupOrderModal] = useState<POSOrder | null>(null);
  const [pickupPerson, setPickupPerson] = useState<string>('');
  const [pickupNotes, setPickupNotes] = useState<string>('');

  // Take Quest Modal State
  const [questModalData, setQuestModalData] = useState<{
    orderId: string;
    stage: OrderWorkflowStage;
    defaultRole: string;
  } | null>(null);
  const [questUserName, setQuestUserName] = useState('');
  const [questUserRole, setQuestUserRole] = useState('');
  const [questNotes, setQuestNotes] = useState('');

  // Active Order derived from state
  const activeOrder = orders.find((o) => o.id === selectedOrderId) || null;

  const handleOpenPdfNewTab = (order: POSOrder) => {
    window.open(`/orders/print?id=${order.id}`, '_blank');
  };

  // Filter orders
  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.invoiceNumber && o.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (o.posNumber && o.posNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (o.customerPhone && o.customerPhone.includes(searchTerm)) ||
      (o.teamName && o.teamName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'All' || o.paymentStatus === statusFilter;
    const currentOrderStage = o.currentStage || 'Sales';
    const matchesStage = stageFilter === 'All' || currentOrderStage === stageFilter;

    let matchesPickup = true;
    if (pickupFilter === 'Belum Diambil') matchesPickup = !o.isPickedUp;
    else if (pickupFilter === 'Sudah Diambil') matchesPickup = !!o.isPickedUp;

    return matchesSearch && matchesStatus && matchesStage && matchesPickup;
  });

  // Calculate Metrics
  const totalOrdersCount = orders.length;
  const totalOmset = orders.reduce((sum, o) => sum + o.grandTotal, 0);
  const totalPiutang = orders.reduce((sum, o) => sum + o.remainingBalance, 0);
  const totalLunasCount = orders.filter((o) => o.paymentStatus === 'Lunas').length;
  const totalBelumDiambil = orders.filter((o) => !o.isPickedUp).length;
  const totalSudahDiambil = orders.filter((o) => !!o.isPickedUp).length;

  // Lookup full customer details from ID/Name
  const getCustomerDetail = (order: POSOrder) => {
    return customers.find((c) => c.id === order.customerId || c.name.toLowerCase() === order.customerName.toLowerCase());
  };

  const handleQuickPaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPayOrder || quickPayAmount <= 0) return;

    recordOrderPayment(quickPayOrder.id, {
      amount: quickPayAmount,
      paymentType: quickPayMethod,
      transferRefNo: quickPayMethod === 'Transfer' ? quickPayRef : undefined,
      notes: 'Pembayaran via Quick Pay Orders',
    });

    alert(`Pembayaran Rp ${quickPayAmount.toLocaleString('id-ID')} berhasil dicatat untuk ${quickPayOrder.invoiceNumber}!`);
    setQuickPayOrder(null);
  };

  const handleQuickPickupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickupOrderModal || !pickupPerson.trim()) return;

    markOrderPickedUp(pickupOrderModal.id, pickupPerson.trim(), pickupNotes);
    alert(`Status pengambilan barang berhasil diperbarui untuk ${pickupOrderModal.invoiceNumber}!`);
    setPickupOrderModal(null);
    setPickupPerson('');
    setPickupNotes('');
  };

  // Handle Take Quest Submit
  const handleConfirmTakeQuest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questModalData || !questUserName.trim()) return;

    takeOrderQuest(
      questModalData.orderId,
      questModalData.stage,
      questUserName.trim(),
      questUserRole.trim() || questModalData.defaultRole,
      questNotes.trim()
    );

    setQuestModalData(null);
    setQuestUserName('');
    setQuestUserRole('');
    setQuestNotes('');
  };

  // ── DETAIL VIEW RENDERING (MASUK KE DALAM) ──────────────────────────────────
  if (activeOrder) {
    const cust = getCustomerDetail(activeOrder);
    const stages = activeOrder.stageHistory || [];
    const currentStage = activeOrder.currentStage || 'Desain';

    const stageOrderKeys: OrderWorkflowStage[] = ['Sales', 'Desain', 'Produksi', 'QC', 'Selesai'];
    const currentStageIndex = stageOrderKeys.indexOf(currentStage);

    return (
      <AppShell>
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Top Bar with Back Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#282836] pb-4">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedOrderId(null)}
                className="btn-secondary text-xs py-2 px-3.5 bg-[#242432] hover:bg-red-600 hover:text-white transition-all flex items-center gap-2 border-[#38384a]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Daftar Pesanan</span>
              </button>

              <div>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-lg font-extrabold text-white">Detail Pesanan &amp; Timeline Produksi</h1>
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-red-950 text-red-300 font-bold border border-red-500/40">
                    {activeOrder.invoiceNumber || activeOrder.posNumber}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  Inspeksi alur kerja (Sales ➔ Desain ➔ Produksi ➔ QC) dan penugasan PIC (Take Quest)
                </p>
              </div>
            </div>

            {/* Quick Actions & Tabs */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#14141a] border border-[#282836]">
                <button
                  onClick={() => setOrderDetailTab('overview')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    orderDetailTab === 'overview'
                      ? 'bg-red-600 text-white shadow-md'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5" />
                  <span>Timeline &amp; Rincian</span>
                </button>

                <button
                  onClick={() => setOrderDetailTab('chat')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                    orderDetailTab === 'chat'
                      ? 'bg-red-600 text-white shadow-md'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Group Chat Proyek</span>
                </button>
              </div>

              <button
                onClick={() => handleOpenPdfNewTab(activeOrder)}
                className="btn-primary text-xs py-2 px-3.5 bg-red-600 hover:bg-red-700 font-bold flex items-center gap-1.5 shadow-lg text-white"
              >
                <FileText className="w-4 h-4" />
                <span>Buka PDF Invoice</span>
              </button>
            </div>
          </div>

          {orderDetailTab === 'chat' ? (
            <ProjectChatWidget initialOrderId={activeOrder.id} isFloating={false} />
          ) : (
            <>
              {/* ── STAGE WORKFLOW & TIMELINE (SALES -> DESAIN -> PRODUKSI -> QC) ── */}
              <div className="bg-[#181820] border border-[#282836] rounded-2xl p-6 shadow-2xl space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#282836] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-red-500" />
                  <h2 className="text-base font-extrabold text-white">Timeline Alur Pengerjaan &amp; Quest Assignee</h2>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">
                  Setiap tahapan memiliki PIC khusus yang dapat mengambil tugas (Take Quest) dan memperbarui progres.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">Status Saat Ini:</span>
                <span className="text-xs px-3 py-1 rounded-full font-extrabold bg-red-950 text-red-300 border border-red-500/50 flex items-center gap-1.5 animate-pulse">
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Tahap {currentStage}</span>
                </span>
              </div>
            </div>

            {/* Timeline Stepper Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {WORKFLOW_STAGES.map((ws, idx) => {
                const stageData = stages.find((s) => s.stage === ws.key);
                const isCompleted = stageData?.status === 'completed' || idx < currentStageIndex;
                const isCurrent = ws.key === currentStage;
                const isPending = !isCompleted && !isCurrent;
                const IconComponent = ws.icon;

                return (
                  <div
                    key={ws.key}
                    className={`p-4 rounded-2xl border flex flex-col justify-between space-y-3 transition-all relative overflow-hidden ${
                      isCurrent
                        ? 'bg-[#1e1e2c] border-red-500 shadow-lg shadow-red-950/40 ring-1 ring-red-500/30'
                        : isCompleted
                        ? 'bg-[#14141d] border-emerald-500/40 opacity-90'
                        : 'bg-[#121218] border-[#282836] opacity-60'
                    }`}
                  >
                    {/* Top Status Header */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
                          isCompleted
                            ? 'bg-emerald-950 border-emerald-500 text-emerald-400'
                            : isCurrent
                            ? 'bg-red-950 border-red-500 text-red-400'
                            : 'bg-[#181820] border-[#282836] text-gray-500'
                        }`}>
                          {isCompleted ? <CheckCheck className="w-4 h-4" /> : <IconComponent className="w-4 h-4" />}
                        </div>

                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${
                          isCompleted
                            ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/30'
                            : isCurrent
                            ? 'bg-red-950/80 text-red-300 border-red-500/40 animate-pulse'
                            : 'bg-[#181820] text-gray-500 border-[#282836]'
                        }`}>
                          {isCompleted ? '✓ Selesai' : isCurrent ? '⚡ Berjalan' : '⏳ Antrean'}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-extrabold text-xs text-white">{ws.title}</h4>
                        <p className="text-[11px] text-gray-400">{ws.subtitle}</p>
                      </div>

                      {/* PIC / Assignee ("Siapa yang Take Quest") */}
                      <div className="pt-2 border-t border-[#282836] space-y-1 text-xs">
                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                          <UserCheck className="w-3 h-3 text-red-400" />
                          <span>PIC / Pengambil Tugas:</span>
                        </div>

                        {stageData?.assignedTo ? (
                          <div className="p-2 rounded-xl bg-[#14141a] border border-[#282836] space-y-0.5">
                            <div className="font-bold text-white text-xs truncate flex items-center gap-1">
                              <span>👤</span>
                              <span>{stageData.assignedTo}</span>
                            </div>
                            <div className="text-[10px] text-gray-400">{stageData.assignedRole || ws.defaultRole}</div>
                            {stageData.assignedAt && (
                              <div className="text-[9px] text-gray-500 font-mono">Dikerjakan: {stageData.assignedAt}</div>
                            )}
                          </div>
                        ) : (
                          <div className="p-2 rounded-xl bg-[#181820] border border-dashed border-[#38384a] text-center text-gray-400 text-[11px]">
                            Belum ada yang mengambil quest
                          </div>
                        )}

                        {stageData?.notes && (
                          <p className="text-[10px] text-gray-400 italic line-clamp-2 pt-1 border-t border-[#282836]/60">
                            "{stageData.notes}"
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons for this Stage */}
                    <div className="pt-2 space-y-1.5">
                      {/* Take Quest Button if not assigned or current */}
                      {ws.key !== 'Sales' && ws.key !== 'Selesai' && (
                        <button
                          type="button"
                          onClick={() => {
                            setQuestModalData({
                              orderId: activeOrder.id,
                              stage: ws.key,
                              defaultRole: ws.defaultRole,
                            });
                            setQuestUserName(stageData?.assignedTo || '');
                            setQuestUserRole(stageData?.assignedRole || ws.defaultRole);
                            setQuestNotes(stageData?.notes || '');
                          }}
                          className={`w-full text-xs py-1.5 px-2.5 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all ${
                            isCurrent
                              ? 'bg-red-600/30 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 shadow-md'
                              : 'bg-[#242432] hover:bg-[#2e2e40] text-gray-300 border border-[#38384a]'
                          }`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{stageData?.assignedTo ? 'Ubah PIC Quest' : '🎮 Take Quest'}</span>
                        </button>
                      )}

                      {/* Advance Stage Button (if current) */}
                      {isCurrent && idx < stageOrderKeys.length - 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const nextStage = stageOrderKeys[idx + 1];
                            if (confirm(`Selesaikan tahap ${ws.key} dan lanjut ke tahap ${nextStage}?`)) {
                              advanceOrderStage(activeOrder.id, nextStage);
                            }
                          }}
                          className="w-full text-xs py-1.5 px-2 rounded-xl font-extrabold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-1 shadow-md shadow-emerald-950/40"
                        >
                          <span>Lanjut ke {stageOrderKeys[idx + 1]}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── 2 COLUMNS: CUSTOMER INFO & ORDER SPECS ────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {/* Column 1: Customer Information */}
            <div className="p-5 rounded-2xl bg-[#181820] border border-[#282836] space-y-3.5 shadow-xl">
              <div className="font-extrabold text-white uppercase tracking-wider text-xs border-b border-[#282836] pb-2.5 flex items-center gap-2">
                <User className="w-4 h-4 text-red-500" />
                <span>Informasi Pelanggan &amp; Pengiriman</span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Nama Pelanggan:</span>
                  <strong className="text-white text-sm">{activeOrder.customerName}</strong>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400">No. HP / WhatsApp:</span>
                  <strong className="text-white font-mono">{activeOrder.customerPhone || '-'}</strong>
                </div>

                {activeOrder.teamName && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Nama Tim / Komunitas:</span>
                    <strong className="text-amber-300 font-bold">{activeOrder.teamName}</strong>
                  </div>
                )}

                <div className="pt-2 border-t border-[#282836]">
                  <span className="text-gray-400 block mb-1">Alamat Pengiriman:</span>
                  <div className="p-3 rounded-xl bg-[#14141a] text-gray-200 leading-relaxed border border-[#282836]">
                    {cust?.address || 'Alamat Belum Diisi Lengkap'}
                    {cust?.city ? `, ${cust.city}` : ''}
                    {cust?.province ? `, ${cust.province}` : ''}
                    {cust?.postalCode ? ` (${cust.postalCode})` : ''}
                  </div>
                </div>

                {cust?.notes && (
                  <div className="pt-1">
                    <span className="text-gray-400 block mb-1">Catatan Khusus Pelanggan:</span>
                    <div className="p-2.5 rounded-xl bg-amber-950/20 text-amber-200 border border-amber-500/30">
                      {cust.notes}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Column 2: Order Specifications & Custom Specs */}
            <div className="p-5 rounded-2xl bg-[#181820] border border-[#282836] space-y-3.5 shadow-xl">
              <div className="font-extrabold text-white uppercase tracking-wider text-xs border-b border-[#282836] pb-2.5 flex items-center gap-2">
                <Tag className="w-4 h-4 text-red-500" />
                <span>Spesifikasi Custom &amp; SLA Deadlines</span>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Paket Pesanan:</span>
                  <strong className="text-white">{activeOrder.packageType || 'Reguler'}</strong>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400">Nama Bahan:</span>
                  <strong className="text-white">{activeOrder.fabricName || 'Cotton Combed 24s'}</strong>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400">Jenis Produksi:</span>
                  <strong className="text-white">{activeOrder.productionType || 'Sablon DTF'}</strong>
                </div>

                <div className="flex justify-between pt-2 border-t border-[#282836]">
                  <span className="text-gray-400">Deadline Customer:</span>
                  <strong className="text-gray-200 font-mono">{activeOrder.customerDeadline || '-'}</strong>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400">Deadline Fix Desain:</span>
                  <strong className="text-amber-300 font-mono">{activeOrder.fixDesignDeadline || 'Auto H+1'}</strong>
                </div>

                {/* Compressed Photo Preview */}
                {activeOrder.compressedImageUrl && (
                  <div className="pt-2 border-t border-[#282836] space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-gray-300">Foto Custom Terunggah:</span>
                      <span className="text-emerald-400 text-[10px] font-bold">✓ Terkompresi ≤ 250KB ({activeOrder.compressedImageSizeKb || 185} KB)</span>
                    </div>
                    <img
                      src={activeOrder.compressedImageUrl}
                      alt="Custom Design Upload"
                      className="max-h-36 rounded-xl object-contain border border-[#282836] bg-[#14141a] p-1.5"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── ITEMS TABLE ──────────────────────────────────────────────────── */}
          <div className="p-5 rounded-2xl bg-[#181820] border border-[#282836] space-y-3.5 text-xs shadow-xl">
            <div className="font-extrabold text-white uppercase tracking-wider text-xs border-b border-[#282836] pb-2.5 flex items-center justify-between">
              <span>Daftar Item Produk Pesanan ({activeOrder.items.length} Baris Line)</span>
              <span className="text-gray-400 text-[11px] normal-case">
                Total Qty: <strong className="text-white">{activeOrder.items.reduce((s, i) => s + i.qty, 0)} pcs</strong>
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-gray-400 border-b border-[#282836] text-[11px] uppercase">
                    <th className="pb-3">SKU</th>
                    <th className="pb-3">Nama Produk</th>
                    <th className="pb-3 text-center">Qty</th>
                    <th className="pb-3 text-right">Harga Satuan</th>
                    <th className="pb-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#282836]">
                  {activeOrder.items.map((it) => (
                    <tr key={it.id} className="hover:bg-[#1f1f2c] transition-colors">
                      <td className="py-2.5 font-mono text-gray-400 text-[11px]">{it.sku || '-'}</td>
                      <td className="py-2.5 font-bold text-white">{it.name}</td>
                      <td className="py-2.5 text-center font-bold text-white">{it.qty} pcs</td>
                      <td className="py-2.5 text-right text-gray-300">Rp {it.unitPrice.toLocaleString('id-ID')}</td>
                      <td className="py-2.5 text-right font-bold text-white">Rp {it.subtotal.toLocaleString('id-ID')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── FINANCIAL & PAYMENT SUMMARY ─────────────────────────────────── */}
          <div className="p-5 rounded-2xl bg-[#181820] border border-[#282836] grid grid-cols-1 md:grid-cols-2 gap-5 text-xs shadow-xl">
            <div className="space-y-2.5">
              <div className="font-extrabold text-white uppercase tracking-wider text-xs border-b border-[#282836] pb-2 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-red-500" />
                <span>Metode &amp; Status Pembayaran</span>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-gray-400">Metode Bayar:</span>
                  <strong className="text-white">{activeOrder.paymentType}</strong>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400">Status Pembayaran:</span>
                  <strong className={activeOrder.paymentStatus === 'Lunas' ? 'text-emerald-400 font-extrabold' : 'text-amber-400 font-extrabold'}>
                    {activeOrder.paymentStatus}
                  </strong>
                </div>

                {activeOrder.transferRefNo && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">No Ref Transfer:</span>
                    <strong className="text-mono text-amber-300">{activeOrder.transferRefNo}</strong>
                  </div>
                )}

                {activeOrder.aiValidationNotes && (
                  <div className="p-2.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 text-[11px] mt-2 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span>{activeOrder.aiValidationNotes}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="font-extrabold text-white uppercase tracking-wider text-xs border-b border-[#282836] pb-2 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-emerald-400" />
                <span>Rincian Pembayaran (IDR)</span>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal:</span>
                  <span>Rp {activeOrder.subtotal.toLocaleString('id-ID')}</span>
                </div>

                <div className="flex justify-between text-gray-400">
                  <span>Diskon:</span>
                  <span>Rp {activeOrder.discount.toLocaleString('id-ID')}</span>
                </div>

                <div className="flex justify-between text-base font-extrabold text-white pt-2 border-t border-[#282836]">
                  <span>Grand Total:</span>
                  <span className="text-red-500">Rp {activeOrder.grandTotal.toLocaleString('id-ID')}</span>
                </div>

                <div className="flex justify-between text-emerald-400 font-bold">
                  <span>Sudah Dibayar ({activeOrder.paymentType}):</span>
                  <span>Rp {activeOrder.paidAmount.toLocaleString('id-ID')}</span>
                </div>

                {activeOrder.remainingBalance > 0 && (
                  <div className="flex justify-between text-amber-400 font-bold pt-1 border-t border-[#282836]">
                    <span>Sisa Kurang Bayar (Pelunasan):</span>
                    <span>Rp {activeOrder.remainingBalance.toLocaleString('id-ID')}</span>
                  </div>
                )}

                {(activeOrder.overpaidAmount || (activeOrder.paidAmount > activeOrder.grandTotal ? activeOrder.paidAmount - activeOrder.grandTotal : 0)) > 0 && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 space-y-2 mt-2">
                    <div className="flex items-center justify-between font-bold text-xs">
                      <span className="flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-amber-400" />
                        <span>Kelebihan Bayar (Overpayment):</span>
                      </span>
                      <span className="text-amber-200 font-mono text-sm">
                        Rp {(activeOrder.overpaidAmount || (activeOrder.paidAmount - activeOrder.grandTotal)).toLocaleString('id-ID')}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-400">
                      Kuantitas pesanan direvisi turun dari sales ({activeOrder.items.reduce((s, it) => s + it.qty, 0)} pcs). Terdapat kelebihan dana dari customer.
                    </p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => alert(`Pengembalian Dana (Refund) sebesar Rp ${(activeOrder.overpaidAmount || (activeOrder.paidAmount - activeOrder.grandTotal)).toLocaleString('id-ID')} telah dicatat dan siap ditransfer / diserahkan ke ${activeOrder.customerName}.`)}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-[10px] font-bold border border-amber-500/40 transition-all"
                      >
                        Proses Refund Kas/Bank
                      </button>
                      <button
                        type="button"
                        onClick={() => alert(`Saldo deposit sebesar Rp ${(activeOrder.overpaidAmount || (activeOrder.paidAmount - activeOrder.grandTotal)).toLocaleString('id-ID')} berhasil ditambahkan ke akun pelanggan ${activeOrder.customerName} untuk pesanan berikutnya.`)}
                        className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] font-bold border border-zinc-700 transition-all"
                      >
                        Simpan sbg Saldo Deposit
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
            </>
          )}
        </div>

        {/* ── TAKE QUEST MODAL DIALOG ────────────────────────────────────────── */}
        {questModalData && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-red-950 border border-red-500/30 flex items-center justify-center text-red-400">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-white">Ambil Quest / Tugas ({questModalData.stage})</h3>
                    <p className="text-xs text-gray-400">Tetapkan PIC yang bertanggung jawab pada tahap ini.</p>
                  </div>
                </div>
                <button onClick={() => setQuestModalData(null)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleConfirmTakeQuest} className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Nama Lengkap PIC / Staff *</label>
                  <input
                    type="text"
                    required
                    placeholder="mis: Budi (Lead Designer), Rian (Produksi)..."
                    value={questUserName}
                    onChange={(e) => setQuestUserName(e.target.value)}
                    className="input-field text-xs"
                    autoFocus
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Role / Divisi</label>
                  <input
                    type="text"
                    placeholder="mis: Designer / Vendor Operator..."
                    value={questUserRole}
                    onChange={(e) => setQuestUserRole(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Catatan Khusus Pengerjaan (opsional)</label>
                  <textarea
                    rows={2}
                    placeholder="Catatan kendala / estimasi selesai..."
                    value={questNotes}
                    onChange={(e) => setQuestNotes(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                {/* Quick Name Presets */}
                <div className="space-y-1 pt-1">
                  <span className="text-[10px] text-gray-400 font-bold">Pilihan Cepat PIC:</span>
                  <div className="flex flex-wrap gap-1.5 text-[10px]">
                    {[
                      { name: 'Budi Hartono', role: 'Lead Designer' },
                      { name: 'Rian Sablon', role: 'Operator DTF & Print' },
                      { name: 'Joko Jahit', role: 'Vendor Sewing' },
                      { name: 'Maya Sartika', role: 'QC Specialist' },
                    ].map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setQuestUserName(p.name);
                          setQuestUserRole(p.role);
                        }}
                        className="px-2 py-0.5 rounded bg-[#242432] hover:bg-red-600 hover:text-white text-gray-300 border border-[#38384a] transition-all"
                      >
                        + {p.name} ({p.role})
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#282836]">
                  <button type="button" onClick={() => setQuestModalData(null)} className="btn-secondary text-xs px-4">
                    Batal
                  </button>
                  <button type="submit" className="btn-primary text-xs px-5 bg-red-600 hover:bg-red-700 font-bold">
                    Konfirmasi Ambil Quest
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </AppShell>
    );
  }

  // ── MAIN TABLE VIEW RENDERING ───────────────────────────────────────────────
  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#282836] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-red-500" />
              <span>Manajemen &amp; Daftar Seluruh Pesanan Sales (POS Orders)</span>
            </h1>
            <p className="text-xs text-gray-400">
              Pusat inspeksi detail &amp; live stage tracker (Sales ➔ Desain ➔ Produksi ➔ QC) pesanan POS Inhouse.
            </p>
          </div>
        </div>

        {/* Summary Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-2xl bg-[#181820] border border-[#282836] space-y-1">
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Pesanan</div>
            <div className="text-2xl font-extrabold text-white">{totalOrdersCount} <span className="text-xs font-normal text-gray-400">Nota</span></div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#181820] border border-[#282836] space-y-1">
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Omset Sales</div>
            <div className="text-2xl font-extrabold text-red-500">Rp {totalOmset.toLocaleString('id-ID')}</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#181820] border border-[#282836] space-y-1">
            <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Sisa Piutang DP</div>
            <div className="text-2xl font-extrabold text-amber-400">Rp {totalPiutang.toLocaleString('id-ID')}</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#181820] border border-amber-500/20 bg-amber-950/10 space-y-1">
            <div className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">Belum Diambil</div>
            <div className="text-2xl font-extrabold text-amber-300">{totalBelumDiambil} <span className="text-xs font-normal text-gray-400">Pesanan</span></div>
          </div>

          <div className="p-3.5 rounded-2xl bg-[#181820] border border-emerald-500/20 bg-emerald-950/10 space-y-1">
            <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Sudah Diambil</div>
            <div className="text-2xl font-extrabold text-emerald-300">{totalSudahDiambil} <span className="text-xs font-normal text-gray-400">Pesanan</span></div>
          </div>
        </div>

        {/* Search & Multi-Filter Bar */}
        <div className="bg-[#181820] border border-[#282836] p-4 rounded-2xl space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="input-search-wrapper flex-1">
              <Search className="search-icon-fixed" />
              <input
                type="text"
                placeholder="Cari berdasarkan nama pelanggan, no invoice (INV-...), HP, atau nama tim..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field input-with-search text-xs w-full"
              />
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[#282836]/60">
            {/* Filter Status Bayar */}
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              <span className="font-bold text-gray-400 shrink-0 text-[11px]">Status Bayar:</span>
              {(['All', 'Unpaid', 'DP (Partial)', 'Lunas'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    statusFilter === st
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                      : 'bg-[#14141a] text-gray-400 hover:text-white border border-[#282836]'
                  }`}
                >
                  {st === 'All' ? 'Semua' : st}
                </button>
              ))}
            </div>

            {/* Filter Status Pengambilan */}
            <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
              <span className="font-bold text-gray-400 shrink-0 text-[11px]">Pengambilan Barang:</span>
              {(['All', 'Belum Diambil', 'Sudah Diambil'] as const).map((pk) => (
                <button
                  key={pk}
                  onClick={() => setPickupFilter(pk)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                    pickupFilter === pk
                      ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                      : 'bg-[#14141a] text-gray-400 hover:text-white border border-[#282836]'
                  }`}
                >
                  {pk === 'All' ? 'Semua' : pk}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Orders List Table */}
        <div className="bg-[#181820] border border-[#282836] rounded-2xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-[#282836] flex items-center justify-between">
            <span className="text-xs font-bold text-white uppercase tracking-wider">Daftar Transaksi Pesanan POS ({filteredOrders.length})</span>
            <span className="text-xs text-gray-400">Total 10 Kasus Realistis Operasional</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#14141a] border-b border-[#282836] text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">No Invoice / Nota</th>
                  <th className="py-3.5 px-4">Pelanggan &amp; Tim</th>
                  <th className="py-3.5 px-4">Tahap Workflow</th>
                  <th className="py-3.5 px-4">Status Pengambilan</th>
                  <th className="py-3.5 px-4">Total &amp; Dibayar</th>
                  <th className="py-3.5 px-4">Status Bayar</th>
                  <th className="py-3.5 px-4 text-right">Aksi Cepat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#282836] text-xs">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-gray-500">
                      Tidak ada pesanan yang sesuai dengan filter pencarian.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((ord) => {
                    const isLunas = ord.paymentStatus === 'Lunas';
                    const currentStage = ord.currentStage || 'Desain';
                    return (
                      <tr key={ord.id} className="hover:bg-[#1f1f2c] transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-mono font-bold text-red-400 text-xs">
                            {ord.invoiceNumber || ord.posNumber}
                          </div>
                          <div className="text-[10px] text-gray-500">{ord.posNumber}</div>
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white text-xs">{ord.customerName}</div>
                          <div className="text-[10px] text-gray-400">{ord.customerPhone || '-'} {ord.teamName ? `| ${ord.teamName}` : ''}</div>
                        </td>

                        {/* Stage Timeline Badge */}
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] px-2.5 py-1 rounded-full font-extrabold bg-red-950/80 text-red-300 border border-red-500/40 flex items-center gap-1 shadow-sm">
                              <Play className="w-3 h-3 fill-current text-red-400" />
                              <span>{currentStage}</span>
                            </span>
                          </div>
                          <div className="text-[10px] text-gray-500 mt-0.5">
                            PIC: {ord.stageHistory?.find((s) => s.stage === currentStage)?.assignedTo || 'Belum di-take'}
                          </div>
                        </td>

                        {/* Pickup Status Badge */}
                        <td className="py-3.5 px-4">
                          {ord.isPickedUp ? (
                            <div>
                              <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-emerald-950/40 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 w-fit">
                                <Check className="w-3 h-3" />
                                <span>SUDAH DIAMBIL</span>
                              </span>
                              <div className="text-[10px] text-gray-400 mt-0.5">
                                {ord.pickedUpBy || 'Customer'}
                              </div>
                            </div>
                          ) : (
                            <div>
                              <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-amber-950/40 text-amber-300 border border-amber-500/30 flex items-center gap-1 w-fit">
                                <Clock className="w-3 h-3" />
                                <span>BELUM DIAMBIL</span>
                              </span>
                              <div className="text-[10px] text-gray-500 mt-0.5">
                                {currentStage === 'Selesai' ? 'Siap di counter / menunggu kurir' : 'Dalam proses'}
                              </div>
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="font-extrabold text-white">Rp {ord.grandTotal.toLocaleString('id-ID')}</div>
                          <div className="text-[10px] text-emerald-400">Dibayar: Rp {ord.paidAmount.toLocaleString('id-ID')}</div>
                          {ord.remainingBalance > 0 && (
                            <div className="text-[10px] text-amber-400">Sisa: Rp {ord.remainingBalance.toLocaleString('id-ID')}</div>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase ${
                            isLunas
                              ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/30'
                              : ord.paymentStatus === 'Unpaid'
                              ? 'bg-red-950/40 text-red-300 border border-red-500/30'
                              : 'bg-amber-950/40 text-amber-300 border border-amber-500/30'
                          }`}>
                            {ord.paymentStatus}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Input Payment button if not full */}
                            {ord.remainingBalance > 0 && (
                              <button
                                onClick={() => {
                                  setQuickPayOrder(ord);
                                  setQuickPayAmount(ord.remainingBalance);
                                  setQuickPayRef(`BCA-${Math.floor(100000000 + Math.random() * 900000000)}`);
                                }}
                                className="btn-primary text-xs py-1 px-2.5 bg-blue-600 hover:bg-blue-700 font-bold flex items-center gap-1 shadow-sm text-white"
                                title="Input Pembayaran / Bukti Transfer"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                <span>Bayar</span>
                              </button>
                            )}

                            {/* Mark Picked Up button if ready & not picked up */}
                            {!ord.isPickedUp && currentStage === 'Selesai' && (
                              <button
                                onClick={() => {
                                  setPickupOrderModal(ord);
                                  setPickupPerson(ord.customerName);
                                }}
                                className="btn-primary text-xs py-1 px-2.5 bg-emerald-600 hover:bg-emerald-700 font-bold flex items-center gap-1 shadow-sm text-white"
                                title="Konfirmasi Pengambilan Barang"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Serahkan</span>
                              </button>
                            )}

                            <button
                              onClick={() => handleOpenPdfNewTab(ord)}
                              className="btn-primary text-xs py-1 px-2 bg-red-600 hover:bg-red-700 font-bold flex items-center gap-1 shadow-sm text-white"
                              title="Buka PDF Invoice di Tab Baru"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>PDF</span>
                            </button>

                            <button
                              onClick={() => setSelectedOrderId(ord.id)}
                              className="btn-secondary text-xs py-1.5 px-2.5 bg-[#242432] hover:bg-red-600 hover:text-white transition-all border-[#38384a] font-bold flex items-center gap-1"
                              title="Lihat Detail Workflow"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>Timeline</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── QUICK PAYMENT MODAL ────────────────────────────────────────── */}
        {quickPayOrder && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="font-extrabold text-base text-white">Input Pembayaran Nota</h3>
                    <p className="text-xs text-gray-400">{quickPayOrder.invoiceNumber} - {quickPayOrder.customerName}</p>
                  </div>
                </div>
                <button onClick={() => setQuickPayOrder(null)} className="text-gray-400 hover:text-white">✕</button>
              </div>

              <div className="p-3 rounded-xl bg-[#14141a] border border-[#282836] text-xs space-y-1">
                <div className="flex justify-between text-gray-300">
                  <span>Total Tagihan:</span>
                  <span className="font-bold text-white">Rp {quickPayOrder.grandTotal.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>Sudah Dibayar:</span>
                  <span>Rp {quickPayOrder.paidAmount.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-amber-300 font-extrabold border-t border-[#282836] pt-1">
                  <span>Sisa Tagihan:</span>
                  <span>Rp {quickPayOrder.remainingBalance.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <form onSubmit={handleQuickPaySubmit} className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Nominal Pembayaran (Rp) *</label>
                  <input
                    type="number"
                    required
                    max={quickPayOrder.remainingBalance}
                    value={quickPayAmount}
                    onChange={(e) => setQuickPayAmount(Number(e.target.value))}
                    className="input-field text-sm font-bold text-emerald-400"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Metode Pembayaran</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setQuickPayMethod('Transfer')}
                      className={`p-2 rounded-lg text-xs font-bold border ${
                        quickPayMethod === 'Transfer' ? 'bg-blue-600 text-white border-blue-500' : 'bg-[#14141a] text-gray-400 border-[#282836]'
                      }`}
                    >
                      Transfer Bank / QRIS
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickPayMethod('Cash')}
                      className={`p-2 rounded-lg text-xs font-bold border ${
                        quickPayMethod === 'Cash' ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-[#14141a] text-gray-400 border-[#282836]'
                      }`}
                    >
                      Uang Tunai (Cash)
                    </button>
                  </div>
                </div>

                {quickPayMethod === 'Transfer' && (
                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Nomor Referensi Transfer / Bank *</label>
                    <input
                      type="text"
                      required
                      value={quickPayRef}
                      onChange={(e) => setQuickPayRef(e.target.value)}
                      placeholder="mis: BCA-90812938..."
                      className="input-field text-xs font-mono"
                    />
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2 border-t border-[#282836]">
                  <button type="button" onClick={() => setQuickPayOrder(null)} className="btn-secondary text-xs">
                    Batal
                  </button>
                  <button type="submit" className="btn-primary text-xs bg-emerald-600 hover:bg-emerald-700 font-bold">
                    Simpan Pembayaran Kasir
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── QUICK PICKUP MODAL ────────────────────────────────────────── */}
        {pickupOrderModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="font-extrabold text-base text-white">Konfirmasi Pengambilan Barang</h3>
                    <p className="text-xs text-gray-400">{pickupOrderModal.invoiceNumber} ({pickupOrderModal.customerName})</p>
                  </div>
                </div>
                <button onClick={() => setPickupOrderModal(null)} className="text-gray-400 hover:text-white">✕</button>
              </div>

              <form onSubmit={handleQuickPickupSubmit} className="space-y-3.5 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Nama Penerima / Kurir / PIC *</label>
                  <input
                    type="text"
                    required
                    placeholder="mis: Pak Rudi (Customer), Driver GrabExpress..."
                    value={pickupPerson}
                    onChange={(e) => setPickupPerson(e.target.value)}
                    className="input-field text-xs"
                    autoFocus
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Catatan Penyerahan (opsional)</label>
                  <input
                    type="text"
                    placeholder="mis: Surat jalan ditandatangani, barang dicek lengkap..."
                    value={pickupNotes}
                    onChange={(e) => setPickupNotes(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-[#282836]">
                  <button type="button" onClick={() => setPickupOrderModal(null)} className="btn-secondary text-xs">
                    Batal
                  </button>
                  <button type="submit" className="btn-primary text-xs bg-emerald-600 hover:bg-emerald-700 font-bold">
                    Konfirmasi Barang Diserahkan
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
