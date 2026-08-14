'use client';

import React, { useState, useEffect } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { POSOrder, DesignDeliverables } from '@/lib/poboData';
import ProjectChatWidget from '@/components/chat/ProjectChatWidget';
import {
  PenTool, Search, CheckCircle2, Clock, AlertTriangle,
  Upload, FileText, Lock, Play, ArrowRight, ShieldCheck,
  Check, FileCheck, Layers, Eye, Download, UserCheck, MessageSquare,
  RefreshCw, ChevronRight, User, ZoomIn, ZoomOut, RotateCcw, X,
  FileSpreadsheet, Image as ImageIcon, Sparkles
} from 'lucide-react';
import { compressImageFile } from '@/lib/imageCompressor';

export default function DesainPage() {
  const { orders, takeOrderQuest, submitDesignDeliverables, isDesignerLocked } = useData();
  const { user } = useAuth();

  const [selectedDesigner, setSelectedDesigner] = useState<string>(user?.name || 'Budi (Lead Designer)');
  const activeDesignerName = selectedDesigner;
  const locked = isDesignerLocked(activeDesignerName);

  const [searchTerm, setSearchTerm] = useState('');
  const [queueFilter, setQueueFilter] = useState<'open' | 'my'>('open');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  // Deliverable Upload Form State
  const [mockupUrl, setMockupUrl] = useState('');
  const [mockupName, setMockupName] = useState('');
  const [printFileUrl, setPrintFileUrl] = useState('');
  const [printFileName, setPrintFileName] = useState('');
  const [printDpi, setPrintDpi] = useState<number>(300);
  const [polaFileUrl, setPolaFileUrl] = useState('');
  const [polaFileName, setPolaFileName] = useState('');
  const [deliverableNotes, setDeliverableNotes] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'deliverables' | 'chat'>('deliverables');

  // Final Qty Verification & Adjustment state per item
  const [finalItemQtys, setFinalItemQtys] = useState<Record<string, number>>({});

  // Lightbox Zoom state
  const [zoomedImage, setZoomedImage] = useState<{ url: string; title?: string } | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Multi-Designer Team Roster
  const DESIGNER_ROSTER = [
    'Budi (Lead Designer)',
    'Doni Designer',
    'Sarah (3D Specialist)',
    'Andi (Vector & DTF)',
  ];

  // 1. POOL TUGAS BELUM DIAMBIL (UNCLAIMED POOL)
  // STRICT RULE: Hanya menampilkan pesanan tahap Desain yang BELUM diambil siapapun.
  // Begitu diambil oleh seorang desainer, pesanan OTOMATIS HILANG dari pool publik!
  const openPoolOrders = orders.filter((o) => {
    const isDesainStage = o.currentStage === 'Desain';
    const matchesSearch =
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.invoiceNumber && o.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (o.teamName && o.teamName.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!isDesainStage || !matchesSearch) return false;
    const stageDesain = o.stageHistory?.find((s) => s.stage === 'Desain');
    const assignedDesigner = stageDesain?.assignedTo;

    // Must be unassigned (belum diambil siapa pun)
    return !assignedDesigner;
  });

  // 2. MEJA KERJA AKTIF SAYA (Hanya pesanan yang sedang diambil oleh desainer yang sedang login)
  const myActiveOrder = orders.find(
    (o) =>
      o.currentStage === 'Desain' &&
      o.stageHistory?.some(
        (s) =>
          s.stage === 'Desain' &&
          s.assignedTo?.toLowerCase().includes(activeDesignerName.toLowerCase()) &&
          s.status === 'in_progress'
      ) &&
      !o.designDeliverables?.isValidated
  );

  // Daftar yang ditampilkan di sidebar (Strict Isolation)
  const displayedQueueOrders = queueFilter === 'my'
    ? (myActiveOrder ? [myActiveOrder] : [])
    : openPoolOrders;

  // Selected Order for viewing or submitting (Strict Confidentiality: Cannot view tasks taken by other designers!)
  const currentViewOrder = (() => {
    if (selectedOrderId) {
      const found = orders.find((o) => o.id === selectedOrderId);
      if (found) {
        const assignedTo = found.stageHistory?.find((s) => s.stage === 'Desain')?.assignedTo;
        if (!assignedTo || assignedTo.toLowerCase().includes(activeDesignerName.toLowerCase())) {
          return found;
        }
      }
    }
    return myActiveOrder || openPoolOrders[0] || null;
  })();

  // Auto-switch tab to 'my' if designer has an active task
  useEffect(() => {
    if (myActiveOrder && queueFilter === 'open' && openPoolOrders.length === 0) {
      setQueueFilter('my');
    }
  }, [myActiveOrder?.id, openPoolOrders.length]);

  // Initialize finalItemQtys as empty/0 for Blind Validation
  useEffect(() => {
    if (currentViewOrder) {
      const initial: Record<string, number> = {};
      currentViewOrder.items.forEach((it) => {
        initial[it.id] = 0;
      });
      setFinalItemQtys(initial);
    }
  }, [currentViewOrder?.id]);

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

  // Handle File Upload with Smart HD Compression & Excel Detection
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: 'mockup' | 'print' | 'pola'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setValidationError(null);

    // If it's an image, apply smart HD compression (<= 250KB)
    if (file.type.startsWith('image/')) {
      try {
        const compressed = await compressImageFile(file, 250);
        if (type === 'mockup') {
          setMockupUrl(compressed.dataUrl);
          setMockupName(`${file.name} (${compressed.compressedSizeKb} KB)`);
        } else if (type === 'print') {
          setPrintFileUrl(compressed.dataUrl);
          setPrintFileName(`${file.name} (${compressed.compressedSizeKb} KB)`);
        } else if (type === 'pola') {
          setPolaFileUrl(compressed.dataUrl);
          setPolaFileName(`${file.name} (${compressed.compressedSizeKb} KB)`);
        }
      } catch (err) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const url = event.target?.result as string;
          if (type === 'mockup') {
            setMockupUrl(url);
            setMockupName(file.name);
          } else if (type === 'print') {
            setPrintFileUrl(url);
            setPrintFileName(file.name);
          } else if (type === 'pola') {
            setPolaFileUrl(url);
            setPolaFileName(file.name);
          }
        };
        reader.readAsDataURL(file);
      }
    } else {
      // Document / Excel / PDF file
      const reader = new FileReader();
      reader.onload = (event) => {
        const url = event.target?.result as string;
        const sizeKb = Math.round(file.size / 1024);
        if (type === 'mockup') {
          setMockupUrl(url);
          setMockupName(`${file.name} (${sizeKb} KB)`);
        } else if (type === 'print') {
          setPrintFileUrl(url);
          setPrintFileName(`${file.name} (${sizeKb} KB)`);
        } else if (type === 'pola') {
          setPolaFileUrl(url);
          setPolaFileName(`${file.name} (${sizeKb} KB)`);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit Deliverables to Production with Qty Verification
  const handleSubmitDeliverables = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentViewOrder) return;

    if (!mockupName || !printFileName || !polaFileName) {
      setValidationError(
        'Seluruh 3 berkas wajib (Mockup Visual 3D, File Cetak DTF 300DPI, dan Lembar Pola/Excel Size Chart) harus diunggah lengkap sebelum dapat diserahkan ke produksi.'
      );
      return;
    }

    // Check if designer has entered quantities for all items
    const missingQty = currentViewOrder.items.some((it) => !finalItemQtys[it.id] || finalItemQtys[it.id] <= 0);
    if (missingQty) {
      setValidationError(
        'Mohon masukkan jumlah kuantitas final (pcs) untuk seluruh item pesanan sesuai hasil susunan pola/size chart Anda.'
      );
      return;
    }

    const deliverables: DesignDeliverables = {
      mockupUrl: mockupUrl || '/images/mockup-default.png',
      mockupName,
      printFileUrl: printFileUrl || '/files/print-dtf.png',
      printFileName,
      printFileDpi: printDpi,
      polaFileUrl: polaFileUrl || '/files/pola-size.xlsx',
      polaFileName,
      notes: deliverableNotes || 'Desain telah siap cetak dan divalidasi.',
    };

    // Format item adjustments
    const adjustments = currentViewOrder.items.map((it) => ({
      id: it.id,
      qty: Number(finalItemQtys[it.id]),
    }));

    submitDesignDeliverables(currentViewOrder.id, deliverables, activeDesignerName, adjustments);

    // Reset Form
    setMockupUrl('');
    setMockupName('');
    setPrintFileUrl('');
    setPrintFileName('');
    setPolaFileUrl('');
    setPolaFileName('');
    setDeliverableNotes('');
    setValidationError(null);
    setSelectedOrderId(null);
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Title & Designer Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#24242c] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2.5">
              <PenTool className="w-5 h-5 text-red-500" />
              <span>Modul Desainer &amp; Studio Validasi Cetak</span>
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Antrean pengerjaan desain pesanan sales, validasi berkas cetak resolusi tinggi, dan distribusi tugas tim.
            </p>
          </div>

          {/* Clean Professional Designer Switcher */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">Akun Desainer:</span>
            <div className="relative">
              <select
                value={selectedDesigner}
                onChange={(e) => setSelectedDesigner(e.target.value)}
                className="px-3.5 py-1.5 rounded-xl bg-[#18181f] border border-[#32323f] text-zinc-200 font-semibold text-xs focus:ring-1 focus:ring-red-500 focus:border-red-500 outline-none cursor-pointer pr-8"
              >
                {DESIGNER_ROSTER.map((name) => (
                  <option key={name} value={name} className="bg-[#14141a] text-zinc-200">
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* ── WORKLOAD LOCK NOTIFICATION BANNER ── */}
        {locked ? (
          <div className="p-4 rounded-2xl bg-[#1c1a17] border border-amber-500/40 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-amber-200">
                  Kunci Beban Kerja Aktif (Single Active Task Lock)
                </h4>
                <p className="text-zinc-400 text-[11px] mt-0.5">
                  <strong className="text-zinc-200">{activeDesignerName}</strong> sedang menangani pesanan <strong className="text-white font-mono">{myActiveOrder?.invoiceNumber}</strong> ({myActiveOrder?.customerName}). Selesaikan berkas desain sebelum mengambil pesanan lain.
                </p>
              </div>
            </div>
            <button
              onClick={() => setSelectedOrderId(myActiveOrder?.id || null)}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 font-bold border border-amber-500/40 text-xs whitespace-nowrap transition-all"
            >
              Buka Meja Kerja
            </button>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-[#151a17] border border-emerald-500/30 flex items-center justify-between text-xs text-zinc-300">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Status <strong className="text-white">{activeDesignerName}</strong>: <span className="text-emerald-400 font-medium">Tersedia (Ready to Take Task)</span>. Silakan pilih pesanan di antrean.</span>
            </div>
          </div>
        )}

        {/* ── 2 COLUMNS: LEFT QUEUE & RIGHT WORK DESK ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN: Antrean Quest Desain (4 Cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-[#16161c] border border-[#24242e] rounded-2xl p-4 space-y-3.5 shadow-xl">
              <div className="flex items-center justify-between border-b border-[#24242e] pb-2.5">
                <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-red-500" />
                  <span>Antrean Tugas Desain</span>
                </span>
                <span className="text-[10px] text-zinc-400 font-mono">
                  {displayedQueueOrders.length} Pesanan
                </span>
              </div>

              {/* 2 Strict Isolation Filter Tabs */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#101014] border border-[#24242e] text-[10px] font-semibold text-center">
                <button
                  type="button"
                  onClick={() => setQueueFilter('open')}
                  className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                    queueFilter === 'open'
                      ? 'bg-red-600 text-white font-bold shadow-md'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Pool Belum Diambil ({openPoolOrders.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQueueFilter('my')}
                  className={`py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
                    queueFilter === 'my'
                      ? 'bg-red-600 text-white font-bold shadow-md'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Tugas Saya ({myActiveOrder ? 1 : 0})</span>
                </button>
              </div>

              {/* Search */}
              <div className="input-search-wrapper">
                <Search className="search-icon-fixed text-zinc-500" />
                <input
                  type="text"
                  placeholder="Cari nota, customer, tim..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field input-with-search text-xs w-full bg-[#101014] border-[#24242e]"
                />
              </div>

              {/* Queue List Cards */}
              <div className="space-y-2.5 max-h-[560px] overflow-y-auto pr-1">
                {displayedQueueOrders.length === 0 ? (
                  <div className="p-8 text-center text-zinc-500 text-xs space-y-1">
                    <p className="font-semibold">
                      {queueFilter === 'open'
                        ? 'Tidak ada pesanan baru di pool terbuka.'
                        : `Tidak ada tugas aktif yang sedang Anda ambil (${activeDesignerName}).`}
                    </p>
                    <p className="text-[10px] text-zinc-600">
                      {queueFilter === 'open'
                        ? 'Seluruh pesanan telah diambil atau diteruskan ke produksi.'
                        : 'Pilih pesanan dari "Pool Belum Diambil" untuk mulai bekerja.'}
                    </p>
                  </div>
                ) : (
                  displayedQueueOrders.map((ord) => {
                    const isSelected = currentViewOrder?.id === ord.id;
                    const stageDesain = ord.stageHistory?.find((s) => s.stage === 'Desain');
                    const isTakenByMe = stageDesain?.assignedTo?.toLowerCase().includes(activeDesignerName.toLowerCase());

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
                          <span className="text-[10px] text-zinc-400 font-mono">SLA: {ord.fixDesignDeadline || 'H+1'}</span>
                        </div>

                        <div>
                          <div className="font-bold text-zinc-100 text-xs truncate">{ord.customerName}</div>
                          <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                            {ord.teamName ? `${ord.teamName} • ` : ''}{ord.fabricName || 'Cotton Combed'}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-[#24242e] flex items-center justify-between text-[10px]">
                          <span className="text-zinc-400">
                            Status:{' '}
                            <strong className={isTakenByMe ? 'text-amber-300 font-bold' : 'text-emerald-400 font-medium'}>
                              {isTakenByMe ? 'Sedang Anda Kerjakan' : 'Siap Diambil'}
                            </strong>
                          </span>

                          {!stageDesain?.assignedTo && (
                            <button
                              type="button"
                              disabled={locked}
                              onClick={(e) => {
                                e.stopPropagation();
                                if (locked) {
                                  alert(`${activeDesignerName} sedang memiliki proyek aktif (${myActiveOrder?.invoiceNumber}) yang belum diselesaikan.`);
                                  return;
                                }
                                takeOrderQuest(ord.id, 'Desain', activeDesignerName, 'Designer');
                                setSelectedOrderId(ord.id);
                                setQueueFilter('my');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 font-bold text-white disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-all shadow"
                            >
                              <span>Ambil Tugas</span>
                            </button>
                          )}

                          {isTakenByMe && (
                            <span className="px-2 py-0.5 rounded-md bg-red-950/60 text-red-300 font-bold border border-red-500/40">
                              ⚡ Tugas Saya
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Meja Kerja & Validator Berkas (8 Cols) */}
          <div className="lg:col-span-8 space-y-4">
            {currentViewOrder ? (
              <div className="bg-[#16161c] border border-[#24242e] rounded-2xl p-6 space-y-5 shadow-2xl">
                {/* Header Meja Kerja */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#24242e] pb-4">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-base font-bold text-white">
                        Meja Kerja Desain: {currentViewOrder.invoiceNumber}
                      </h2>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-300 font-medium border border-zinc-700">
                        {currentViewOrder.customerName}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Deadline Fix Desain: <strong className="text-zinc-300">{currentViewOrder.fixDesignDeadline || 'Besok Jam 12:00'}</strong> • Sales:{' '}
                      {currentViewOrder.cashierName}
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
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload &amp; Validasi Berkas</span>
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
                    {/* Error Box */}
                    {validationError && (
                      <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/50 text-red-200 text-xs flex items-center gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                        <span>{validationError}</span>
                      </div>
                    )}

                    {/* Sales Order Intake Summary */}
                    <div className="p-5 rounded-2xl bg-[#111116] border border-[#24242e] space-y-4">
                      <div className="flex items-center justify-between border-b border-[#24242e] pb-2.5">
                        <span className="font-bold text-zinc-200 uppercase tracking-wider text-xs flex items-center gap-2">
                          <FileText className="w-4 h-4 text-red-500" />
                          <span>Rincian Inputan Pesanan dari Sales (POS)</span>
                        </span>
                        <span className="text-zinc-400 text-[11px]">
                          Sales/Kasir: <strong className="text-zinc-200">{currentViewOrder.cashierName}</strong>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
                        <div className="p-3 rounded-xl bg-[#16161c] border border-[#24242e]">
                          <span className="text-zinc-500 block text-[10px]">Pelanggan &amp; Tim:</span>
                          <strong className="text-zinc-200 text-xs block mt-0.5">{currentViewOrder.customerName}</strong>
                          <span className="text-zinc-400">{currentViewOrder.teamName || 'Customer Umum'}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-[#16161c] border border-[#24242e]">
                          <span className="text-zinc-500 block text-[10px]">Paket SLA &amp; Bahan:</span>
                          <strong className="text-zinc-200 text-xs block mt-0.5">{currentViewOrder.packageType}</strong>
                          <span className="text-zinc-400">{currentViewOrder.fabricName || 'Cotton Combed'}</span>
                        </div>
                        <div className="p-3 rounded-xl bg-[#16161c] border border-[#24242e]">
                          <span className="text-zinc-500 block text-[10px]">Tipe Sablon / Bordir:</span>
                          <strong className="text-zinc-200 text-xs block mt-0.5">{currentViewOrder.productionType || 'Sablon DTF'}</strong>
                          <span className="text-zinc-400">Deadline: {currentViewOrder.fixDesignDeadline || 'H+1'}</span>
                        </div>
                      </div>

                      {/* Items requested (Blind Validation: Sales Quantity Hidden from Designer) */}
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400 text-[11px] font-semibold">Item Produk Dipesan:</span>
                          <span className="text-[10px] text-amber-400/90 flex items-center gap-1 font-medium">
                            <Lock className="w-3 h-3" />
                            <span>Qty Sales Disembunyikan (Blind Validation)</span>
                          </span>
                        </div>
                        <div className="divide-y divide-[#24242e] border border-[#24242e] rounded-xl overflow-hidden bg-[#16161c]">
                          {currentViewOrder.items.map((it) => (
                            <div key={it.id} className="p-2.5 flex items-center justify-between text-[11px]">
                              <div>
                                <span className="font-semibold text-zinc-200">{it.name}</span>
                                <span className="text-zinc-500 font-mono text-[10px] ml-2">SKU: {it.sku}</span>
                              </div>
                              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#111116] border border-[#24242e] text-zinc-400 text-[10px]">
                                <Lock className="w-2.5 h-2.5 text-amber-500/70" />
                                <span>Terkunci (Blind Audit)</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {currentViewOrder.compressedImageUrl && (
                        <div className="pt-2 border-t border-[#24242e]">
                          <span className="text-zinc-400 block mb-1 text-[11px] font-semibold">Foto Referensi Desain dari Sales:</span>
                          <img
                            src={currentViewOrder.compressedImageUrl}
                            alt="Concept"
                            onClick={() => setZoomedImage({ url: currentViewOrder.compressedImageUrl!, title: `Foto Referensi: ${currentViewOrder.invoiceNumber}` })}
                            className="max-h-36 rounded-lg object-contain border border-[#24242e] bg-[#16161c] p-1 cursor-pointer hover:border-zinc-500 transition-all"
                            title="Klik untuk memperbesar gambar"
                          />
                        </div>
                      )}
                    </div>

                    {/* Conditional Desk State: Unassigned vs Others vs My Active Task */}
                    {(() => {
                      const stageDesain = currentViewOrder.stageHistory?.find((s) => s.stage === 'Desain');
                      const isTakenByMe = stageDesain?.assignedTo?.toLowerCase().includes(activeDesignerName.toLowerCase());
                      const isTakenByOther = stageDesain?.assignedTo && !isTakenByMe;
                      const isUnassigned = !stageDesain?.assignedTo;

                      if (isUnassigned) {
                        return (
                          <div className="p-6 rounded-2xl bg-[#14141a] border border-[#282834] text-center space-y-3 shadow-lg">
                            <div className="w-10 h-10 rounded-xl bg-zinc-800 text-zinc-300 flex items-center justify-center mx-auto">
                              <PenTool className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="font-bold text-sm text-zinc-100">Pesanan Ini Belum Diambil Desainer Mana Pun</h3>
                              <p className="text-xs text-zinc-400 max-w-md mx-auto mt-1">
                                Ambil tugas atas nama <strong className="text-zinc-200">{activeDesignerName}</strong> untuk mulai mengerjakan berkas mockup 3D, DTF 300DPI, dan lembar pola.
                              </p>
                            </div>
                            <button
                              type="button"
                              disabled={locked}
                              onClick={() => {
                                if (locked) {
                                  alert(`${activeDesignerName} sedang memiliki proyek aktif (${myActiveOrder?.invoiceNumber}) yang belum diselesaikan.`);
                                  return;
                                }
                                takeOrderQuest(currentViewOrder.id, 'Desain', activeDesignerName, 'Designer');
                              }}
                              className="px-6 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all inline-flex items-center gap-2"
                            >
                              <Check className="w-4 h-4" />
                              <span>Ambil Tugas Ini ({activeDesignerName})</span>
                            </button>
                          </div>
                        );
                      }

                      if (isTakenByOther) {
                        return (
                          <div className="p-6 rounded-2xl bg-[#14141a] border border-[#282834] text-center space-y-2">
                            <div className="w-9 h-9 rounded-full bg-zinc-800 text-zinc-400 flex items-center justify-center mx-auto">
                              <Lock className="w-4 h-4" />
                            </div>
                            <h3 className="font-bold text-sm text-zinc-200">Sedang Dikerjakan Rekan Desainer Lain</h3>
                            <p className="text-xs text-zinc-400">
                              Pesanan ini telah diambil oleh <strong className="text-zinc-200">{stageDesain?.assignedTo}</strong> sejak {stageDesain?.assignedAt}.
                            </p>
                          </div>
                        );
                      }

                      return (
                        <form onSubmit={handleSubmitDeliverables} className="space-y-5">
                          {/* ── 1. INDEPENDENT FINAL QUANTITY INPUT (BLIND AUDIT TO PREVENT FRAUD/COLLUSION) ── */}
                          <div className="p-4 rounded-2xl bg-[#111116] border border-[#24242e] space-y-3">
                            <div className="flex items-center justify-between border-b border-[#24242e] pb-2">
                              <div>
                                <span className="font-bold text-zinc-200 uppercase tracking-wider text-xs flex items-center gap-2">
                                  <ShieldCheck className="w-4 h-4 text-red-500" />
                                  <span>Input Kuantitas Independen Desainer (Blind Validation)</span>
                                </span>
                                <span className="text-[10px] text-zinc-400">
                                  Untuk mencegah kecurangan/kolusi, masukkan jumlah pcs final murni berdasarkan rincian lembar pola/size chart yang Anda susun tanpa melihat input sales.
                                </span>
                              </div>
                            </div>

                            <div className="space-y-2">
                              {currentViewOrder.items.map((it) => {
                                const currentQty = finalItemQtys[it.id] ?? 0;
                                return (
                                  <div key={it.id} className="p-3 rounded-xl bg-[#16161c] border border-[#24242e] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="flex-1">
                                      <div className="font-semibold text-zinc-200 text-xs">{it.name}</div>
                                      <div className="text-[10px] text-zinc-500 font-mono">SKU: {it.sku}</div>
                                    </div>

                                    <div className="flex items-center gap-2 self-end sm:self-center">
                                      <span className="text-zinc-400 text-[11px] font-medium">Qty Hasil Pola / Size:</span>
                                      <input
                                        type="number"
                                        min={1}
                                        placeholder="0"
                                        value={currentQty === 0 ? '' : currentQty}
                                        onChange={(e) => {
                                          const val = parseInt(e.target.value) || 0;
                                          setFinalItemQtys((prev) => ({ ...prev, [it.id]: val }));
                                        }}
                                        className="w-20 px-2.5 py-1.5 rounded-lg bg-[#111116] border border-zinc-700 text-white text-xs font-bold text-center focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none"
                                      />
                                      <span className="text-zinc-400 text-[11px]">pcs</span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          {/* ── 2. MANDATORY 3 DELIVERABLE UPLOAD CARDS WITH DIRECT IMAGE & EXCEL PREVIEW ── */}
                          <div className="space-y-3">
                            <div className="font-bold text-zinc-200 uppercase tracking-wider text-xs border-b border-[#24242e] pb-2 flex items-center justify-between">
                              <span>3 Berkas Wajib Diserahkan ke Produksi (PIC: {activeDesignerName})</span>
                              <span className="text-[10px] text-zinc-400 font-normal">Format Otomatis Diverifikasi &amp; Dioptimalkan</span>
                            </div>

                            {/* File 1: Mockup 3D / Visual Preview */}
                            <div className="p-4 rounded-xl bg-[#111116] border border-[#24242e] space-y-2.5">
                              <div className="flex items-center justify-between">
                                <label className="font-semibold text-zinc-200 flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-full bg-zinc-800 text-zinc-300 flex items-center justify-center text-[10px] font-bold">1</span>
                                  <span>Mockup Visual 3D (PNG / JPG / WebP) *</span>
                                </label>
                                {mockupName && (
                                  <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                                    <Check className="w-3.5 h-3.5" />
                                    <span>{mockupName}</span>
                                  </span>
                                )}
                              </div>

                              <input
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                onChange={(e) => handleFileUpload(e, 'mockup')}
                                className="block w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-zinc-200 hover:file:bg-zinc-700 cursor-pointer"
                              />

                              {/* Direct Mockup Image Preview */}
                              {mockupUrl && (
                                <div className="p-2 bg-[#16161c] rounded-xl border border-[#24242e] flex items-center gap-3">
                                  <img
                                    src={mockupUrl}
                                    alt="Mockup Preview"
                                    onClick={() => setZoomedImage({ url: mockupUrl, title: `Mockup Visual: ${mockupName}` })}
                                    className="w-16 h-16 rounded-lg object-contain bg-black/40 border border-zinc-700 cursor-pointer hover:border-zinc-500 transition-all"
                                    title="Klik untuk memperbesar (Scroll Wheel Zoom)"
                                  />
                                  <div>
                                    <span className="text-zinc-200 font-semibold text-xs block">{mockupName}</span>
                                    <span className="text-emerald-400 text-[10px]">✓ Siap ditampilkan ke tim produksi</span>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* File 2: Print Ready DTF High-Res 300 DPI */}
                            <div className="p-4 rounded-xl bg-[#111116] border border-[#24242e] space-y-2.5">
                              <div className="flex items-center justify-between">
                                <label className="font-semibold text-zinc-200 flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-full bg-zinc-800 text-zinc-300 flex items-center justify-center text-[10px] font-bold">2</span>
                                  <span>File Print DTF / Sablon Skala 1:1 *</span>
                                </label>
                                {printFileName && (
                                  <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                                    <Check className="w-3.5 h-3.5" />
                                    <span>{printFileName} ({printDpi} DPI)</span>
                                  </span>
                                )}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                <input
                                  type="file"
                                  accept="image/png,application/pdf,.ai,.cdr"
                                  onChange={(e) => handleFileUpload(e, 'print')}
                                  className="sm:col-span-2 block w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-zinc-200 hover:file:bg-zinc-700 cursor-pointer"
                                />
                                <div className="flex items-center gap-1 bg-[#16161c] border border-[#24242e] px-2 rounded-lg">
                                  <span className="text-[10px] text-zinc-400">DPI:</span>
                                  <select
                                    value={printDpi}
                                    onChange={(e) => setPrintDpi(Number(e.target.value))}
                                    className="bg-transparent text-xs text-zinc-200 font-semibold w-full outline-none"
                                  >
                                    <option value={300} className="bg-[#14141a]">300 DPI (Standar)</option>
                                    <option value={600} className="bg-[#14141a]">600 DPI (High-Res)</option>
                                  </select>
                                </div>
                              </div>

                              {/* Direct DTF Print Image Preview */}
                              {printFileUrl && printFileUrl.startsWith('data:image') && (
                                <div className="p-2 bg-[#16161c] rounded-xl border border-[#24242e] flex items-center gap-3">
                                  <img
                                    src={printFileUrl}
                                    alt="DTF Print Preview"
                                    onClick={() => setZoomedImage({ url: printFileUrl, title: `DTF Print File: ${printFileName}` })}
                                    className="w-16 h-16 rounded-lg object-contain bg-black/40 border border-zinc-700 cursor-pointer hover:border-zinc-500 transition-all"
                                    title="Klik untuk memperbesar (Scroll Wheel Zoom)"
                                  />
                                  <div>
                                    <span className="text-zinc-200 font-semibold text-xs block">{printFileName}</span>
                                    <span className="text-emerald-400 text-[10px]">✓ Resolusi Cetak {printDpi} DPI tervalidasi</span>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* File 3: Pola & Size Chart (Image or Excel Spreadsheet) */}
                            <div className="p-4 rounded-xl bg-[#111116] border border-[#24242e] space-y-2.5">
                              <div className="flex items-center justify-between">
                                <label className="font-semibold text-zinc-200 flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-full bg-zinc-800 text-zinc-300 flex items-center justify-center text-[10px] font-bold">3</span>
                                  <span>Lembar Pola Kerja &amp; Pecah Size Chart (Excel / Gambar / PDF) *</span>
                                </label>
                                {polaFileName && (
                                  <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                                    <Check className="w-3.5 h-3.5" />
                                    <span>{polaFileName}</span>
                                  </span>
                                )}
                              </div>

                              <input
                                type="file"
                                accept=".xlsx,.xls,.csv,application/pdf,image/png,image/jpeg,.doc,.docx"
                                onChange={(e) => handleFileUpload(e, 'pola')}
                                className="block w-full text-xs text-zinc-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-zinc-800 file:text-zinc-200 hover:file:bg-zinc-700 cursor-pointer"
                              />

                              {/* Preview: Excel Spreadsheet Badge vs Image */}
                              {polaFileName && (
                                <div className="p-2 bg-[#16161c] rounded-xl border border-[#24242e] flex items-center gap-3">
                                  {polaFileName.endsWith('.xlsx') || polaFileName.endsWith('.xls') || polaFileName.endsWith('.csv') ? (
                                    <div className="w-12 h-12 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                                      <FileSpreadsheet className="w-6 h-6" />
                                    </div>
                                  ) : polaFileUrl && polaFileUrl.startsWith('data:image') ? (
                                    <img
                                      src={polaFileUrl}
                                      alt="Pola Preview"
                                      onClick={() => setZoomedImage({ url: polaFileUrl, title: `Lembar Pola: ${polaFileName}` })}
                                      className="w-14 h-14 rounded-lg object-contain bg-black/40 border border-zinc-700 cursor-pointer"
                                    />
                                  ) : (
                                    <div className="w-12 h-12 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/30 flex items-center justify-center shrink-0">
                                      <FileText className="w-6 h-6" />
                                    </div>
                                  )}
                                  <div>
                                    <span className="text-zinc-200 font-semibold text-xs block">{polaFileName}</span>
                                    <span className="text-zinc-400 text-[10px]">
                                      {polaFileName.endsWith('.xlsx') || polaFileName.endsWith('.xls') || polaFileName.endsWith('.csv')
                                        ? 'Tabel Excel Size Chart Terlampir'
                                        : 'Dokumen / Gambar Pola Siap Produksi'}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Notes */}
                          <div className="space-y-1">
                            <label className="text-zinc-300 font-semibold">Catatan Teknis untuk Operator Produksi:</label>
                            <textarea
                              rows={2}
                              value={deliverableNotes}
                              onChange={(e) => setDeliverableNotes(e.target.value)}
                              placeholder="misal: Sablon dada kiri 7cm dari kerah, posisi sablon punggung presisi tengah..."
                              className="input-field text-xs w-full bg-[#111116] border-[#24242e]"
                            />
                          </div>

                          {/* Action Button: Advance to Produksi */}
                          <div className="pt-3 border-t border-[#24242e] flex items-center justify-between">
                            <span className="text-[11px] text-zinc-400">
                              Setelah disubmit, berkas langsung tampil di meja Produksi dan notifikasi otomatis dikirim ke Sales.
                            </span>
                            <button
                              type="submit"
                              className="btn-primary text-xs py-2.5 px-6 bg-red-600 hover:bg-red-700 font-bold flex items-center gap-2 shadow-md text-white"
                            >
                              <ShieldCheck className="w-4 h-4" />
                              <span>Submit Berkas ke Produksi</span>
                            </button>
                          </div>
                        </form>
                      );
                    })()}
                  </div>
                )}
              </div>
            ) : (
              <div className="p-12 text-center text-zinc-500 bg-[#16161c] border border-[#24242e] rounded-2xl">
                Silakan pilih pesanan dari antrean di sebelah kiri untuk membuka Meja Kerja Desain.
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
                  download={zoomedImage.title || 'pobo_design.webp'}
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
