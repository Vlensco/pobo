'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { VendorPO, VendorPOItem } from '@/lib/poboData';
import {
  TruckIcon, FileSpreadsheet, CheckCircle2, Eye, Search, Layers,
  Plus, Trash2, ShoppingCart, Tag, Clock, Calendar, Check, X,
  Printer, DollarSign, Package, AlertCircle, Sparkles, ChevronRight,
  User, Phone, MapPin, Building2, SlidersHorizontal, ArrowUpDown
} from 'lucide-react';

export default function VendorPosPage() {
  const { vendorPos, fabrics, products, createVendorPO, updateVendorPOStatus, deleteVendorPO } = useData();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedPo, setSelectedPo] = useState<VendorPO | null>(null);
  const [isPrintPreview, setIsPrintPreview] = useState(false);

  // ── New PO Builder Form State ──────────────────────────────────────────────
  const [vendorName, setVendorName] = useState('');
  const [vendorPhone, setVendorPhone] = useState('');
  const [vendorAddress, setVendorAddress] = useState('');
  const [poType, setPoType] = useState<VendorPO['poType']>('Material & Kain');
  const [dueDate, setDueDate] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<VendorPO['paymentStatus']>('DP');
  const [poNotes, setPoNotes] = useState('');
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [applyPpn, setApplyPpn] = useState<boolean>(false);

  // Line items for current PO being built
  const [poItems, setPoItems] = useState<VendorPOItem[]>([]);

  // Master Data Pickers State
  const [selectedSourceType, setSelectedSourceType] = useState<'fabric' | 'product' | 'custom'>('fabric');
  const [selectedFabricId, setSelectedFabricId] = useState<string>('');
  const [fabricQty, setFabricQty] = useState<number>(10);
  const [fabricUnit, setFabricUnit] = useState<string>('Kg');
  const [fabricCost, setFabricCost] = useState<number>(90000);
  const [fabricNotes, setFabricNotes] = useState<string>('');

  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [productQty, setProductQty] = useState<number>(50);
  const [productCost, setProductCost] = useState<number>(45000);
  const [productNotes, setProductNotes] = useState<string>('');

  const [customItemName, setCustomItemName] = useState<string>('');
  const [customCategory, setCustomCategory] = useState<string>('Aksesoris & Chemical');
  const [customUnit, setCustomUnit] = useState<string>('Pack');
  const [customQty, setCustomQty] = useState<number>(1);
  const [customCost, setCustomCost] = useState<number>(150000);
  const [customNotes, setCustomNotes] = useState<string>('');

  // ── Master Pick Handlers ───────────────────────────────────────────────────
  const handleSelectFabricChange = (fabId: string) => {
    setSelectedFabricId(fabId);
    const fab = fabrics.find((f) => f.id === fabId);
    if (fab) {
      setFabricCost(fab.defaultCostPerKg || 90000);
      setFabricNotes(`Warna: ${fab.availableColors?.[0] || 'Hitam'}`);
    }
  };

  const handleSelectProductChange = (prodId: string) => {
    setSelectedProductId(prodId);
    const prod = products.find((p) => p.id === prodId);
    if (prod) {
      setProductCost(prod.costPrice || Math.round(prod.price * 0.6));
    }
  };

  // Add Fabric Line
  const handleAddFabricItem = () => {
    const fab = fabrics.find((f) => f.id === selectedFabricId) || fabrics[0];
    if (!fab) return;

    const newItem: VendorPOItem = {
      id: `vpoi-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      itemType: 'fabric',
      sourceRefId: fab.id,
      itemName: fab.name,
      skuOrCode: fab.code || `FAB-${fab.name.substring(0, 8).toUpperCase().replace(/\s+/g, '-')}`,
      category: 'Kain / Bahan Baku',
      unit: fabricUnit,
      qty: Math.max(1, Number(fabricQty) || 1),
      unitCost: Math.max(0, Number(fabricCost) || 0),
      subtotal: (Math.max(1, Number(fabricQty) || 1)) * (Math.max(0, Number(fabricCost) || 0)),
      notes: fabricNotes || (fab.defaultGsm ? `GSM ${fab.defaultGsm}` : 'Bahan Kain Baku'),
    };

    setPoItems((prev) => [...prev, newItem]);
    setFabricQty(10);
    setFabricNotes('');
  };

  // Add Product Line
  const handleAddProductItem = () => {
    const prod = products.find((p) => p.id === selectedProductId) || products[0];
    if (!prod) return;

    const newItem: VendorPOItem = {
      id: `vpoi-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      itemType: 'product',
      sourceRefId: prod.id,
      itemName: prod.name,
      skuOrCode: prod.sku || 'PROD-SKU',
      category: prod.category || 'Apparel Blank',
      unit: 'Pcs',
      qty: Math.max(1, Number(productQty) || 1),
      unitCost: Math.max(0, Number(productCost) || 0),
      subtotal: (Math.max(1, Number(productQty) || 1)) * (Math.max(0, Number(productCost) || 0)),
      notes: productNotes || 'Polos siap cetak',
    };

    setPoItems((prev) => [...prev, newItem]);
    setProductQty(50);
    setProductNotes('');
  };

  // Add Custom Item Line
  const handleAddCustomItem = () => {
    if (!customItemName.trim()) {
      alert('Mohon masukkan nama item barang/material.');
      return;
    }

    const newItem: VendorPOItem = {
      id: `vpoi-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      itemType: 'custom',
      itemName: customItemName.trim(),
      skuOrCode: `ITEM-CUST-${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
      category: customCategory,
      unit: customUnit,
      qty: Math.max(1, Number(customQty) || 1),
      unitCost: Math.max(0, Number(customCost) || 0),
      subtotal: (Math.max(1, Number(customQty) || 1)) * (Math.max(0, Number(customCost) || 0)),
      notes: customNotes || '',
    };

    setPoItems((prev) => [...prev, newItem]);
    setCustomItemName('');
    setCustomQty(1);
    setCustomNotes('');
  };

  const handleRemoveItem = (itemId: string) => {
    setPoItems((prev) => prev.filter((it) => it.id !== itemId));
  };

  const handleUpdateItemQty = (itemId: string, qty: number) => {
    setPoItems((prev) =>
      prev.map((it) => {
        if (it.id === itemId) {
          const q = Math.max(1, qty);
          return { ...it, qty: q, subtotal: q * it.unitCost };
        }
        return it;
      })
    );
  };

  const handleUpdateItemCost = (itemId: string, cost: number) => {
    setPoItems((prev) =>
      prev.map((it) => {
        if (it.id === itemId) {
          const c = Math.max(0, cost);
          return { ...it, unitCost: c, subtotal: it.qty * c };
        }
        return it;
      })
    );
  };

  // Financial Calculations
  const rawSubtotal = poItems.reduce((sum, it) => sum + it.subtotal, 0);
  const taxAmount = applyPpn ? Math.round((rawSubtotal - discountAmount) * 0.11) : 0;
  const grandTotalCost = Math.max(0, rawSubtotal - discountAmount + taxAmount);
  const totalItemCount = poItems.reduce((sum, it) => sum + it.qty, 0);

  // Submit & Save PO
  const handleSavePO = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vendorName.trim()) {
      alert('Mohon masukkan nama supplier / vendor tujuan.');
      return;
    }
    if (poItems.length === 0) {
      alert('Mohon tambahkan minimal 1 item kain, produk, atau material ke dalam Purchase Order.');
      return;
    }

    createVendorPO({
      vendorName: vendorName.trim(),
      vendorPhone: vendorPhone.trim(),
      vendorAddress: vendorAddress.trim(),
      poType,
      poDate: new Date().toLocaleDateString('id-ID'),
      dueDate: dueDate || undefined,
      items: poItems,
      totalItems: totalItemCount,
      totalCost: grandTotalCost,
      discount: discountAmount,
      tax: taxAmount,
      paymentStatus: paymentStatus || 'DP',
      status: 'Dipesan',
      notes: poNotes || 'Pengadaan material & suplai workshop garment.',
      createdBy: 'Purchasing Team',
    });

    // Reset Form
    setVendorName('');
    setVendorPhone('');
    setVendorAddress('');
    setPoItems([]);
    setDiscountAmount(0);
    setApplyPpn(false);
    setPoNotes('');
    setIsCreateModalOpen(false);
  };

  // Filtered PO list
  const filteredPos = vendorPos.filter((v) => {
    const matchesSearch =
      v.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (v.notes && v.notes.toLowerCase().includes(searchTerm.toLowerCase())) ||
      v.items.some((it) => it.itemName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'All' || v.status === statusFilter;
    const matchesType = typeFilter === 'All' || v.poType === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  // Aggregate Stats
  const totalSpend = vendorPos.reduce((s, p) => s + (p.totalCost || 0), 0);
  const pendingOrders = vendorPos.filter((p) => p.status === 'Dipesan' || p.status === 'Draft').length;
  const completedOrders = vendorPos.filter((p) => p.status === 'Selesai').length;

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Title Header & Quick Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#24242e] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2.5">
              <TruckIcon className="w-5 h-5 text-emerald-400" />
              <span>Pengadaan Barang &amp; Purchase Order (PO) Material</span>
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Buat dan kelola PO bahan baku kain, apparel polos, aksesoris, &amp; chemical workshop dengan tarik data langsung dari Master Data.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (fabrics.length > 0 && !selectedFabricId) setSelectedFabricId(fabrics[0].id);
              if (products.length > 0 && !selectedProductId) setSelectedProductId(products[0].id);
              setIsCreateModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-950/40 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Purchase Order Baru</span>
          </button>
        </div>

        {/* ── 4 STAT CARDS ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="p-4 rounded-2xl bg-[#16161c] border border-[#24242e] space-y-1 shadow-md">
            <span className="text-[11px] text-zinc-400 font-semibold block">Total PO Diterbitkan</span>
            <div className="text-xl font-extrabold text-white font-mono">{vendorPos.length} PO</div>
            <span className="text-[10px] text-zinc-500">Seluruh riwayat procurement</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#16161c] border border-[#24242e] space-y-1 shadow-md">
            <span className="text-[11px] text-zinc-400 font-semibold block">Total Biaya Pengadaan</span>
            <div className="text-xl font-extrabold text-emerald-400 font-mono">
              Rp {totalSpend.toLocaleString('id-ID')}
            </div>
            <span className="text-[10px] text-zinc-500">Akumulasi modal belanja</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#16161c] border border-[#24242e] space-y-1 shadow-md">
            <span className="text-[11px] text-amber-400 font-semibold block">PO Menunggu Pengiriman</span>
            <div className="text-xl font-extrabold text-amber-300 font-mono">{pendingOrders} PO</div>
            <span className="text-[10px] text-zinc-500">Status dipesan ke supplier</span>
          </div>

          <div className="p-4 rounded-2xl bg-[#16161c] border border-[#24242e] space-y-1 shadow-md">
            <span className="text-[11px] text-emerald-400 font-semibold block">PO Selesai Diterima</span>
            <div className="text-xl font-extrabold text-emerald-300 font-mono">{completedOrders} PO</div>
            <span className="text-[10px] text-zinc-500">Material masuk ke gudang</span>
          </div>
        </div>

        {/* ── SEARCH & FILTERS BAR ── */}
        <div className="bg-[#16161c] border border-[#24242e] p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-3 shadow-lg">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Cari no PO, vendor, atau nama material..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#101014] border border-[#24242e] text-xs text-white placeholder-zinc-500 focus:border-emerald-500 outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Type Filter */}
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <span>Tipe:</span>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-[#101014] border border-[#24242e] text-zinc-200 text-xs focus:border-emerald-500 outline-none"
              >
                <option value="All">Semua Tipe</option>
                <option value="Material & Kain">Material &amp; Kain</option>
                <option value="Produk Blank">Produk Blank</option>
                <option value="Aksesoris & Chemical">Aksesoris &amp; Chemical</option>
                <option value="Umum / Campuran">Umum / Campuran</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <span>Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-[#101014] border border-[#24242e] text-zinc-200 text-xs focus:border-emerald-500 outline-none"
              >
                <option value="All">Semua Status</option>
                <option value="Draft">Draft</option>
                <option value="Dipesan">Dipesan</option>
                <option value="Diterima Sebagian">Diterima Sebagian</option>
                <option value="Selesai">Selesai</option>
                <option value="Dibatalkan">Dibatalkan</option>
              </select>
            </div>
          </div>
        </div>

        {/* ── PURCHASE ORDER TABLE ── */}
        <div className="bg-[#16161c] border border-[#24242e] p-5 rounded-2xl space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-[#24242e] pb-3">
            <span className="text-xs font-bold text-zinc-200 uppercase tracking-wider">
              Daftar Purchase Order Vendor ({filteredPos.length})
            </span>
            <span className="text-[10px] text-zinc-400">Klik baris atau tombol detail untuk faktur PO</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#24242e] text-zinc-400 text-[11px] uppercase">
                  <th className="py-2.5 px-3">No PO &amp; Tgl</th>
                  <th className="py-2.5 px-3">Supplier / Vendor</th>
                  <th className="py-2.5 px-3">Tipe Pengadaan</th>
                  <th className="py-2.5 px-3">Rincian Item</th>
                  <th className="py-2.5 px-3 text-right">Total Biaya (IDR)</th>
                  <th className="py-2.5 px-3 text-center">Status PO</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#24242e]">
                {filteredPos.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-zinc-500">
                      Tidak ada Purchase Order yang sesuai dengan pencarian / filter.
                    </td>
                  </tr>
                ) : (
                  filteredPos.map((po) => (
                    <tr key={po.id} className="hover:bg-[#121217] transition-colors">
                      <td className="py-3 px-3">
                        <span className="font-bold text-emerald-400 font-mono block text-xs">{po.poNumber}</span>
                        <span className="text-[10px] text-zinc-400">{po.poDate}</span>
                      </td>

                      <td className="py-3 px-3">
                        <span className="font-semibold text-zinc-100 block">{po.vendorName}</span>
                        {po.vendorPhone && (
                          <span className="text-[10px] text-zinc-400 font-mono">{po.vendorPhone}</span>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#111116] border border-[#24242e] text-zinc-300">
                          {po.poType}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <div className="font-semibold text-zinc-200">
                          {po.items.length} Item ({po.totalItems} unit)
                        </div>
                        <div className="text-[10px] text-zinc-400 line-clamp-1 max-w-xs">
                          {po.items.map((i) => `${i.itemName} (${i.qty} ${i.unit})`).join(', ')}
                        </div>
                      </td>

                      <td className="py-3 px-3 text-right">
                        <span className="font-extrabold text-emerald-400 text-xs block font-mono">
                          Rp {po.totalCost.toLocaleString('id-ID')}
                        </span>
                        {po.paymentStatus && (
                          <span className={`text-[10px] font-semibold ${
                            po.paymentStatus === 'Lunas' ? 'text-emerald-400' : 'text-amber-400'
                          }`}>
                            {po.paymentStatus}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3 text-center">
                        <select
                          value={po.status}
                          onChange={(e) => updateVendorPOStatus(po.id, e.target.value as VendorPO['status'])}
                          className={`text-[10px] font-bold px-2 py-1 rounded-lg border outline-none cursor-pointer ${
                            po.status === 'Selesai'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : po.status === 'Dipesan'
                              ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                              : po.status === 'Diterima Sebagian'
                              ? 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                              : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                          }`}
                        >
                          <option value="Draft">Draft</option>
                          <option value="Dipesan">Dipesan</option>
                          <option value="Diterima Sebagian">Diterima Sebagian</option>
                          <option value="Selesai">Selesai</option>
                          <option value="Dibatalkan">Dibatalkan</option>
                        </select>
                      </td>

                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPo(po);
                              setIsPrintPreview(false);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#22222c] hover:bg-zinc-700 text-zinc-300 hover:text-white text-[11px] font-semibold transition-all flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Detail</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Hapus Purchase Order ${po.poNumber}?`)) {
                                deleteVendorPO(po.id);
                              }
                            }}
                            className="p-1 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-950/30 transition-all"
                            title="Hapus PO"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── MODAL: BUAT PURCHASE ORDER BARU (PULL FROM MASTER DATA) ── */}
        {isCreateModalOpen && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#14141a] border border-[#282834] w-full max-w-4xl p-6 rounded-3xl space-y-5 shadow-2xl my-8">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#24242e] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-950 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-white">Buat Purchase Order (PO) Pengadaan Baru</h3>
                    <p className="text-xs text-zinc-400">Tarik data item langsung dari Master Kain &amp; Master Catalog Produk.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-[#1e1e28] text-zinc-400 hover:text-white flex items-center justify-center transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSavePO} className="space-y-5">
                {/* 1. Supplier / Vendor Header Info */}
                <div className="p-4 rounded-2xl bg-[#101014] border border-[#24242e] space-y-3">
                  <span className="font-bold text-zinc-200 uppercase tracking-wider text-xs flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-emerald-400" />
                    <span>Informasi Supplier / Vendor</span>
                  </span>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="text-zinc-400 block mb-1 font-medium">Nama Supplier / Vendor *</label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: PT Tekstil Nusantara, CV Blank Sentosa"
                        value={vendorName}
                        onChange={(e) => setVendorName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white focus:border-emerald-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-zinc-400 block mb-1 font-medium">No. Telepon / WhatsApp Vendor</label>
                      <input
                        type="text"
                        placeholder="081234567890"
                        value={vendorPhone}
                        onChange={(e) => setVendorPhone(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white focus:border-emerald-500 outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-zinc-400 block mb-1 font-medium">Tipe Pengadaan</label>
                      <select
                        value={poType}
                        onChange={(e) => setPoType(e.target.value as VendorPO['poType'])}
                        className="w-full px-3 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white focus:border-emerald-500 outline-none"
                      >
                        <option value="Material & Kain">Material &amp; Kain</option>
                        <option value="Produk Blank">Produk Blank</option>
                        <option value="Aksesoris & Chemical">Aksesoris &amp; Chemical</option>
                        <option value="Umum / Campuran">Umum / Campuran</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                    <div>
                      <label className="text-zinc-400 block mb-1 font-medium">Alamat / Lokasi Gudang Vendor</label>
                      <input
                        type="text"
                        placeholder="Jl. Raya Garment No. 12, Surabaya"
                        value={vendorAddress}
                        onChange={(e) => setVendorAddress(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white focus:border-emerald-500 outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-zinc-400 block mb-1 font-medium">Estimasi Kedatangan (SLA)</label>
                        <input
                          type="date"
                          value={dueDate}
                          onChange={(e) => setDueDate(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white focus:border-emerald-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-zinc-400 block mb-1 font-medium">Syarat Pembayaran</label>
                        <select
                          value={paymentStatus}
                          onChange={(e) => setPaymentStatus(e.target.value as VendorPO['paymentStatus'])}
                          className="w-full px-3 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white focus:border-emerald-500 outline-none"
                        >
                          <option value="DP">Uang Muka (DP)</option>
                          <option value="Lunas">Lunas (Full Payment)</option>
                          <option value="Belum Dibayar">Tempo / Piutang</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Master Data Puller Section */}
                <div className="p-4 rounded-2xl bg-[#101014] border border-[#24242e] space-y-3">
                  <div className="flex items-center justify-between border-b border-[#24242e] pb-2">
                    <span className="font-bold text-zinc-200 uppercase tracking-wider text-xs flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-emerald-400" />
                      <span>Tarik Data Barang dari Master Data</span>
                    </span>

                    {/* Source Tabs */}
                    <div className="flex items-center gap-1 bg-[#16161c] p-1 rounded-xl border border-[#282834] text-[10px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setSelectedSourceType('fabric')}
                        className={`px-3 py-1 rounded-lg transition-all ${
                          selectedSourceType === 'fabric' ? 'bg-emerald-600 text-white font-bold' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        🧵 Master Kain ({fabrics.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedSourceType('product')}
                        className={`px-3 py-1 rounded-lg transition-all ${
                          selectedSourceType === 'product' ? 'bg-emerald-600 text-white font-bold' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        👕 Master Produk ({products.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedSourceType('custom')}
                        className={`px-3 py-1 rounded-lg transition-all ${
                          selectedSourceType === 'custom' ? 'bg-emerald-600 text-white font-bold' : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        📦 Item Custom / Lainnya
                      </button>
                    </div>
                  </div>

                  {/* FORM TAB 1: MASTER FABRIC */}
                  {selectedSourceType === 'fabric' && (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end text-xs pt-1">
                      <div className="sm:col-span-4">
                        <label className="text-zinc-400 block mb-1">Pilih Jenis Kain (Master)</label>
                        <select
                          value={selectedFabricId}
                          onChange={(e) => handleSelectFabricChange(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white outline-none focus:border-emerald-500 font-medium"
                        >
                          {fabrics.map((f) => (
                            <option key={f.id} value={f.id}>
                              {f.name} ({f.code}) • Rp {(f.defaultCostPerKg || 90000).toLocaleString('id-ID')}/Kg
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-zinc-400 block mb-1">Kuantitas &amp; Satuan</label>
                        <div className="flex gap-1">
                          <input
                            type="number"
                            min={1}
                            value={fabricQty}
                            onChange={(e) => setFabricQty(Math.max(1, parseInt(e.target.value) || 1))}
                            className="w-full px-2 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white text-center font-bold"
                          />
                          <select
                            value={fabricUnit}
                            onChange={(e) => setFabricUnit(e.target.value)}
                            className="px-2 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white text-[11px]"
                          >
                            <option value="Kg">Kg</option>
                            <option value="Roll">Roll</option>
                            <option value="Meter">Meter</option>
                            <option value="Yard">Yard</option>
                          </select>
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-zinc-400 block mb-1">Harga Satuan (IDR)</label>
                        <input
                          type="number"
                          value={fabricCost}
                          onChange={(e) => setFabricCost(parseInt(e.target.value) || 0)}
                          className="w-full px-2.5 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-emerald-400 font-mono font-bold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-zinc-400 block mb-1">Catatan Warna/Pola</label>
                        <input
                          type="text"
                          placeholder="Warna Hitam / Navy"
                          value={fabricNotes}
                          onChange={(e) => setFabricNotes(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-zinc-200"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          onClick={handleAddFabricItem}
                          className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1 transition-all"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Tambah Kain</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* FORM TAB 2: MASTER PRODUCT */}
                  {selectedSourceType === 'product' && (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end text-xs pt-1">
                      <div className="sm:col-span-4">
                        <label className="text-zinc-400 block mb-1">Pilih Produk Catalog (Master)</label>
                        <select
                          value={selectedProductId}
                          onChange={(e) => handleSelectProductChange(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white outline-none focus:border-emerald-500 font-medium"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.sku}) • Modal: Rp {(p.costPrice || 0).toLocaleString('id-ID')}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-zinc-400 block mb-1">Jumlah (Pcs)</label>
                        <input
                          type="number"
                          min={1}
                          value={productQty}
                          onChange={(e) => setProductQty(Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-full px-2 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white text-center font-bold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-zinc-400 block mb-1">Harga Beli Satuan (IDR)</label>
                        <input
                          type="number"
                          value={productCost}
                          onChange={(e) => setProductCost(parseInt(e.target.value) || 0)}
                          className="w-full px-2.5 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-emerald-400 font-mono font-bold"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-zinc-400 block mb-1">Rincian / Size</label>
                        <input
                          type="text"
                          placeholder="Size L (25), XL (25)"
                          value={productNotes}
                          onChange={(e) => setProductNotes(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-zinc-200"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          onClick={handleAddProductItem}
                          className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1 transition-all"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Tambah Produk</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* FORM TAB 3: CUSTOM ITEM */}
                  {selectedSourceType === 'custom' && (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end text-xs pt-1">
                      <div className="sm:col-span-3">
                        <label className="text-zinc-400 block mb-1">Nama Material / Item</label>
                        <input
                          type="text"
                          placeholder="Tinta DTF CMYK / Pet Film A3"
                          value={customItemName}
                          onChange={(e) => setCustomItemName(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-zinc-400 block mb-1">Kategori</label>
                        <select
                          value={customCategory}
                          onChange={(e) => setCustomCategory(e.target.value)}
                          className="w-full px-2 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white text-[11px]"
                        >
                          <option value="Aksesoris & Chemical">Aksesoris &amp; Chemical</option>
                          <option value="Packaging & Label">Packaging &amp; Label</option>
                          <option value="Sparepart Mesin">Sparepart Mesin</option>
                          <option value="Lainnya">Lainnya</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-zinc-400 block mb-1">Qty &amp; Satuan</label>
                        <div className="flex gap-1">
                          <input
                            type="number"
                            min={1}
                            value={customQty}
                            onChange={(e) => setCustomQty(Math.max(1, parseInt(e.target.value) || 1))}
                            className="w-full px-2 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white text-center font-bold"
                          />
                          <input
                            type="text"
                            placeholder="Pack"
                            value={customUnit}
                            onChange={(e) => setCustomUnit(e.target.value)}
                            className="w-16 px-1.5 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-white text-[11px] text-center"
                          />
                        </div>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-zinc-400 block mb-1">Harga Satuan (IDR)</label>
                        <input
                          type="number"
                          value={customCost}
                          onChange={(e) => setCustomCost(parseInt(e.target.value) || 0)}
                          className="w-full px-2.5 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-emerald-400 font-mono font-bold"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <button
                          type="button"
                          onClick={handleAddCustomItem}
                          className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1 transition-all"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Tambah Custom Item</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Line Items Table */}
                <div className="p-4 rounded-2xl bg-[#101014] border border-[#24242e] space-y-3">
                  <div className="flex items-center justify-between border-b border-[#24242e] pb-2">
                    <span className="font-bold text-zinc-200 uppercase tracking-wider text-xs">
                      Daftar Item dalam Purchase Order ({poItems.length} Baris)
                    </span>
                    <span className="text-[10px] text-zinc-400">
                      Total Volume: <strong className="text-white">{totalItemCount} unit</strong>
                    </span>
                  </div>

                  {poItems.length === 0 ? (
                    <div className="py-8 text-center text-zinc-500 text-xs border border-dashed border-[#282834] rounded-xl">
                      Belum ada item ditambahkan. Pilih dari Master Kain atau Master Produk di atas.
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {poItems.map((item, idx) => (
                        <div
                          key={item.id}
                          className="p-3 rounded-xl bg-[#16161c] border border-[#24242e] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                        >
                          <div className="flex-1">
                            <div className="font-bold text-white flex items-center gap-2">
                              <span>{idx + 1}. {item.itemName}</span>
                              <span className="text-[10px] px-2 py-0.5 rounded bg-[#111116] border border-zinc-700 text-zinc-400 font-mono">
                                {item.skuOrCode}
                              </span>
                            </div>
                            <div className="text-[10px] text-zinc-400 mt-0.5 flex items-center gap-2">
                              <span className="text-emerald-400 font-medium">{item.category}</span>
                              {item.notes && <span>• {item.notes}</span>}
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5">
                              <span className="text-zinc-400 text-[10px]">Qty:</span>
                              <input
                                type="number"
                                min={1}
                                value={item.qty}
                                onChange={(e) => handleUpdateItemQty(item.id, parseInt(e.target.value) || 1)}
                                className="w-16 px-2 py-1 rounded-lg bg-[#111116] border border-zinc-700 text-white text-xs font-bold text-center"
                              />
                              <span className="text-zinc-400 text-[10px]">{item.unit}</span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className="text-zinc-400 text-[10px]">@Rp:</span>
                              <input
                                type="number"
                                min={0}
                                value={item.unitCost}
                                onChange={(e) => handleUpdateItemCost(item.id, parseInt(e.target.value) || 0)}
                                className="w-24 px-2 py-1 rounded-lg bg-[#111116] border border-zinc-700 text-emerald-400 text-xs font-bold text-right font-mono"
                              />
                            </div>

                            <div className="w-28 text-right font-bold text-white font-mono text-xs">
                              Rp {item.subtotal.toLocaleString('id-ID')}
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveItem(item.id)}
                              className="p-1 rounded-lg text-zinc-500 hover:text-red-400 hover:bg-red-950/30 transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 4. Financial Calculation Summary & Notes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-2xl bg-[#101014] border border-[#24242e] space-y-2">
                    <label className="font-bold text-zinc-200 block text-xs">Instruksi &amp; Catatan Khusus PO</label>
                    <textarea
                      rows={3}
                      placeholder="Contoh: Pengiriman langsung ke Workshop Garment POBO. Sertakan nota fisik dan surat jalan."
                      value={poNotes}
                      onChange={(e) => setPoNotes(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#16161c] border border-[#282834] text-zinc-200 placeholder-zinc-500 outline-none text-xs"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-[#101014] border border-[#24242e] space-y-2 text-xs">
                    <div className="flex justify-between text-zinc-400">
                      <span>Subtotal Item:</span>
                      <span className="font-mono">Rp {rawSubtotal.toLocaleString('id-ID')}</span>
                    </div>

                    <div className="flex justify-between items-center text-zinc-400">
                      <span>Diskon Vendor (IDR):</span>
                      <input
                        type="number"
                        min={0}
                        value={discountAmount}
                        onChange={(e) => setDiscountAmount(parseInt(e.target.value) || 0)}
                        className="w-28 px-2 py-0.5 rounded bg-[#16161c] border border-[#282834] text-white text-right font-mono"
                      />
                    </div>

                    <div className="flex justify-between items-center text-zinc-400 pt-1 border-t border-[#24242e]">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={applyPpn}
                          onChange={(e) => setApplyPpn(e.target.checked)}
                          className="rounded bg-[#16161c] border-[#282834]"
                        />
                        <span>Hitung PPN 11%</span>
                      </label>
                      <span className="font-mono">{applyPpn ? `Rp ${taxAmount.toLocaleString('id-ID')}` : 'Rp 0'}</span>
                    </div>

                    <div className="flex justify-between items-center text-sm font-extrabold text-white pt-2 border-t border-[#24242e]">
                      <span className="text-emerald-400">GRAND TOTAL PO:</span>
                      <span className="text-emerald-400 font-mono text-base">
                        Rp {grandTotalCost.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Submit & Cancel Buttons */}
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#24242e]">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs transition-all"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-lg shadow-emerald-950/40 transition-all flex items-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>Terbitkan Purchase Order</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── MODAL: DETAIL & PRINT PURCHASE ORDER ── */}
        {selectedPo && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#14141a] border border-[#282834] w-full max-w-2xl p-6 rounded-3xl space-y-5 shadow-2xl my-8">
              {/* Header Bar */}
              <div className="flex items-center justify-between border-b border-[#24242e] pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-base text-white font-mono">{selectedPo.poNumber}</h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      {selectedPo.status}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">Tgl PO: {selectedPo.poDate} • Tipe: {selectedPo.poType}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPo(null)}
                  className="w-8 h-8 rounded-full bg-[#1e1e28] text-zinc-400 hover:text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Vendor & Delivery Box */}
              <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-[#101014] border border-[#24242e] text-xs">
                <div className="space-y-1">
                  <span className="text-zinc-500 text-[10px] font-bold uppercase block">Supplier / Vendor:</span>
                  <div className="font-bold text-white text-sm">{selectedPo.vendorName}</div>
                  <div className="text-zinc-400 text-[11px]">{selectedPo.vendorPhone || 'No Phone'}</div>
                  <div className="text-zinc-400 text-[11px]">{selectedPo.vendorAddress || 'Alamat Vendor'}</div>
                </div>

                <div className="space-y-1 text-right">
                  <span className="text-zinc-500 text-[10px] font-bold uppercase block">Ketentuan &amp; SLA:</span>
                  <div className="text-zinc-300">Estimasi Datang: <strong className="text-white">{selectedPo.dueDate || 'H+3 Hari'}</strong></div>
                  <div className="text-zinc-300">Pembayaran: <strong className="text-emerald-400">{selectedPo.paymentStatus || 'DP'}</strong></div>
                  <div className="text-zinc-400 text-[10px]">Dibuat Oleh: {selectedPo.createdBy || 'Purchasing'}</div>
                </div>
              </div>

              {/* Itemized Table */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  Rincian Barang / Material ({selectedPo.items.length} Line Item):
                </div>

                <div className="divide-y divide-[#24242e] border border-[#24242e] rounded-2xl overflow-hidden bg-[#101014] text-xs">
                  {selectedPo.items.map((it, idx) => (
                    <div key={idx} className="p-3 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">{it.itemName}</div>
                        <div className="text-[10px] text-zinc-400 font-mono">
                          SKU: {it.skuOrCode} • {it.category} {it.notes ? `(${it.notes})` : ''}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-zinc-300">
                          {it.qty} {it.unit} x Rp {it.unitCost.toLocaleString('id-ID')}
                        </div>
                        <div className="font-bold text-emerald-400 font-mono">
                          Rp {it.subtotal.toLocaleString('id-ID')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Total */}
              <div className="p-4 rounded-2xl bg-[#101014] border border-[#24242e] space-y-1.5 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal:</span>
                  <span className="font-mono">Rp {(selectedPo.totalCost + (selectedPo.discount || 0) - (selectedPo.tax || 0)).toLocaleString('id-ID')}</span>
                </div>
                {selectedPo.discount ? (
                  <div className="flex justify-between text-emerald-400">
                    <span>Diskon:</span>
                    <span className="font-mono">- Rp {selectedPo.discount.toLocaleString('id-ID')}</span>
                  </div>
                ) : null}
                {selectedPo.tax ? (
                  <div className="flex justify-between text-zinc-400">
                    <span>Pajak PPN:</span>
                    <span className="font-mono">+ Rp {selectedPo.tax.toLocaleString('id-ID')}</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-sm font-extrabold text-white pt-2 border-t border-[#24242e]">
                  <span className="text-emerald-400">TOTAL BIAYA PO:</span>
                  <span className="text-emerald-400 font-mono text-base">
                    Rp {selectedPo.totalCost.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#24242e]">
                <button
                  type="button"
                  onClick={() => alert(`Faktur Purchase Order ${selectedPo.poNumber} siap dicetak atau dikirim ke vendor via WhatsApp (${selectedPo.vendorPhone || 'Supplier'}).`)}
                  className="px-4 py-2 rounded-xl bg-[#242432] hover:bg-[#2e2e40] text-zinc-200 font-bold text-xs flex items-center gap-1.5 transition-all"
                >
                  <Printer className="w-4 h-4 text-emerald-400" />
                  <span>Cetak Faktur PO</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPo(null)}
                  className="px-6 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs transition-all"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
