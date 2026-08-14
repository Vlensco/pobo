'use client';

import React, { useState, useEffect } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { POSOrder } from '@/lib/poboData';
import ProjectChatWidget from '@/components/chat/ProjectChatWidget';
import {
  Layers, Search, CheckCircle2, Clock, AlertTriangle,
  Upload, FileText, Lock, Play, ArrowRight, ShieldCheck,
  Check, FileCheck, Eye, Download, UserCheck, MessageSquare,
  RefreshCw, CheckSquare, X, ZoomIn, ZoomOut, RotateCcw,
  FileSpreadsheet, Image as ImageIcon
} from 'lucide-react';

export default function ProductionPage() {
  const { orders, takeOrderQuest, advanceOrderStage } = useData();
  const { user } = useAuth();

  const activeOperatorName = user?.name || 'Operator Sablon & Sewing';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'deliverables' | 'chat'>('deliverables');

  // Checkpoints
  const [bahanReady, setBahanReady] = useState(true);
  const [sablonDone, setSablonDone] = useState(true);
  const [sewingDone, setSewingDone] = useState(true);

  // Lightbox Zoom state
  const [zoomedImage, setZoomedImage] = useState<{ url: string; title?: string } | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Orders in Production stage
  const productionQueueOrders = orders.filter((o) => {
    const isProdStage = o.currentStage === 'Produksi';
    const matchesSearch =
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.invoiceNumber && o.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (o.teamName && o.teamName.toLowerCase().includes(searchTerm.toLowerCase()));
    return isProdStage && matchesSearch;
  });

  const currentViewOrder = selectedOrderId
    ? orders.find((o) => o.id === selectedOrderId)
    : productionQueueOrders[0] || null;

  // Reset zoom on image change
  useEffect(() => {
    if (zoomedImage) {
      setZoomScale(1);
      setPanOffset({ x: 0, y: 0 });
      setIsDragging(false);
    }
  }, [zoomedImage]);

  // Handle Scroll Wheel Zoom on Lightbox
  const handleWheelZoom = (e: React.WheelEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const factor = e.deltaY < 0 ? 0.2 : -0.2;
    setZoomScale((prev) => Math.min(Math.max(0.5, Number((prev + factor).toFixed(2))), 5.0));
  };

  // Handle Drag Panning
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomScale > 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging && zoomScale > 1) {
      setPanOffset({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Finish production and advance to QC
  const handleFinishProduction = () => {
    if (!currentViewOrder) return;

    if (!bahanReady || !sablonDone || !sewingDone) {
      alert('Mohon centang seluruh 3 checkpoint produksi (Bahan, Sablon, dan Sewing) sebelum menyerahkan ke Quality Control (QC)!');
      return;
    }

    advanceOrderStage(
      currentViewOrder.id,
      'QC',
      `Produksi garmen (Sablon & Sewing) selesai 100% oleh ${activeOperatorName}. Pesanan diserahkan ke QC.`
    );

    alert(`Pesanan ${currentViewOrder.invoiceNumber} berhasil diselesaikan di tahap produksi dan otomatis diteruskan ke tim Quality Control (QC)!`);
    setSelectedOrderId(null);
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#24242e] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2.5">
              <Layers className="w-5 h-5 text-red-500" />
              <span>Modul Produksi &amp; Workshop Garment (Sablon &amp; Sewing)</span>
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Antrean pengerjaan vendor garment, inspeksi berkas cetak desainer, dan live chat langsung ke desainer.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3.5 py-1.5 rounded-xl bg-[#16161c] border border-[#24242e] text-xs flex items-center gap-2 text-zinc-300">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <span>Operator Aktif: <strong className="text-white">{activeOperatorName}</strong></span>
            </div>
          </div>
        </div>

        {/* ── 2 COLUMNS: LEFT QUEUE & RIGHT WORK DESK ───────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN: Antrean Produksi (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-[#16161c] border border-[#24242e] rounded-2xl p-4 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between border-b border-[#24242e] pb-2.5">
                <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
                  Antrean Siap Produksi ({productionQueueOrders.length})
                </span>
                <span className="text-[10px] text-zinc-400">Desain Tervalidasi</span>
              </div>

              {/* Search */}
              <div className="input-search-wrapper">
                <Search className="search-icon-fixed text-zinc-500" />
                <input
                  type="text"
                  placeholder="Cari nota, customer, bahan..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field input-with-search text-xs w-full bg-[#101014] border-[#24242e]"
                />
              </div>

              {/* List of Orders */}
              <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
                {productionQueueOrders.length === 0 ? (
                  <div className="p-8 text-center text-zinc-500 text-xs">
                    Tidak ada pesanan menunggu pengerjaan produksi saat ini.
                  </div>
                ) : (
                  productionQueueOrders.map((ord) => {
                    const isSelected = currentViewOrder?.id === ord.id;
                    const stageProd = ord.stageHistory?.find((s) => s.stage === 'Produksi');
                    const totalQty = ord.items.reduce((s, it) => s + it.qty, 0);

                    return (
                      <div
                        key={ord.id}
                        onClick={() => setSelectedOrderId(ord.id)}
                        className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all space-y-2 ${
                          isSelected
                            ? 'bg-[#1e1e28] border-red-500 shadow-md shadow-red-950/20'
                            : 'bg-[#111116] border-[#24242e] hover:border-zinc-700'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-red-400 text-xs">{ord.invoiceNumber}</span>
                          <span className="text-[10px] text-emerald-400 font-mono font-bold">{totalQty} pcs</span>
                        </div>

                        <div>
                          <div className="font-bold text-zinc-100 text-xs truncate">{ord.customerName}</div>
                          <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                            {ord.fabricName || 'Cotton Combed'} • {ord.productionType || 'Sablon DTF'}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#24242e] flex items-center justify-between text-[10px]">
                          <span className="text-zinc-400">
                            Operator: <strong className="text-zinc-300">{stageProd?.assignedTo || 'Belum di-take'}</strong>
                          </span>

                          {!stageProd?.assignedTo && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                takeOrderQuest(ord.id, 'Produksi', activeOperatorName, 'Operator Produksi');
                                setSelectedOrderId(ord.id);
                              }}
                              className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 font-bold text-white flex items-center gap-1 shadow-sm transition-all"
                            >
                              <span>Ambil Tugas</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Meja Kerja Produksi & Inspeksi Berkas Desain (8 Cols) */}
          <div className="lg:col-span-8 space-y-4">
            {currentViewOrder ? (
              <div className="bg-[#16161c] border border-[#24242e] rounded-2xl p-6 space-y-5 shadow-2xl">
                {/* Header Meja Kerja */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#24242e] pb-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-base font-bold text-white">
                        Meja Kerja Produksi: {currentViewOrder.invoiceNumber}
                      </h2>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300 font-medium border border-zinc-700">
                        {currentViewOrder.customerName}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Deadline Customer: <strong className="text-zinc-300">{currentViewOrder.customerDeadline || 'H+7'}</strong> • Desainer:{' '}
                      {currentViewOrder.designDeliverables?.designerName || 'Tim Desain'}
                    </p>
                  </div>

                  {/* Tabs */}
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#101014] border border-[#24242e]">
                    <button
                      onClick={() => setActiveTab('deliverables')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        activeTab === 'deliverables'
                          ? 'bg-red-600 text-white font-bold shadow-sm'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Berkas Desain Cetak</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('chat')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        activeTab === 'chat'
                          ? 'bg-red-600 text-white font-bold shadow-sm'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chat Desainer</span>
                    </button>
                  </div>
                </div>

                {activeTab === 'chat' ? (
                  <div className="space-y-3">
                    <ProjectChatWidget initialOrderId={currentViewOrder.id} isFloating={false} />
                  </div>
                ) : (
                  <div className="space-y-5 text-xs">
                    {/* ── 1. DIRECT VISUAL DELIVERABLES SHOWCASE (No Need to Download!) ── */}
                    <div className="space-y-3">
                      <div className="font-bold text-zinc-200 uppercase tracking-wider text-xs border-b border-[#24242e] pb-2 flex items-center justify-between">
                        <span>Berkas Desain Resmi dari Tim Desain</span>
                        <span className="text-[10px] text-emerald-400 font-semibold">✓ Tervalidasi Siap Produksi</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                        {/* Card 1: Mockup Visual 3D (Direct Image Preview) */}
                        <div className="p-3.5 rounded-xl bg-[#111116] border border-[#24242e] space-y-2 flex flex-col justify-between">
                          <div>
                            <span className="text-zinc-400 text-[10px] uppercase font-semibold block">1. Mockup Visual 3D</span>
                            <h4 className="font-bold text-white text-xs truncate mt-0.5">
                              {currentViewOrder.designDeliverables?.mockupName || 'Mockup-Pakaian-Final.png'}
                            </h4>
                          </div>

                          {/* Direct Image Box with Click-to-Zoom */}
                          <div
                            onClick={() => {
                              const url = currentViewOrder.designDeliverables?.mockupUrl || currentViewOrder.compressedImageUrl || '/images/mockup-default.png';
                              setZoomedImage({ url, title: `Mockup 3D: ${currentViewOrder.invoiceNumber}` });
                            }}
                            className="relative group cursor-pointer overflow-hidden rounded-lg bg-black/40 border border-zinc-700/60 flex items-center justify-center h-36"
                            title="Klik untuk membuka & perbesar foto (Scroll Wheel Zoom)"
                          >
                            <img
                              src={currentViewOrder.designDeliverables?.mockupUrl || currentViewOrder.compressedImageUrl || '/images/mockup-default.png'}
                              alt="Mockup"
                              className="max-h-full max-w-full object-contain p-1 group-hover:scale-105 transition-transform"
                            />
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 text-white font-semibold text-xs">
                              <ZoomIn className="w-4 h-4" />
                              <span>Lihat &amp; Zoom</span>
                            </div>
                          </div>

                          <a
                            href={currentViewOrder.designDeliverables?.mockupUrl || currentViewOrder.compressedImageUrl || '#'}
                            download="mockup_final.webp"
                            className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Unduh Mockup</span>
                          </a>
                        </div>

                        {/* Card 2: Print High-Res DTF 300 DPI (Direct Image Preview) */}
                        <div className="p-3.5 rounded-xl bg-[#111116] border border-[#24242e] space-y-2 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-zinc-400 text-[10px] uppercase font-semibold block">2. File DTF Cetak</span>
                              <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-mono">
                                {currentViewOrder.designDeliverables?.printFileDpi || 300} DPI
                              </span>
                            </div>
                            <h4 className="font-bold text-white text-xs truncate mt-0.5">
                              {currentViewOrder.designDeliverables?.printFileName || 'Sablon-DTF-300DPI.png'}
                            </h4>
                          </div>

                          {/* Direct Print Image Box */}
                          <div
                            onClick={() => {
                              const url = currentViewOrder.designDeliverables?.printFileUrl || currentViewOrder.designDeliverables?.mockupUrl || '/files/print-dtf.png';
                              setZoomedImage({ url, title: `File DTF Cetak: ${currentViewOrder.invoiceNumber}` });
                            }}
                            className="relative group cursor-pointer overflow-hidden rounded-lg bg-black/40 border border-zinc-700/60 flex items-center justify-center h-36"
                            title="Klik untuk membuka & perbesar file cetak (Scroll Wheel Zoom)"
                          >
                            {currentViewOrder.designDeliverables?.printFileUrl && currentViewOrder.designDeliverables.printFileUrl.startsWith('data:image') ? (
                              <img
                                src={currentViewOrder.designDeliverables.printFileUrl}
                                alt="DTF Print"
                                className="max-h-full max-w-full object-contain p-1 group-hover:scale-105 transition-transform"
                              />
                            ) : (
                              <div className="text-center p-2">
                                <ImageIcon className="w-8 h-8 text-zinc-500 mx-auto mb-1" />
                                <span className="text-[10px] text-zinc-400 font-mono block">Berkas DTF High-Res</span>
                              </div>
                            )}
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 text-white font-semibold text-xs">
                              <ZoomIn className="w-4 h-4" />
                              <span>Lihat &amp; Zoom</span>
                            </div>
                          </div>

                          <a
                            href={currentViewOrder.designDeliverables?.printFileUrl || '#'}
                            download="dtf_print_scale1.png"
                            className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Unduh File DTF</span>
                          </a>
                        </div>

                        {/* Card 3: Lembar Pola & Size (Excel or Image Preview) */}
                        <div className="p-3.5 rounded-xl bg-[#111116] border border-[#24242e] space-y-2 flex flex-col justify-between">
                          <div>
                            <span className="text-zinc-400 text-[10px] uppercase font-semibold block">3. Lembar Pola &amp; Size</span>
                            <h4 className="font-bold text-white text-xs truncate mt-0.5">
                              {currentViewOrder.designDeliverables?.polaFileName || 'Pola-SizeChart.xlsx'}
                            </h4>
                          </div>

                          {/* Excel Badge vs Image Preview Box */}
                          <div className="rounded-lg bg-black/40 border border-zinc-700/60 flex items-center justify-center h-36 p-3 text-center">
                            {currentViewOrder.designDeliverables?.polaFileName?.endsWith('.xlsx') ||
                            currentViewOrder.designDeliverables?.polaFileName?.endsWith('.xls') ||
                            currentViewOrder.designDeliverables?.polaFileName?.endsWith('.csv') ? (
                              <div className="space-y-1.5">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
                                  <FileSpreadsheet className="w-5 h-5" />
                                </div>
                                <span className="text-[11px] text-zinc-200 font-semibold block">Tabel Excel Size Chart</span>
                                <span className="text-[9px] text-zinc-500 block">Klik unduh untuk membuka di Excel</span>
                              </div>
                            ) : currentViewOrder.designDeliverables?.polaFileUrl && currentViewOrder.designDeliverables.polaFileUrl.startsWith('data:image') ? (
                              <div
                                onClick={() => setZoomedImage({ url: currentViewOrder.designDeliverables!.polaFileUrl!, title: `Lembar Pola: ${currentViewOrder.invoiceNumber}` })}
                                className="relative group cursor-pointer w-full h-full flex items-center justify-center"
                              >
                                <img
                                  src={currentViewOrder.designDeliverables.polaFileUrl}
                                  alt="Pola"
                                  className="max-h-full max-w-full object-contain"
                                />
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 text-white font-semibold text-xs rounded-lg">
                                  <ZoomIn className="w-4 h-4" />
                                  <span>Lihat &amp; Zoom</span>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-1">
                                <FileText className="w-8 h-8 text-blue-400 mx-auto" />
                                <span className="text-[10px] text-zinc-300 font-semibold block">Dokumen Pola Siap Potong</span>
                              </div>
                            )}
                          </div>

                          <a
                            href={currentViewOrder.designDeliverables?.polaFileUrl || '#'}
                            download={currentViewOrder.designDeliverables?.polaFileName || 'pola_size_chart.xlsx'}
                            className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Unduh Pola / Excel</span>
                          </a>
                        </div>
                      </div>

                      {currentViewOrder.designDeliverables?.notes && (
                        <div className="p-3.5 rounded-xl bg-[#111116] border border-[#24242e] text-xs">
                          <span className="text-zinc-400 font-semibold block mb-1">Catatan Khusus dari Desainer:</span>
                          <p className="text-zinc-200">{currentViewOrder.designDeliverables.notes}</p>
                        </div>
                      )}
                    </div>

                    {/* ── 2. PRODUCTION LINE ITEMS TABLE (Final Qty breakdown) ── */}
                    <div className="p-4 rounded-xl bg-[#111116] border border-[#24242e] space-y-2.5">
                      <span className="font-bold text-zinc-200 block text-xs">Rincian Item yang Harus Diproduksi:</span>
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="text-zinc-400 border-b border-[#24242e] text-[11px] uppercase">
                            <th className="pb-2">SKU</th>
                            <th className="pb-2">Nama Produk / Jasa</th>
                            <th className="pb-2 text-center">Target Qty</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#24242e]">
                          {currentViewOrder.items.map((it) => (
                            <tr key={it.id}>
                              <td className="py-2.5 font-mono text-zinc-400">{it.sku || '-'}</td>
                              <td className="py-2.5 font-semibold text-zinc-200">{it.name}</td>
                              <td className="py-2.5 text-center font-bold text-emerald-400">{it.qty} pcs</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* ── 3. WORKSHOP PRODUCTION CHECKPOINTS ── */}
                    <div className="p-4 rounded-xl bg-[#111116] border border-[#24242e] space-y-3">
                      <span className="font-bold text-zinc-200 block text-xs">Checkpoint Progres Produksi Workshop:</span>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#16161c] border border-[#24242e] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={bahanReady}
                            onChange={(e) => setBahanReady(e.target.checked)}
                            className="rounded text-red-600 focus:ring-0"
                          />
                          <span className="text-xs font-semibold text-zinc-200">1. Bahan &amp; Pola Siap</span>
                        </label>

                        <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#16161c] border border-[#24242e] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sablonDone}
                            onChange={(e) => setSablonDone(e.target.checked)}
                            className="rounded text-red-600 focus:ring-0"
                          />
                          <span className="text-xs font-semibold text-zinc-200">2. Sablon / DTF Selesai</span>
                        </label>

                        <label className="flex items-center gap-2 p-2.5 rounded-lg bg-[#16161c] border border-[#24242e] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sewingDone}
                            onChange={(e) => setSewingDone(e.target.checked)}
                            className="rounded text-red-600 focus:ring-0"
                          />
                          <span className="text-xs font-semibold text-zinc-200">3. Sewing / Jahit Selesai</span>
                        </label>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-4 border-t border-[#24242e] flex items-center justify-between">
                      <span className="text-[11px] text-zinc-400">
                        Setelah selesai, pesanan akan diteruskan ke tim Quality Control (QC) untuk inspeksi akhir.
                      </span>
                      <button
                        type="button"
                        onClick={handleFinishProduction}
                        className="btn-primary text-xs py-2.5 px-6 bg-red-600 hover:bg-red-700 font-bold flex items-center gap-2 shadow-md text-white"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Selesaikan Produksi &amp; Serahkan ke QC</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-12 text-center text-zinc-500 bg-[#16161c] border border-[#24242e] rounded-2xl">
                Silakan pilih pesanan dari antrean di sebelah kiri untuk membuka Meja Kerja Produksi.
              </div>
            )}
          </div>
        </div>

        {/* ── IMAGE ZOOM / LIGHTBOX MODAL WITH SCROLL WHEEL ZOOM ───────────── */}
        {zoomedImage && (
          <div
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in duration-200 select-none"
            onClick={() => setZoomedImage(null)}
          >
            <div
              className="w-full max-w-5xl flex items-center justify-between p-3.5 bg-[#181822] border border-zinc-700/60 rounded-t-2xl mb-1 text-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-red-500" />
                <span className="font-bold text-xs truncate max-w-sm sm:max-w-md">
                  {zoomedImage.title || 'Foto Pratinjau Desain'}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-zinc-800 text-[10px] font-mono text-zinc-300 border border-zinc-700">
                  {Math.round(zoomScale * 100)}%
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomScale((prev) => Math.min(prev + 0.25, 5.0))}
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs transition-all"
                  title="Perbesar (Zoom In)"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomScale((prev) => Math.max(prev - 0.25, 0.5))}
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs transition-all"
                  title="Perkecil (Zoom Out)"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoomScale(1);
                    setPanOffset({ x: 0, y: 0 });
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold flex items-center gap-1 transition-all"
                  title="Reset Zoom 1:1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="text-[11px]">100%</span>
                </button>
                <a
                  href={zoomedImage.url}
                  download={zoomedImage.title || 'pobo_production_file.webp'}
                  className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh</span>
                </a>
                <button
                  type="button"
                  onClick={() => setZoomedImage(null)}
                  className="p-1.5 rounded-lg bg-zinc-800 hover:bg-red-600 text-zinc-300 hover:text-white transition-all ml-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              onWheel={handleWheelZoom}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className={`w-full max-w-5xl h-[80vh] flex items-center justify-center overflow-hidden p-4 bg-[#111116] border border-zinc-800 rounded-b-2xl shadow-2xl relative select-none ${
                zoomScale > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={zoomedImage.url}
                alt="Zoomed preview"
                draggable={false}
                style={{
                  transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomScale})`,
                  transition: isDragging ? 'none' : 'transform 0.12s ease-out',
                }}
                className="max-w-full max-h-full object-contain rounded-xl shadow-2xl pointer-events-none"
              />
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
