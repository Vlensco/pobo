'use client';

import React, { useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { Customer, Product, MasterFabric, MasterPackage, MasterProductionType, INDONESIA_PROVINCES, INDONESIA_CITIES } from '@/lib/poboData';
import { compressMultipleImages, CompressedImageResult } from '@/lib/imageCompressor';
import {
  Layers3, Tag, Clock, Plus, Search, Shirt, Users, Eye, X, CheckCircle2,
  DollarSign, Package, MapPin, Phone, Mail, AlertTriangle, FileText,
  Image as ImageIcon, Upload, Trash2, Check, Sparkles, ChevronLeft, ChevronRight, ZoomIn
} from 'lucide-react';

export default function MasterDataPage() {
  const {
    customers, fabrics, packages, productionTypes, products,
    addCustomer, addProduct, updateProduct, deleteProduct,
    addFabric, addPackage, addProductionType
  } = useData();

  const [activeTab, setActiveTab] = useState<'customers' | 'products' | 'fabrics' | 'packages' | 'production'>('customers');

  // Search Filters for Each Tab
  const [searchCust, setSearchCust] = useState('');
  const [searchProd, setSearchProd] = useState('');
  const [searchFabric, setSearchFabric] = useState('');
  const [searchPkg, setSearchPkg] = useState('');
  const [searchProdType, setSearchProdType] = useState('');

  // Selected Detail Inspection Modal States
  const [selectedCustDetail, setSelectedCustDetail] = useState<Customer | null>(null);
  const [selectedProdDetail, setSelectedProdDetail] = useState<Product | null>(null);
  const [selectedFabricDetail, setSelectedFabricDetail] = useState<MasterFabric | null>(null);
  const [selectedPkgDetail, setSelectedPkgDetail] = useState<MasterPackage | null>(null);
  const [selectedProdTypeDetail, setSelectedProdTypeDetail] = useState<MasterProductionType | null>(null);

  // Detail Modal Photo Gallery States
  const [detailActivePhotoIdx, setDetailActivePhotoIdx] = useState<number>(0);
  const [isCompressingDetailPhotos, setIsCompressingDetailPhotos] = useState<boolean>(false);
  const [isZoomedPhoto, setIsZoomedPhoto] = useState<boolean>(false);

  // Add Item Modals Visibility States
  const [showAddCustModal, setShowAddCustModal] = useState(false);
  const [showAddProdModal, setShowAddProdModal] = useState(false);
  const [showAddFabricModal, setShowAddFabricModal] = useState(false);
  const [showAddPkgModal, setShowAddPkgModal] = useState(false);
  const [showAddProdTypeModal, setShowAddProdTypeModal] = useState(false);

  // Form Fields - New Customer (Detail Lengkap)
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustTeam, setNewCustTeam] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');
  const [newCustCity, setNewCustCity] = useState('');
  const [newCustProvince, setNewCustProvince] = useState('');
  const [newCustPostal, setNewCustPostal] = useState('');
  const [newCustNotes, setNewCustNotes] = useState('');

  // Form Fields - New Product
  const [newProdSku, setNewProdSku] = useState('');
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState<number>(100000);
  const [newProdCost, setNewProdCost] = useState<number>(50000);
  const [newProdCategory, setNewProdCategory] = useState('Apparel');
  const [newProdPhotos, setNewProdPhotos] = useState<CompressedImageResult[]>([]);
  const [isCompressingProdPhotos, setIsCompressingProdPhotos] = useState(false);
  const [prodCompressProgress, setProdCompressProgress] = useState<{ current: number; total: number } | null>(null);

  // Form Fields - New Fabric
  const [newFabricName, setNewFabricName] = useState('');
  const [newFabricDesc, setNewFabricDesc] = useState('');

  // Form Fields - New Package
  const [newPkgName, setNewPkgName] = useState('');
  const [newPkgSla, setNewPkgSla] = useState<number>(7);

  // Form Fields - New Production Type
  const [newProdTypeName, setNewProdTypeName] = useState('');
  const [newProdTypeDesc, setNewProdTypeDesc] = useState('');

  // Filtered Lists
  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchCust.toLowerCase()) ||
      c.phone.includes(searchCust) ||
      c.code.toLowerCase().includes(searchCust.toLowerCase())
  );

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchProd.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchProd.toLowerCase()) ||
      p.category.toLowerCase().includes(searchProd.toLowerCase())
  );

  const filteredFabrics = fabrics.filter(
    (f) =>
      f.name.toLowerCase().includes(searchFabric.toLowerCase()) ||
      f.description.toLowerCase().includes(searchFabric.toLowerCase())
  );

  const filteredPackages = packages.filter(
    (pkg) =>
      pkg.name.toLowerCase().includes(searchPkg.toLowerCase()) ||
      pkg.durationLabel.toLowerCase().includes(searchPkg.toLowerCase())
  );

  const filteredProdTypes = productionTypes.filter(
    (pt) =>
      pt.name.toLowerCase().includes(searchProdType.toLowerCase()) ||
      pt.description.toLowerCase().includes(searchProdType.toLowerCase())
  );

  // Submit Handlers
  const handleAddCustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) return;
    try {
      addCustomer({
        name: newCustName,
        phone: newCustPhone || '081234567890',
        email: newCustEmail || 'customer@pobo.co.id',
        address: newCustAddress || 'Alamat Belum Diisi',
        teamName: newCustTeam,
        city: newCustCity,
        province: newCustProvince,
        postalCode: newCustPostal,
        notes: newCustNotes,
      });
      setShowAddCustModal(false);
      setNewCustName('');
      setNewCustPhone('');
      setNewCustEmail('');
      setNewCustTeam('');
      setNewCustAddress('');
      setNewCustCity('');
      setNewCustProvince('');
      setNewCustPostal('');
      setNewCustNotes('');
      alert('Master Pelanggan Berhasil Ditambahkan!');
    } catch (err: any) {
      alert(err.message || 'Pelanggan sudah terdaftar dalam sistem!');
    }
  };

  // Auto-compress & handle multi-photo upload for new product
  const handleNewProdPhotosUpload = async (files: FileList | File[]) => {
    if (!files || files.length === 0) return;
    setIsCompressingProdPhotos(true);
    setProdCompressProgress({ current: 0, total: files.length });
    try {
      const compressed = await compressMultipleImages(
        files,
        250,
        (completed, total) => setProdCompressProgress({ current: completed, total })
      );
      setNewProdPhotos((prev) => [...prev, ...compressed]);
    } catch (err) {
      console.error('Compression error:', err);
      alert('Gagal mengompres sebagian foto.');
    } finally {
      setIsCompressingProdPhotos(false);
      setProdCompressProgress(null);
    }
  };

  const removeNewProdPhoto = (id: string) => {
    setNewProdPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  // Add more photos to an existing product in Detail Modal
  const handleAddMorePhotosToDetail = async (files: FileList | File[]) => {
    if (!selectedProdDetail || !files || files.length === 0) return;
    setIsCompressingDetailPhotos(true);
    try {
      const compressed = await compressMultipleImages(files, 250);
      const newDataUrls = compressed.map((c) => c.dataUrl);
      const currentImages = selectedProdDetail.images || (selectedProdDetail.image ? [selectedProdDetail.image] : []);
      const updatedImages = [...currentImages, ...newDataUrls];

      updateProduct(selectedProdDetail.id, {
        images: updatedImages,
        image: updatedImages[0],
      });

      setSelectedProdDetail((prev) =>
        prev
          ? {
              ...prev,
              images: updatedImages,
              image: updatedImages[0],
            }
          : null
      );
    } catch (err) {
      console.error('Error adding more photos:', err);
      alert('Gagal mengunggah foto tambahan.');
    } finally {
      setIsCompressingDetailPhotos(false);
    }
  };

  // Remove photo from existing product in Detail Modal
  const handleDeletePhotoFromDetail = (indexToDelete: number) => {
    if (!selectedProdDetail) return;
    const currentImages = selectedProdDetail.images || (selectedProdDetail.image ? [selectedProdDetail.image] : []);
    const updatedImages = currentImages.filter((_, idx) => idx !== indexToDelete);

    updateProduct(selectedProdDetail.id, {
      images: updatedImages,
      image: updatedImages[0] || undefined,
    });

    setSelectedProdDetail((prev) =>
      prev
        ? {
            ...prev,
            images: updatedImages,
            image: updatedImages[0] || undefined,
          }
        : null
    );

    if (detailActivePhotoIdx >= updatedImages.length) {
      setDetailActivePhotoIdx(Math.max(0, updatedImages.length - 1));
    }
  };

  const handleAddProdSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim() || !newProdSku.trim()) return;

    const photoDataUrls = newProdPhotos.map((p) => p.dataUrl);

    addProduct({
      sku: newProdSku.toUpperCase().trim(),
      name: newProdName,
      price: newProdPrice,
      costPrice: newProdCost,
      stock: 500,
      category: newProdCategory,
      image: photoDataUrls[0] || undefined,
      images: photoDataUrls.length > 0 ? photoDataUrls : undefined,
    });

    setShowAddProdModal(false);
    setNewProdSku('');
    setNewProdName('');
    setNewProdPhotos([]);
    alert('Catalog Produk Baru Berhasil Ditambahkan!');
  };

  const handleAddFabricSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFabricName.trim()) return;
    addFabric({ name: newFabricName, description: newFabricDesc || 'Bahan kain custom' });
    setShowAddFabricModal(false);
    setNewFabricName('');
    setNewFabricDesc('');
    alert('Master Bahan Berhasil Ditambahkan!');
  };

  const handleAddPackageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPkgName.trim()) return;
    addPackage({ name: newPkgName, durationLabel: `${newPkgSla} hari kerja`, slaDays: newPkgSla });
    setShowAddPkgModal(false);
    setNewPkgName('');
    alert('Master Tipe Paket Berhasil Ditambahkan!');
  };

  const handleAddProdTypeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdTypeName.trim()) return;
    addProductionType({ name: newProdTypeName, description: newProdTypeDesc || 'Jenis produksi custom' });
    setShowAddProdTypeModal(false);
    setNewProdTypeName('');
    setNewProdTypeDesc('');
    alert('Master Jenis Produksi Berhasil Ditambahkan!');
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#282836] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Layers3 className="w-5 h-5 text-red-500" />
              <span>Modul Master Data Terpusat</span>
            </h1>
            <p className="text-xs text-gray-400">
              Pusat kelola master data lengkap dengan pencarian live filter, penambahan data baru, dan inspeksi detail: Customer, Catalog Produk, Bahan, Paket SLA, & Jenis Produksi.
            </p>
          </div>
        </div>

        {/* Tab Selection Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#282836]">
          {/* 1. Customer */}
          <button
            onClick={() => setActiveTab('customers')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'customers'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-[#181820] text-gray-400 hover:text-white border border-[#282836]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Master Customer ({customers.length})</span>
          </button>

          {/* 2. Catalog Produk */}
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'products'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-[#181820] text-gray-400 hover:text-white border border-[#282836]'
            }`}
          >
            <Shirt className="w-4 h-4" />
            <span>Catalog Produk ({products.length})</span>
          </button>

          {/* 3. Bahan */}
          <button
            onClick={() => setActiveTab('fabrics')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'fabrics'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-[#181820] text-gray-400 hover:text-white border border-[#282836]'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>Master Bahan ({fabrics.length})</span>
          </button>

          {/* 4. Paket */}
          <button
            onClick={() => setActiveTab('packages')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'packages'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-[#181820] text-gray-400 hover:text-white border border-[#282836]'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>Master Paket ({packages.length})</span>
          </button>

          {/* 5. Jenis Produksi */}
          <button
            onClick={() => setActiveTab('production')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'production'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-[#181820] text-gray-400 hover:text-white border border-[#282836]'
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>Master Jenis Produksi ({productionTypes.length})</span>
          </button>
        </div>

        {/* ── TAB 1: MASTER CUSTOMER ────────────────────────────────────────── */}
        {activeTab === 'customers' && (
          <div className="space-y-4">
            <div className="bg-[#181820] border border-[#282836] p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="input-search-wrapper flex-1">
                <Search className="search-icon-fixed" />
                <input
                  type="text"
                  placeholder="Filter cari customer berdasarkan nama, HP, atau kode..."
                  value={searchCust}
                  onChange={(e) => setSearchCust(e.target.value)}
                  className="input-field input-with-search text-xs w-full"
                />
              </div>

              <button onClick={() => setShowAddCustModal(true)} className="btn-primary text-xs py-2 px-4 whitespace-nowrap">
                <Plus className="w-4 h-4" />
                <span>+ Tambah Customer Baru</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCustomers.map((c) => (
                <div key={c.id} className="p-5 rounded-2xl bg-[#181820] border border-[#282836] hover:border-red-500/40 transition-all space-y-3 flex flex-col justify-between shadow-xl">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-[#242432] text-gray-300 font-bold">{c.code}</span>
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-emerald-950/40 text-emerald-400 border border-emerald-500/30">
                        {c.transactionCount} Transaksi
                      </span>
                    </div>

                    <div>
                      <h4 className="font-extrabold text-sm text-white">{c.name}</h4>
                      <p className="text-xs text-gray-400 mt-0.5">{c.phone}</p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#14141a] border border-[#282836] text-[11px] text-gray-300 line-clamp-2">
                      {c.address || 'Belum ada alamat'}
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedCustDetail(c)}
                    className="w-full btn-secondary text-xs py-1.5 justify-center bg-[#242432] hover:bg-red-600 hover:text-white border-[#38384a]"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Cek Detail Lengkap</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 2: MASTER CATALOG PRODUK & BAJU ───────────────────────────── */}
        {activeTab === 'products' && (
          <div className="space-y-4">
            <div className="bg-[#181820] border border-[#282836] p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="input-search-wrapper flex-1">
                <Search className="search-icon-fixed" />
                <input
                  type="text"
                  placeholder="Filter cari catalog produk berdasarkan nama baju, SKU, atau kategori..."
                  value={searchProd}
                  onChange={(e) => setSearchProd(e.target.value)}
                  className="input-field input-with-search text-xs w-full"
                />
              </div>

              <button onClick={() => setShowAddProdModal(true)} className="btn-primary text-xs py-2 px-4 whitespace-nowrap">
                <Plus className="w-4 h-4" />
                <span>+ Tambah Catalog Produk</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProducts.map((p) => {
                const photos = p.images && p.images.length > 0 ? p.images : (p.image ? [p.image] : []);
                return (
                  <div key={p.id} className="p-5 rounded-2xl bg-[#181820] border border-[#282836] hover:border-red-500/40 transition-all space-y-3 flex flex-col justify-between shadow-xl group">
                    <div className="space-y-3">
                      {/* Product Photo Thumbnail Preview */}
                      <div className="relative w-full h-44 bg-[#121217] rounded-xl overflow-hidden border border-[#282836] flex items-center justify-center group-hover:border-red-500/30 transition-all">
                        {photos.length > 0 ? (
                          <>
                            <img
                              src={photos[0]}
                              alt={p.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                            {photos.length > 1 && (
                              <span className="absolute bottom-2 right-2 bg-black/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-md border border-white/10 flex items-center gap-1 shadow-lg">
                                <ImageIcon className="w-3 h-3 text-red-400" />
                                <span>{photos.length} Foto</span>
                              </span>
                            )}
                            <span className="absolute top-2 left-2 bg-black/70 backdrop-blur-md text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1 shadow-md">
                              <Check className="w-2.5 h-2.5" />
                              <span>≤ 250 KB/foto</span>
                            </span>
                          </>
                        ) : (
                          <div className="flex flex-col items-center justify-center text-gray-500 gap-1.5 p-4 text-center">
                            <Shirt className="w-8 h-8 text-gray-600 group-hover:text-red-400/60 transition-colors" />
                            <span className="text-[10px] text-gray-400">Belum ada foto</span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-red-950 text-red-300 font-bold border border-red-500/30">{p.sku}</span>
                          <span className="text-[10px] px-2.5 py-0.5 rounded bg-[#242432] text-gray-300 font-semibold">{p.category}</span>
                        </div>

                        <h4 className="font-extrabold text-sm text-white line-clamp-2">{p.name}</h4>

                        <div className="flex items-center justify-between pt-2 border-t border-[#282836] text-xs">
                          <div>
                            <span className="text-[10px] text-gray-400 block">Harga Jual Sales</span>
                            <strong className="text-red-400 font-extrabold">Rp {p.price.toLocaleString('id-ID')}</strong>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-gray-400 block">Harga Modal PO</span>
                            <strong className="text-gray-300">Rp {p.costPrice.toLocaleString('id-ID')}</strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedProdDetail(p);
                        setDetailActivePhotoIdx(0);
                        setIsZoomedPhoto(false);
                      }}
                      className="w-full btn-secondary text-xs py-2 justify-center bg-[#242432] hover:bg-red-600 hover:text-white border-[#38384a]"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Cek Detail Catalog & Foto ({photos.length})</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── TAB 3: MASTER BAHAN ───────────────────────────────────────────── */}
        {activeTab === 'fabrics' && (
          <div className="space-y-4">
            <div className="bg-[#181820] border border-[#282836] p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="input-search-wrapper flex-1">
                <Search className="search-icon-fixed" />
                <input
                  type="text"
                  placeholder="Filter cari jenis bahan kain..."
                  value={searchFabric}
                  onChange={(e) => setSearchFabric(e.target.value)}
                  className="input-field input-with-search text-xs w-full"
                />
              </div>

              <button onClick={() => setShowAddFabricModal(true)} className="btn-primary text-xs py-2 px-4 whitespace-nowrap">
                <Plus className="w-4 h-4" />
                <span>+ Tambah Master Bahan</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFabrics.map((f) => (
                <div key={f.id} className="p-5 rounded-2xl bg-[#181820] border border-[#282836] hover:border-red-500/40 transition-all space-y-3 flex flex-col justify-between shadow-xl">
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-sm text-white">{f.name}</h4>
                    <p className="text-xs text-gray-400 leading-relaxed">{f.description}</p>
                  </div>

                  <button
                    onClick={() => setSelectedFabricDetail(f)}
                    className="w-full btn-secondary text-xs py-1.5 justify-center bg-[#242432] hover:bg-red-600 hover:text-white border-[#38384a]"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Cek Detail Bahan</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 4: MASTER PAKET ───────────────────────────────────────────── */}
        {activeTab === 'packages' && (
          <div className="space-y-4">
            <div className="bg-[#181820] border border-[#282836] p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="input-search-wrapper flex-1">
                <Search className="search-icon-fixed" />
                <input
                  type="text"
                  placeholder="Filter cari tipe paket SLA..."
                  value={searchPkg}
                  onChange={(e) => setSearchPkg(e.target.value)}
                  className="input-field input-with-search text-xs w-full"
                />
              </div>

              <button onClick={() => setShowAddPkgModal(true)} className="btn-primary text-xs py-2 px-4 whitespace-nowrap">
                <Plus className="w-4 h-4" />
                <span>+ Tambah Master Paket</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPackages.map((pkg) => (
                <div key={pkg.id} className="p-5 rounded-2xl bg-[#181820] border border-[#282836] hover:border-red-500/40 transition-all space-y-3 flex flex-col justify-between shadow-xl">
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-sm text-white">{pkg.name}</h4>
                    <div className="text-xs text-amber-400 font-mono font-bold pt-1">SLA Pengerjaan: {pkg.durationLabel}</div>
                  </div>

                  <button
                    onClick={() => setSelectedPkgDetail(pkg)}
                    className="w-full btn-secondary text-xs py-1.5 justify-center bg-[#242432] hover:bg-red-600 hover:text-white border-[#38384a]"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Cek Detail Paket</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 5: MASTER JENIS PRODUKSI ──────────────────────────────────── */}
        {activeTab === 'production' && (
          <div className="space-y-4">
            <div className="bg-[#181820] border border-[#282836] p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="input-search-wrapper flex-1">
                <Search className="search-icon-fixed" />
                <input
                  type="text"
                  placeholder="Filter cari teknik jenis produksi (Sablon, Bordir, Sublimasi)..."
                  value={searchProdType}
                  onChange={(e) => setSearchProdType(e.target.value)}
                  className="input-field input-with-search text-xs w-full"
                />
              </div>

              <button onClick={() => setShowAddProdTypeModal(true)} className="btn-primary text-xs py-2 px-4 whitespace-nowrap">
                <Plus className="w-4 h-4" />
                <span>+ Tambah Jenis Produksi</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProdTypes.map((pt) => (
                <div key={pt.id} className="p-5 rounded-2xl bg-[#181820] border border-[#282836] hover:border-red-500/40 transition-all space-y-3 flex flex-col justify-between shadow-xl">
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-sm text-white">{pt.name}</h4>
                    <p className="text-xs text-gray-400 leading-relaxed">{pt.description}</p>
                  </div>

                  <button
                    onClick={() => setSelectedProdTypeDetail(pt)}
                    className="w-full btn-secondary text-xs py-1.5 justify-center bg-[#242432] hover:bg-red-600 hover:text-white border-[#38384a]"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Cek Detail Produksi</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── MODALS DETAIL INSPECTIONS (5 ENTITIES) ───────────────────────── */}

        {/* Modal Detail Customer */}
        {selectedCustDetail && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-lg p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                <h3 className="font-extrabold text-base text-white">Detail Master Customer</h3>
                <button onClick={() => setSelectedCustDetail(null)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#14141a] border border-[#282836] space-y-1.5">
                  <div className="font-mono text-red-400 font-bold">{selectedCustDetail.code}</div>
                  <h4 className="font-extrabold text-base text-white">{selectedCustDetail.name}</h4>
                  <p className="text-gray-300">{selectedCustDetail.phone} | {selectedCustDetail.email || 'No Email'}</p>
                </div>

                <div className="p-3 rounded-xl bg-[#14141a] border border-[#282836] space-y-2">
                  <div className="font-bold text-gray-300 uppercase tracking-wider text-[11px]">Alamat Lengkap Pengiriman</div>
                  <p className="text-gray-200 leading-relaxed">
                    {selectedCustDetail.address}
                    {selectedCustDetail.city ? `, ${selectedCustDetail.city}` : ''}
                    {selectedCustDetail.province ? `, ${selectedCustDetail.province}` : ''}
                    {selectedCustDetail.postalCode ? ` (${selectedCustDetail.postalCode})` : ''}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#14141a] border border-[#282836] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Transaksi:</span>
                    <strong className="text-emerald-400">{selectedCustDetail.transactionCount} Transaksi</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Belanja Kumulatif:</span>
                    <strong className="text-white">Rp {selectedCustDetail.totalSpent.toLocaleString('id-ID')}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Sisa Piutang DP:</span>
                    <strong className="text-amber-400">Rp {selectedCustDetail.piutangBalance.toLocaleString('id-ID')}</strong>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button onClick={() => setSelectedCustDetail(null)} className="btn-primary text-xs px-5">Tutup</button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Detail Product Catalog */}
        {selectedProdDetail && (() => {
          const detailPhotos = selectedProdDetail.images && selectedProdDetail.images.length > 0
            ? selectedProdDetail.images
            : (selectedProdDetail.image ? [selectedProdDetail.image] : []);
          const activePhoto = detailPhotos[detailActivePhotoIdx] || detailPhotos[0];

          return (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
              <div className="bg-[#181820] border border-[#282836] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 rounded-2xl space-y-5 shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-red-950 border border-red-500/30 flex items-center justify-center text-red-400">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base text-white">Detail & Galeri Catalog Produk</h3>
                      <p className="text-xs text-gray-400">Manajemen foto multi-angle terkompresi (≤ 250 KB) & detail spesifikasi</p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedProdDetail(null)} className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-[#282836]">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* ── Photo Gallery Section ────────────────────────────── */}
                <div className="space-y-3 bg-[#121217] p-4 rounded-2xl border border-[#282836]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-gray-200">Galeri Foto Produk</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-950 text-red-300 font-bold border border-red-500/30">
                        {detailPhotos.length} Foto Terdaftar
                      </span>
                    </div>

                    {/* Upload More Photos Button */}
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#242432] hover:bg-red-600 hover:text-white text-gray-300 text-xs font-bold border border-[#38384a] transition-all">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isCompressingDetailPhotos ? 'Mengompres...' : '+ Tambah Foto'}</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        disabled={isCompressingDetailPhotos}
                        onChange={(e) => {
                          if (e.target.files) {
                            handleAddMorePhotosToDetail(e.target.files);
                            e.target.value = '';
                          }
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {isCompressingDetailPhotos && (
                    <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-300 text-xs flex items-center gap-2">
                      <Sparkles className="w-4 h-4 animate-spin" />
                      <span>Sedang mengompres foto baru ke format web optimal (target ≤ 250 KB per foto)...</span>
                    </div>
                  )}

                  {detailPhotos.length > 0 ? (
                    <div className="space-y-3">
                      {/* Active Photo Main Display */}
                      <div className="relative w-full h-64 bg-[#0a0a0e] rounded-xl overflow-hidden border border-[#282836] flex items-center justify-center group">
                        <img
                          src={activePhoto}
                          alt="Product preview"
                          className="w-full h-full object-contain cursor-pointer"
                          onClick={() => setIsZoomedPhoto(true)}
                        />

                        {/* Top Overlay Badges */}
                        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                          <span className="bg-black/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-md border border-white/10 shadow-lg">
                            Foto {detailActivePhotoIdx + 1} dari {detailPhotos.length}
                          </span>
                          <span className="bg-emerald-950/90 backdrop-blur-md text-emerald-300 text-[10px] font-bold px-2.5 py-1 rounded-md border border-emerald-500/40 flex items-center gap-1 shadow-lg">
                            <Check className="w-3 h-3" />
                            <span>Auto-compressed ≤ 250 KB</span>
                          </span>
                        </div>

                        {/* Top Right Action Buttons */}
                        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setIsZoomedPhoto(true)}
                            className="p-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-gray-300 hover:text-white border border-white/10 backdrop-blur-md shadow-lg transition-all"
                            title="Perbesar Foto"
                          >
                            <ZoomIn className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm('Hapus foto ini dari catalog?')) {
                                handleDeletePhotoFromDetail(detailActivePhotoIdx);
                              }
                            }}
                            className="p-1.5 rounded-lg bg-red-950/80 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/30 backdrop-blur-md shadow-lg transition-all"
                            title="Hapus Foto Ini"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Navigation Arrows for multi-photo */}
                        {detailPhotos.length > 1 && (
                          <>
                            <button
                              type="button"
                              onClick={() => setDetailActivePhotoIdx((prev) => (prev > 0 ? prev - 1 : detailPhotos.length - 1))}
                              className="absolute left-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 hover:bg-red-600 text-white border border-white/10 backdrop-blur-md transition-all"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDetailActivePhotoIdx((prev) => (prev < detailPhotos.length - 1 ? prev + 1 : 0))}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/70 hover:bg-red-600 text-white border border-white/10 backdrop-blur-md transition-all"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>

                      {/* Thumbnail Slider / Selector */}
                      {detailPhotos.length > 1 && (
                        <div className="flex items-center gap-2 overflow-x-auto pb-1">
                          {detailPhotos.map((photo, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setDetailActivePhotoIdx(idx)}
                              className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                                detailActivePhotoIdx === idx
                                  ? 'border-red-500 ring-2 ring-red-500/30 scale-105'
                                  : 'border-[#282836] opacity-60 hover:opacity-100 hover:border-gray-500'
                              }`}
                            >
                              <img src={photo} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                              {idx === 0 && (
                                <span className="absolute bottom-0 inset-x-0 bg-red-950/90 text-red-300 text-[8px] font-bold text-center py-0.5">
                                  Cover
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="border border-dashed border-[#38384a] rounded-xl p-6 text-center space-y-2 bg-[#181820]">
                      <ImageIcon className="w-10 h-10 text-gray-500 mx-auto" />
                      <div className="text-xs text-gray-300 font-bold">Belum ada foto untuk produk ini</div>
                      <p className="text-[11px] text-gray-400">Klik tombol Tambah Foto di atas untuk mengunggah multi-foto (Otomatis terkompresi ≤ 250 KB).</p>
                    </div>
                  )}
                </div>

                {/* ── Product Specifications & Margins ───────────────── */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-[#14141a] border border-[#282836] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-red-400 font-bold px-2 py-0.5 rounded bg-red-950 border border-red-500/30">
                        {selectedProdDetail.sku}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#242432] text-gray-300 font-semibold">
                        {selectedProdDetail.category}
                      </span>
                    </div>
                    <h4 className="font-extrabold text-sm text-white pt-1">{selectedProdDetail.name}</h4>
                    <div className="text-[11px] text-gray-400 flex items-center gap-1.5 pt-1">
                      <Package className="w-3.5 h-3.5 text-gray-500" />
                      <span>Estimasi Stok: <strong className="text-gray-200">{selectedProdDetail.stock} pcs</strong></span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#14141a] border border-[#282836] space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Harga Jual POS Sales:</span>
                      <strong className="text-red-400 text-sm font-extrabold">Rp {selectedProdDetail.price.toLocaleString('id-ID')}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Harga Modal PO Vendor:</span>
                      <strong className="text-gray-200">Rp {selectedProdDetail.costPrice.toLocaleString('id-ID')}</strong>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-[#282836]">
                      <span className="text-gray-400">Margin Per Pcs:</span>
                      <strong className="text-emerald-400 font-extrabold">
                        Rp {(selectedProdDetail.price - selectedProdDetail.costPrice).toLocaleString('id-ID')}
                        <span className="text-[10px] font-normal text-emerald-300 ml-1">
                          ({selectedProdDetail.price > 0 ? Math.round(((selectedProdDetail.price - selectedProdDetail.costPrice) / selectedProdDetail.price) * 100) : 0}%)
                        </span>
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-[#282836]">
                  <span className="text-[11px] text-gray-500 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Auto-compress active: Semua foto aman & ringan untuk cloud/lokal.</span>
                  </span>
                  <button onClick={() => setSelectedProdDetail(null)} className="btn-primary text-xs px-6 py-2">
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Zoom Lightbox Modal */}
        {isZoomedPhoto && selectedProdDetail && (() => {
          const detailPhotos = selectedProdDetail.images && selectedProdDetail.images.length > 0
            ? selectedProdDetail.images
            : (selectedProdDetail.image ? [selectedProdDetail.image] : []);
          const activePhoto = detailPhotos[detailActivePhotoIdx] || detailPhotos[0];

          if (!activePhoto) return null;

          return (
            <div
              className="fixed inset-0 bg-black/95 backdrop-blur-lg z-50 flex items-center justify-center p-4"
              onClick={() => setIsZoomedPhoto(false)}
            >
              <div className="relative max-w-4xl max-h-[90vh] flex flex-col items-center gap-3" onClick={(e) => e.stopPropagation()}>
                <img
                  src={activePhoto}
                  alt="Zoomed product"
                  className="max-w-full max-h-[80vh] object-contain rounded-2xl border border-white/20 shadow-2xl"
                />
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-300 font-bold bg-black/80 px-3 py-1 rounded-full border border-white/10">
                    {selectedProdDetail.name} (Foto {detailActivePhotoIdx + 1} / {detailPhotos.length})
                  </span>
                  <button
                    onClick={() => setIsZoomedPhoto(false)}
                    className="px-4 py-1 rounded-full bg-red-600 text-white font-bold text-xs hover:bg-red-700"
                  >
                    Tutup Zoom
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Modal Detail Fabric */}
        {selectedFabricDetail && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                <h3 className="font-extrabold text-base text-white">Detail Master Bahan Kain</h3>
                <button onClick={() => setSelectedFabricDetail(null)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#14141a] border border-[#282836] space-y-1">
                  <h4 className="font-extrabold text-base text-white">{selectedFabricDetail.name}</h4>
                  <p className="text-gray-300 pt-1 leading-relaxed">{selectedFabricDetail.description}</p>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button onClick={() => setSelectedFabricDetail(null)} className="btn-primary text-xs px-5">Tutup</button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Detail Package */}
        {selectedPkgDetail && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                <h3 className="font-extrabold text-base text-white">Detail Tipe Paket & SLA</h3>
                <button onClick={() => setSelectedPkgDetail(null)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#14141a] border border-[#282836] space-y-2">
                  <h4 className="font-extrabold text-base text-white">{selectedPkgDetail.name}</h4>
                  <div className="text-amber-400 font-mono font-bold">Durasi SLA Pengerjaan: {selectedPkgDetail.durationLabel} ({selectedPkgDetail.slaDays} hari kerja)</div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button onClick={() => setSelectedPkgDetail(null)} className="btn-primary text-xs px-5">Tutup</button>
              </div>
            </div>
          </div>
        )}

        {/* Modal Detail Production Type */}
        {selectedProdTypeDetail && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                <h3 className="font-extrabold text-base text-white">Detail Jenis Produksi</h3>
                <button onClick={() => setSelectedProdTypeDetail(null)} className="text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-[#14141a] border border-[#282836] space-y-1">
                  <h4 className="font-extrabold text-base text-white">{selectedProdTypeDetail.name}</h4>
                  <p className="text-gray-300 pt-1 leading-relaxed">{selectedProdTypeDetail.description}</p>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button onClick={() => setSelectedProdTypeDetail(null)} className="btn-primary text-xs px-5">Tutup</button>
              </div>
            </div>
          </div>
        )}

        {/* ── MODALS ADD NEW ITEMS (5 ENTITIES) ────────────────────────────── */}

        {/* 1. Modal Add Customer (Detail Lengkap - Persis Screenshot User) */}
        {showAddCustModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-2xl p-6 rounded-2xl space-y-4 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
              <div className="border-b border-[#282836] pb-3">
                <h3 className="font-extrabold text-base text-white">Tambah Pelanggan Baru (Detail Lengkap)</h3>
                <p className="text-xs text-gray-400">Lengkapi informasi identitas & alamat pengiriman pelanggan.</p>
              </div>

              <form onSubmit={handleAddCustSubmit} className="space-y-4 text-xs">
                {/* Row 1: Nama & HP */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Nama Lengkap / Perusahaan *</label>
                    <input
                      type="text"
                      placeholder="Masukkan nama pelanggan..."
                      required
                      value={newCustName}
                      onChange={(e) => setNewCustName(e.target.value)}
                      className="input-field text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Nomor HP / WhatsApp *</label>
                    <input
                      type="text"
                      placeholder="mis: 081298765432..."
                      required
                      value={newCustPhone}
                      onChange={(e) => setNewCustPhone(e.target.value)}
                      className="input-field text-xs"
                    />
                  </div>
                </div>

                {/* Row 2: Email & Team Name */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Email Notifikasi</label>
                    <input
                      type="email"
                      placeholder="email@pelanggan.com..."
                      value={newCustEmail}
                      onChange={(e) => setNewCustEmail(e.target.value)}
                      className="input-field text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Nama Tim (opsional)</label>
                    <input
                      type="text"
                      placeholder="mis: FC Bandung, SC Riders..."
                      value={newCustTeam}
                      onChange={(e) => setNewCustTeam(e.target.value)}
                      className="input-field text-xs"
                    />
                  </div>
                </div>

                {/* Row 3: Alamat Lengkap */}
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Alamat Lengkap Pengiriman *</label>
                  <textarea
                    rows={3}
                    placeholder="Masukkan jalan, no rumah, RT/RW, kelurahan, kecamatan..."
                    value={newCustAddress}
                    onChange={(e) => setNewCustAddress(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                {/* Row 4: Kota, Provinsi, Kode Pos */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Kota / Kabupaten (All Indonesia)</label>
                    <select
                      value={newCustCity}
                      onChange={(e) => setNewCustCity(e.target.value)}
                      className="input-field text-xs bg-[#14141a]"
                    >
                      <option value="">Pilih Kota / Kabupaten</option>
                      {INDONESIA_CITIES.map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Provinsi (All Indonesia)</label>
                    <select
                      value={newCustProvince}
                      onChange={(e) => setNewCustProvince(e.target.value)}
                      className="input-field text-xs bg-[#14141a]"
                    >
                      <option value="">Pilih Provinsi...</option>
                      {INDONESIA_PROVINCES.map((prov) => (
                        <option key={prov} value={prov}>{prov}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Kode Pos</label>
                    <input
                      type="text"
                      placeholder="mis: 12190..."
                      value={newCustPostal}
                      onChange={(e) => setNewCustPostal(e.target.value)}
                      className="input-field text-xs font-mono"
                    />
                  </div>
                </div>

                {/* Row 5: Catatan Khusus */}
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Catatan Khusus Pelanggan</label>
                  <input
                    type="text"
                    placeholder="mis: Minta patokan dekat masjid, pengiriman via JNE YES..."
                    value={newCustNotes}
                    onChange={(e) => setNewCustNotes(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#282836]">
                  <button type="button" onClick={() => setShowAddCustModal(false)} className="btn-secondary text-xs px-5">
                    Batal
                  </button>
                  <button type="submit" className="btn-primary text-xs px-6 bg-red-600 hover:bg-red-700">
                    Simpan Pelanggan Baru
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 2. Modal Add Catalog Product */}
        {showAddProdModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-xl max-h-[90vh] overflow-y-auto p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-red-950 border border-red-500/30 flex items-center justify-center text-red-400">
                    <Plus className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-white">Tambah Catalog Produk Baru</h3>
                    <p className="text-xs text-gray-400">Multi-upload foto produk dengan auto-compress ≤ 250 KB per foto.</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowAddProdModal(false);
                    setNewProdPhotos([]);
                  }}
                  className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-[#282836]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddProdSubmit} className="space-y-4 text-xs">
                {/* ── Multi-Photo Upload & Auto-Compress Section ────────────── */}
                <div className="space-y-2.5 bg-[#121217] p-4 rounded-xl border border-[#282836]">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-gray-200 flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-red-400" />
                      <span>Foto Catalog Produk (Bisa &gt; 1 Foto)</span>
                    </label>
                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      <span>Auto-Convert Max 250 KB/foto</span>
                    </span>
                  </div>

                  {/* Dropzone & Upload Button */}
                  <label className="border-2 border-dashed border-[#38384a] hover:border-red-500/60 rounded-xl p-5 flex flex-col items-center justify-center gap-2 cursor-pointer bg-[#181820] hover:bg-[#1f1f2a] transition-all group">
                    <div className="w-10 h-10 rounded-full bg-red-950/60 border border-red-500/30 flex items-center justify-center text-red-400 group-hover:scale-110 transition-transform">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div className="text-center">
                      <p className="font-bold text-gray-200 group-hover:text-white transition-colors">
                        Klik atau seret foto-foto produk ke sini
                      </p>
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        Pilih 1 atau lebih foto sekaligus (JPG, PNG, WebP). Otomatis di-downscale &amp; dikompres ke ≤ 250 KB.
                      </p>
                    </div>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      disabled={isCompressingProdPhotos}
                      onChange={(e) => {
                        if (e.target.files) {
                          handleNewProdPhotosUpload(e.target.files);
                          e.target.value = '';
                        }
                      }}
                      className="hidden"
                    />
                  </label>

                  {/* Compression Progress Indicator */}
                  {isCompressingProdPhotos && (
                    <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-300 text-xs flex items-center gap-2.5 animate-pulse">
                      <Sparkles className="w-4 h-4 animate-spin flex-shrink-0" />
                      <div>
                        <div className="font-bold">Sedang Mengompres Foto Produk...</div>
                        <div className="text-[11px] text-amber-400/80">
                          {prodCompressProgress
                            ? `Memproses ${prodCompressProgress.current} dari ${prodCompressProgress.total} file (Target ≤ 250 KB)`
                            : 'Mengoptimasi ukuran file...'}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Uploaded & Compressed Photos Previews */}
                  {newProdPhotos.length > 0 && (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between text-[11px] text-gray-400">
                        <span>Foto Terpilih ({newProdPhotos.length} foto):</span>
                        <span className="text-emerald-400 font-bold">
                          Total Ukuran: {newProdPhotos.reduce((acc, p) => acc + p.compressedSizeKb, 0)} KB
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                        {newProdPhotos.map((photo, idx) => (
                          <div
                            key={photo.id}
                            className="p-2 rounded-xl bg-[#181820] border border-[#282836] flex items-center gap-2.5 relative group hover:border-red-500/40 transition-all"
                          >
                            <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-black border border-[#282836]">
                              <img src={photo.dataUrl} alt={photo.fileName} className="w-full h-full object-cover" />
                              {idx === 0 && (
                                <span className="absolute bottom-0 inset-x-0 bg-red-950/90 text-red-300 text-[7px] font-bold text-center py-0.5">
                                  Cover
                                </span>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-bold text-white truncate">{photo.fileName}</p>
                              <div className="flex items-center gap-1.5 mt-0.5 text-[10px]">
                                <span className="text-gray-400 line-through">{photo.originalSizeKb} KB</span>
                                <span className="text-gray-500">➔</span>
                                <span className="text-emerald-400 font-bold">{photo.compressedSizeKb} KB</span>
                                {photo.ratioPercent > 0 && (
                                  <span className="text-emerald-300 bg-emerald-950/80 px-1 py-0.2 rounded text-[9px] font-bold">
                                    -{photo.ratioPercent}%
                                  </span>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => removeNewProdPhoto(photo.id)}
                              className="text-gray-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-[#242432] transition-colors"
                              title="Hapus foto ini"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* ── Product Basic Info Form ────────────────────────── */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">SKU Kode Produk *</label>
                    <input
                      type="text"
                      placeholder="mis: KAOS-24S-BLACK..."
                      required
                      value={newProdSku}
                      onChange={(e) => setNewProdSku(e.target.value)}
                      className="input-field text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Kategori</label>
                    <select
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value)}
                      className="input-field text-xs bg-[#14141a]"
                    >
                      <option value="Apparel">Apparel / Baju</option>
                      <option value="Outerwear">Outerwear / Jaket</option>
                      <option value="Printing">Printing / Sablon</option>
                      <option value="Jasa Setting Mitra">Jasa Setting Mitra</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Nama Produk Baju / Apparel *</label>
                  <input
                    type="text"
                    placeholder="mis: Kaos Cotton Combed 24s Premium..."
                    required
                    value={newProdName}
                    onChange={(e) => setNewProdName(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Harga Jual Sales (Rp) *</label>
                    <input
                      type="number"
                      required
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(Number(e.target.value))}
                      className="input-field text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Harga Modal PO (Rp) *</label>
                    <input
                      type="number"
                      required
                      value={newProdCost}
                      onChange={(e) => setNewProdCost(Number(e.target.value))}
                      className="input-field text-xs"
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-[#282836]">
                  <div className="text-[11px] text-gray-400">
                    Margin: <strong className="text-emerald-400">Rp {(newProdPrice - newProdCost).toLocaleString('id-ID')}</strong>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddProdModal(false);
                        setNewProdPhotos([]);
                      }}
                      className="btn-secondary text-xs px-4"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={isCompressingProdPhotos}
                      className="btn-primary text-xs px-5 bg-red-600 hover:bg-red-700 disabled:opacity-50"
                    >
                      Simpan Catalog ({newProdPhotos.length} Foto)
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 3. Modal Add Fabric */}
        {showAddFabricModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="border-b border-[#282836] pb-3">
                <h3 className="font-extrabold text-base text-white">Tambah Master Bahan Kain</h3>
              </div>

              <form onSubmit={handleAddFabricSubmit} className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Nama Bahan Kain *</label>
                  <input
                    type="text"
                    placeholder="mis: Cotton Bamboo 30s Ultra..."
                    required
                    value={newFabricName}
                    onChange={(e) => setNewFabricName(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Deskripsi Bahan</label>
                  <input
                    type="text"
                    placeholder="mis: Bahan super lembut & antibakteri..."
                    value={newFabricDesc}
                    onChange={(e) => setNewFabricDesc(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#282836]">
                  <button type="button" onClick={() => setShowAddFabricModal(false)} className="btn-secondary text-xs px-4">Batal</button>
                  <button type="submit" className="btn-primary text-xs px-5">Simpan Master Bahan</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 4. Modal Add Package */}
        {showAddPkgModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="border-b border-[#282836] pb-3">
                <h3 className="font-extrabold text-base text-white">Tambah Master Tipe Paket SLA</h3>
              </div>

              <form onSubmit={handleAddPackageSubmit} className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Nama Paket *</label>
                  <input
                    type="text"
                    placeholder="mis: Paket Kilat Super..."
                    required
                    value={newPkgName}
                    onChange={(e) => setNewPkgName(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Estimasi SLA Pengerjaan (Hari) *</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newPkgSla}
                    onChange={(e) => setNewPkgSla(Number(e.target.value))}
                    className="input-field text-xs font-mono"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#282836]">
                  <button type="button" onClick={() => setShowAddPkgModal(false)} className="btn-secondary text-xs px-4">Batal</button>
                  <button type="submit" className="btn-primary text-xs px-5">Simpan Master Paket</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* 5. Modal Add Production Type */}
        {showAddProdTypeModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="border-b border-[#282836] pb-3">
                <h3 className="font-extrabold text-base text-white">Tambah Master Jenis Produksi</h3>
              </div>

              <form onSubmit={handleAddProdTypeSubmit} className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Nama Teknik Produksi *</label>
                  <input
                    type="text"
                    placeholder="mis: Sablon Discharge Plastisol..."
                    required
                    value={newProdTypeName}
                    onChange={(e) => setNewProdTypeName(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Deskripsi Produksi</label>
                  <input
                    type="text"
                    placeholder="mis: Hasil sablon menyerap ke serat kain..."
                    value={newProdTypeDesc}
                    onChange={(e) => setNewProdTypeDesc(e.target.value)}
                    className="input-field text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#282836]">
                  <button type="button" onClick={() => setShowAddProdTypeModal(false)} className="btn-secondary text-xs px-4">Batal</button>
                  <button type="submit" className="btn-primary text-xs px-5">Simpan Jenis Produksi</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
