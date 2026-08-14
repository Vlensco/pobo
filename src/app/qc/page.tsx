'use client';

import React, { useState, useEffect } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { POSOrder, QCChecklist } from '@/lib/poboData';
import ProjectChatWidget from '@/components/chat/ProjectChatWidget';
import {
  ShieldCheck, Search, CheckCircle2, Clock, AlertTriangle,
  Upload, FileText, Lock, Play, ArrowRight, XCircle,
  Check, FileCheck, Layers, Eye, Download, UserCheck, MessageSquare,
  RefreshCw, CheckSquare, X, ZoomIn, ZoomOut, RotateCcw,
  FileSpreadsheet, Image as ImageIcon
} from 'lucide-react';

export default function QCPage() {
  const { orders, takeOrderQuest, submitQCChecklist } = useData();
  const { user } = useAuth();

  const activeInspectorName = user?.name || 'Maya Sartika (QC Specialist)';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'checklist' | 'chat'>('checklist');

  // QC Checklist Items State
  const [stitchQuality, setStitchQuality] = useState(true);
  const [sizeAccuracy, setSizeAccuracy] = useState(true);
  const [printQuality, setPrintQuality] = useState(true);
  const [cleanlinessPackaging, setCleanlinessPackaging] = useState(true);
  const [qcNotes, setQcNotes] = useState('');

  // Lightbox Zoom state
  const [zoomedImage, setZoomedImage] = useState<{ url: string; title?: string } | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Orders in QC Stage
  const qcQueueOrders = orders.filter((o) => {
    const isQcStage = o.currentStage === 'QC';
    const matchesSearch =
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.invoiceNumber && o.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (o.teamName && o.teamName.toLowerCase().includes(searchTerm.toLowerCase()));
    return isQcStage && matchesSearch;
  });

  const currentViewOrder = selectedOrderId
    ? orders.find((o) => o.id === selectedOrderId)
    : qcQueueOrders[0] || null;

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

  // Handle Pass QC
  const handlePassQC = () => {
    if (!currentViewOrder) return;

    if (!stitchQuality || !sizeAccuracy || !printQuality || !cleanlinessPackaging) {
      alert('Seluruh 4 kriteria checklist QC harus dicentang untuk meloloskan pesanan!');
      return;
    }

    const checklist: QCChecklist = {
      stitchQuality,
      sizeAccuracy,
      printQuality,
      cleanlinessPackaging,
      notes: qcNotes || 'Seluruh standar kualitas lolos uji inspeksi fisik.',
      inspectorName: activeInspectorName,
      status: 'passed',
    };

    submitQCChecklist(currentViewOrder.id, checklist, activeInspectorName, true);
    alert(`Pesanan ${currentViewOrder.invoiceNumber} LULUS QC! Status pesanan telah diubah menjadi SELESAI / SIAP KIRIM, dan Group Chat proyek telah diarsipkan.`);
    setSelectedOrderId(null);
    setQcNotes('');
  };

  // Handle Reject QC (Send back to Production)
  const handleRejectQC = () => {
    if (!currentViewOrder) return;
    if (!qcNotes.trim()) {
      alert('Mohon tuliskan detail alasan perbaikan / revisi pada kolom catatan sebelum mengembalikan ke produksi!');
      return;
    }

    const checklist: QCChecklist = {
      stitchQuality,
      sizeAccuracy,
      printQuality,
      cleanlinessPackaging,
      notes: qcNotes,
      inspectorName: activeInspectorName,
      status: 'rejected',
    };

    submitQCChecklist(currentViewOrder.id, checklist, activeInspectorName, false);
    alert(`Pesanan ${currentViewOrder.invoiceNumber} dikembalikan ke tahap PRODUKSI untuk perbaikan.`);
    setSelectedOrderId(null);
    setQcNotes('');
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#24242e] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-red-500" />
              <span>Modul Quality Control (QC) &amp; Inspeksi Akhir Produk</span>
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Pusat inspeksi fisik garmen, checklist digital kerapian jahitan/sablon, dan penerbitan persetujuan serah terima.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3.5 py-1.5 rounded-xl bg-[#16161c] border border-[#24242e] text-xs flex items-center gap-2 text-zinc-300">
              <UserCheck className="w-4 h-4 text-emerald-400" />
              <span>Inspector QC: <strong className="text-white">{activeInspectorName}</strong></span>
            </div>
          </div>
        </div>

        {/* ── 2 COLUMNS: LEFT QUEUE & RIGHT WORK DESK ───────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN: Antrean QC (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-[#16161c] border border-[#24242e] rounded-2xl p-4 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between border-b border-[#24242e] pb-2.5">
                <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
                  Antrean Menunggu QC ({qcQueueOrders.length})
                </span>
                <span className="text-[10px] text-zinc-400">Selesai Produksi</span>
              </div>

              {/* Search */}
              <div className="input-search-wrapper">
                <Search className="search-icon-fixed text-zinc-500" />
                <input
                  type="text"
                  placeholder="Cari nota, customer..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field input-with-search text-xs w-full bg-[#101014] border-[#24242e]"
                />
              </div>

              {/* List of Orders */}
              <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
                {qcQueueOrders.length === 0 ? (
                  <div className="p-8 text-center text-zinc-500 text-xs">
                    Tidak ada pesanan menunggu inspeksi QC saat ini.
                  </div>
                ) : (
                  qcQueueOrders.map((ord) => {
                    const isSelected = currentViewOrder?.id === ord.id;
                    const stageQc = ord.stageHistory?.find((s) => s.stage === 'QC');
                    const totalQty = ord.items.reduce((sum, it) => sum + it.qty, 0);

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
                          <span className="text-[10px] text-emerald-400 font-bold font-mono">
                            {totalQty} pcs
                          </span>
                        </div>

                        <div>
                          <div className="font-bold text-zinc-100 text-xs truncate">{ord.customerName}</div>
                          <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                            {ord.packageType || 'Reguler'} • {ord.fabricName || 'Cotton 24s'}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#24242e] flex items-center justify-between text-[10px]">
                          <span className="text-zinc-400">
                            Inspector: <strong className="text-zinc-300">{stageQc?.assignedTo || 'Belum di-take'}</strong>
                          </span>

                          {!stageQc?.assignedTo && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                takeOrderQuest(ord.id, 'QC', activeInspectorName, 'QC Inspector');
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

          {/* RIGHT COLUMN: Meja Kerja Inspeksi & Digital Checklist (8 Cols) */}
          <div className="lg:col-span-8 space-y-4">
            {currentViewOrder ? (
              <div className="bg-[#16161c] border border-[#24242e] rounded-2xl p-6 space-y-5 shadow-2xl">
                {/* Header Meja Kerja */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#24242e] pb-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-base font-bold text-white">
                        Inspeksi QC: {currentViewOrder.invoiceNumber}
                      </h2>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300 font-medium border border-zinc-700">
                        {currentViewOrder.customerName}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Deadline Customer: <strong className="text-zinc-300">{currentViewOrder.customerDeadline || 'H+7'}</strong> • Tim:{' '}
                      {currentViewOrder.teamName || '-'}
                    </p>
                  </div>

                  {/* Tabs */}
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#101014] border border-[#24242e]">
                    <button
                      onClick={() => setActiveTab('checklist')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                        activeTab === 'checklist'
                          ? 'bg-red-600 text-white font-bold shadow-sm'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <CheckSquare className="w-3.5 h-3.5" />
                      <span>Checklist Digital QC</span>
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
                      <span>Chat Proyek</span>
                    </button>
                  </div>
                </div>

                {activeTab === 'chat' ? (
                  <ProjectChatWidget initialOrderId={currentViewOrder.id} isFloating={false} />
                ) : (
                  <div className="space-y-5 text-xs">
                    {/* ── 1. DESIGN SPEC & DIRECT MOCKUP PREVIEW ── */}
                    <div className="p-4 rounded-2xl bg-[#111116] border border-[#24242e] space-y-3">
                      <span className="font-bold text-zinc-200 uppercase tracking-wider text-xs block">
                        Spesifikasi Desain &amp; Acuan Standar
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3 rounded-xl bg-[#16161c] border border-[#24242e]">
                          <span className="text-zinc-500 block text-[10px]">Bahan / Kain:</span>
                          <strong className="text-zinc-200 text-xs block mt-0.5">{currentViewOrder.fabricName || 'Cotton Combed 24s'}</strong>
                        </div>
                        <div className="p-3 rounded-xl bg-[#16161c] border border-[#24242e]">
                          <span className="text-zinc-500 block text-[10px]">Tipe Produksi:</span>
                          <strong className="text-zinc-200 text-xs block mt-0.5">{currentViewOrder.productionType || 'Sablon DTF'}</strong>
                        </div>
                        <div className="p-3 rounded-xl bg-[#16161c] border border-[#24242e]">
                          <span className="text-zinc-500 block text-[10px]">Paket SLA:</span>
                          <strong className="text-zinc-200 text-xs block mt-0.5">{currentViewOrder.packageType}</strong>
                        </div>
                      </div>

                      {/* Mockup Preview Thumbnail */}
                      <div className="pt-2 border-t border-[#24242e] flex items-center gap-4">
                        <div
                          onClick={() => {
                            const url = currentViewOrder.designDeliverables?.mockupUrl || currentViewOrder.compressedImageUrl || '/images/mockup-default.png';
                            setZoomedImage({ url, title: `Mockup Acuan QC: ${currentViewOrder.invoiceNumber}` });
                          }}
                          className="relative group cursor-pointer w-20 h-20 rounded-xl bg-black/40 border border-zinc-700/60 flex items-center justify-center shrink-0"
                          title="Klik untuk membuka & perbesar (Scroll Wheel Zoom)"
                        >
                          <img
                            src={currentViewOrder.designDeliverables?.mockupUrl || currentViewOrder.compressedImageUrl || '/images/mockup-default.png'}
                            alt="Mockup Acuan"
                            className="max-h-full max-w-full object-contain p-1 group-hover:scale-105 transition-transform"
                          />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-semibold rounded-xl">
                            Zoom
                          </div>
                        </div>

                        <div>
                          <span className="font-semibold text-zinc-200 text-xs block">Mockup Visual Resmi dari Desainer</span>
                          <p className="text-[11px] text-zinc-400 mt-0.5">
                            Gunakan gambar acuan ini untuk memastikan penempatan sablon, ukuran logo dada, dan jahitan presisi 100%.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* ── 2. ITEMS TARGET QUANTITY BREAKDOWN ── */}
                    <div className="p-4 rounded-xl bg-[#111116] border border-[#24242e] space-y-2.5">
                      <span className="font-bold text-zinc-200 block text-xs">Pemeriksaan Fisik Kuantitas Produk:</span>
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="text-zinc-400 border-b border-[#24242e] text-[11px] uppercase">
                            <th className="pb-2">SKU</th>
                            <th className="pb-2">Nama Produk / Jasa</th>
                            <th className="pb-2 text-center">Kuantitas Final</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#24242e]">
                          {currentViewOrder.items.map((it) => (
                            <tr key={it.id}>
                              <td className="py-2 font-mono text-zinc-400">{it.sku || '-'}</td>
                              <td className="py-2 font-semibold text-zinc-200">{it.name}</td>
                              <td className="py-2 text-center font-bold text-emerald-400">{it.qty} pcs</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* ── 3. DIGITAL QC CHECKLIST ── */}
                    <div className="p-4 rounded-xl bg-[#111116] border border-[#24242e] space-y-3">
                      <span className="font-bold text-zinc-200 block text-xs">Checklist Standar Kualitas POBO (Wajib Centang 4 Poin):</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#16161c] border border-[#24242e] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={stitchQuality}
                            onChange={(e) => setStitchQuality(e.target.checked)}
                            className="rounded text-red-600 focus:ring-0"
                          />
                          <div>
                            <span className="text-xs font-semibold text-zinc-200 block">1. Kerapian Jahitan &amp; Obras</span>
                            <span className="text-[10px] text-zinc-400">Bebas benang sisa, jahitan rantai rapi &amp; kuat</span>
                          </div>
                        </label>

                        <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#16161c] border border-[#24242e] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={printQuality}
                            onChange={(e) => setPrintQuality(e.target.checked)}
                            className="rounded text-red-600 focus:ring-0"
                          />
                          <div>
                            <span className="text-xs font-semibold text-zinc-200 block">2. Posisi Sablon / Bordir Presisi</span>
                            <span className="text-[10px] text-zinc-400">Warna tajam, posisi simetris sesuai mockup 3D</span>
                          </div>
                        </label>

                        <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#16161c] border border-[#24242e] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sizeAccuracy}
                            onChange={(e) => setSizeAccuracy(e.target.checked)}
                            className="rounded text-red-600 focus:ring-0"
                          />
                          <div>
                            <span className="text-xs font-semibold text-zinc-200 block">3. Kuantitas Pecah Size Chart Klop</span>
                            <span className="text-[10px] text-zinc-400">Jumlah per ukuran (S/M/L/XL) lengkap tanpa selisih</span>
                          </div>
                        </label>

                        <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[#16161c] border border-[#24242e] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={cleanlinessPackaging}
                            onChange={(e) => setCleanlinessPackaging(e.target.checked)}
                            className="rounded text-red-600 focus:ring-0"
                          />
                          <div>
                            <span className="text-xs font-semibold text-zinc-200 block">4. Kebersihan Kain &amp; Final Packaging</span>
                            <span className="text-[10px] text-zinc-400">Bebas noda minyak/kapur, plastik kemas rapi + hangtag</span>
                          </div>
                        </label>
                      </div>
                    </div>

                    {/* Notes */}
                    <div className="space-y-1">
                      <label className="text-zinc-300 font-semibold">Catatan Pemeriksaan Inspector QC:</label>
                      <textarea
                        rows={2}
                        value={qcNotes}
                        onChange={(e) => setQcNotes(e.target.value)}
                        placeholder="Tuliskan catatan inspeksi atau detail revisi jika di-reject..."
                        className="input-field text-xs w-full bg-[#111116] border-[#24242e]"
                      />
                    </div>

                    {/* Action Buttons: Pass vs Reject */}
                    <div className="pt-4 border-t border-[#24242e] flex flex-col sm:flex-row items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleRejectQC}
                        className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-red-950 text-red-400 border border-red-500/30 text-xs font-bold flex items-center gap-1.5 transition-all w-full sm:w-auto justify-center"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>Reject &amp; Kembalikan ke Produksi</span>
                      </button>

                      <button
                        type="button"
                        onClick={handlePassQC}
                        className="btn-primary text-xs py-2.5 px-6 bg-emerald-600 hover:bg-emerald-700 font-bold flex items-center gap-2 shadow-md text-white w-full sm:w-auto justify-center"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Loloskan QC &amp; Terbitkan Serah Terima</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="p-12 text-center text-zinc-500 bg-[#16161c] border border-[#24242e] rounded-2xl">
                Silakan pilih pesanan dari antrean di sebelah kiri untuk membuka Meja Kerja QC.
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
                  download={zoomedImage.title || 'pobo_qc_mockup.webp'}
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
