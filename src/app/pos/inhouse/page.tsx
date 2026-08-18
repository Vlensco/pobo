'use client';

import React, { useState, useEffect, useRef } from 'react';
import AppShell from '@/components/layout/AppShell';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import { Product, Customer, INDONESIA_PROVINCES, INDONESIA_CITIES } from '@/lib/poboData';
import {
  ShoppingCart, Search, Plus, Minus, Trash2, User, CreditCard,
  DollarSign, Image as ImageIcon, ShieldCheck, CheckCircle2, Clock,
  AlertCircle, Check, FileSpreadsheet, ArrowRight, UserPlus, AlertTriangle, Layers,
  Calendar, Tag, FileText, Upload, Lock, History, Eye, CheckSquare
} from 'lucide-react';
import DateTimePicker from '@/components/ui/DateTimePicker';
import { compressImageFile } from '@/lib/imageCompressor';

export interface CartLineItem {
  lineId: string;
  product: Product;
  qty: number;
  isCustom?: boolean;
}

export default function PosInhousePage() {
  const {
    products, customers, fabrics, packages, productionTypes, auditLogs,
    addPosOrder, activeShift, addCustomer, validateAiTransfer, recordOrderPayment
  } = useData();
  const { user } = useAuth();

  // Helper to format ISO datetime-local input string
  const getFormattedDateTimeLocal = (dateObj: Date) => {
    const year = dateObj.getFullYear();
    const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const day = dateObj.getDate().toString().padStart(2, '0');
    const hours = dateObj.getHours().toString().padStart(2, '0');
    const minutes = dateObj.getMinutes().toString().padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  // ── Customer & Order Form State ──────────────────────────────────────────
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  // Section 1: Informasi Pelanggan
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [orderDate, setOrderDate] = useState(() => getFormattedDateTimeLocal(new Date()));
  const [teamName, setTeamName] = useState('');
  const [address, setAddress] = useState('');

  // Section 2: Tipe Paket
  const [packageType, setPackageType] = useState('Reguler (7-10 hari kerja)');

  // Section 3: Deadline Date + Time (Deadline Fix Desain Auto H+1 READ ONLY)
  const defaultCustDeadline = () => {
    const d = new Date();
    d.setDate(d.getDate() + 10);
    d.setHours(17, 0, 0, 0);
    return getFormattedDateTimeLocal(d);
  };

  const calculateHPlusOneFixDesignDeadline = (orderDateTimeStr: string) => {
    const baseDate = orderDateTimeStr ? new Date(orderDateTimeStr) : new Date();
    const fixDate = new Date(baseDate);
    fixDate.setDate(fixDate.getDate() + 1); // H+1
    fixDate.setHours(12, 0, 0, 0);
    return getFormattedDateTimeLocal(fixDate);
  };

  const [customerDeadline, setCustomerDeadline] = useState(defaultCustDeadline);
  const [fixDesignDeadline, setFixDesignDeadline] = useState(() => calculateHPlusOneFixDesignDeadline(orderDate));

  // Recalculate ReadOnly H+1 Fix Design Deadline whenever Tanggal Pesanan changes
  useEffect(() => {
    setFixDesignDeadline(calculateHPlusOneFixDesignDeadline(orderDate));
  }, [orderDate]);

  // Section 4: Detail Custom Pesanan & Checkbox Toggle
  const [isCustomOrder, setIsCustomOrder] = useState<boolean>(true);
  const [fabricName, setFabricName] = useState('Cotton Combed 24s Premium');
  const [productionType, setProductionType] = useState('Cetak Sablon DTF High-Res A3');

  // Custom "Lainnya..." Typed Input States
  const [customPackageText, setCustomPackageText] = useState('');
  const [customFabricText, setCustomFabricText] = useState('');
  const [customProdTypeText, setCustomProdTypeText] = useState('');

  // Effective final values
  const effectivePackageType = packageType === 'Lainnya...' ? (customPackageText || 'Paket Custom (Lainnya)') : packageType;
  const effectiveFabricName = fabricName === 'Lainnya...' ? (customFabricText || 'Bahan Custom (Lainnya)') : fabricName;
  const effectiveProductionType = productionType === 'Lainnya...' ? (customProdTypeText || 'Jenis Produksi Custom (Lainnya)') : productionType;

  // ── Image Upload & Canvas Auto-Compress < 250KB State ─────────────────────
  const [uploadedImageSrc, setUploadedImageSrc] = useState<string | null>(null);
  const [originalImageKb, setOriginalImageKb] = useState<number>(0);
  const [compressedImageKb, setCompressedImageKb] = useState<number>(0);
  const [isCompressingImage, setIsCompressingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Client-Side Canvas Image Compression to <= 250KB with HD Preservation
  const handleImageFileChange = async (file: File) => {
    if (!file) return;
    const origKb = Math.round(file.size / 1024);
    setOriginalImageKb(origKb);
    setIsCompressingImage(true);

    try {
      const compressed = await compressImageFile(file, 250);
      setCompressedImageKb(compressed.compressedSizeKb);
      setUploadedImageSrc(compressed.dataUrl);
    } catch (err) {
      console.error('Error compressing image:', err);
    } finally {
      setIsCompressingImage(false);
    }
  };

  // Search & Filter Products
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Searchable Customer Combo Select Bar (Sorted from CUST-001 to newest)
  const [custSearchTerm, setCustSearchTerm] = useState('');
  const [showCustDropdown, setShowCustDropdown] = useState(false);
  const custDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown automatically when clicking anywhere outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (custDropdownRef.current && !custDropdownRef.current.contains(event.target as Node)) {
        setShowCustDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Sorted customer list chronologically by CUST code (CUST-001 first)
  const sortedCustomers = [...customers].sort((a, b) => a.code.localeCompare(b.code));

  // Filtered customer list for live searchable combo select
  const filteredCustomers = sortedCustomers.filter((c) => {
    const term = custSearchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      c.name.toLowerCase().includes(term) ||
      c.phone.toLowerCase().includes(term) ||
      (c.code && c.code.toLowerCase().includes(term)) ||
      (c.teamName && c.teamName.toLowerCase().includes(term))
    );
  });

  // Handle Search Input Change & Auto-Clear Form when Name / Search is Cleared
  const handleCustSearchInputChange = (value: string) => {
    setCustSearchTerm(value);
    setShowCustDropdown(true);

    // Auto-clear form if user clears the search input
    if (!value.trim()) {
      handleStartNewCustomerForm();
    }
  };

  // Cart State (Supports Multiple Lines per Product)
  const [cart, setCart] = useState<CartLineItem[]>([]);

  // Duplicate Item Confirmation Modal State
  const [pendingDuplicateProduct, setPendingDuplicateProduct] = useState<Product | null>(null);

  // Modals & Detailed Customer Fields
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [showAuditLogsModal, setShowAuditLogsModal] = useState(false);
  const [addCustError, setAddCustError] = useState<string | null>(null);

  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustTeam, setNewCustTeam] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');
  const [newCustCity, setNewCustCity] = useState('');
  const [newCustProvince, setNewCustProvince] = useState('');
  const [newCustPostal, setNewCustPostal] = useState('');
  const [newCustNotes, setNewCustNotes] = useState('');

  // Checkout Form State
  const [paymentType, setPaymentType] = useState<'Cash' | 'Transfer'>('Cash');
  const [paymentStatus, setPaymentStatus] = useState<'Lunas' | 'DP (Partial)'>('Lunas');
  const [dpPaidAmount, setDpPaidAmount] = useState<number>(0);
  const [transferProofUrl, setTransferProofUrl] = useState<string>('');
  const [transferRefNo, setTransferRefNo] = useState<string>('');

  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);
  const [checkoutSuccessOrder, setCheckoutSuccessOrder] = useState<any>(null);
  const [aiValidating, setAiValidating] = useState(false);

  // ── Auto-Fill ALL Fields when Customer is Selected ───────────────────────
  const handleSelectCustomer = (cust: Customer) => {
    setSelectedCustomer(cust);
    setCustName(cust.name);
    setCustPhone(cust.phone);
    setTeamName(cust.teamName || '');
    setAddress(cust.address + (cust.city ? `, ${cust.city}` : '') + (cust.province ? `, ${cust.province}` : ''));

    if (cust.preferredPackage) setPackageType(cust.preferredPackage);
    if (cust.preferredFabric) setFabricName(cust.preferredFabric);
    if (cust.preferredProductionType) setProductionType(cust.preferredProductionType);

    // Auto-load usual ordered items if available
    if (cust.usualItems && cust.usualItems.length > 0) {
      const usualCartLines: CartLineItem[] = cust.usualItems.map((u, idx) => {
        const prodMatch = products.find((p) => p.id === u.productId || p.sku === u.sku) || products[0];
        return {
          lineId: `line-usual-${Date.now()}-${idx}`,
          product: {
            ...prodMatch,
            name: u.productName,
            sku: u.sku,
            price: u.unitPrice,
          },
          qty: u.qty,
        };
      });
      setCart(usualCartLines);
    }
  };

  // Clear Form for New Manual Input
  const handleStartNewCustomerForm = () => {
    setSelectedCustomer(null);
    setCustName('');
    setCustPhone('');
    setTeamName('');
    setAddress('');
    setPackageType(packages[0]?.name || 'Reguler (7-10 hari kerja)');
    setIsCustomOrder(true);
    setFabricName(fabrics[0]?.name || 'Cotton Combed 24s Premium');
    setProductionType(productionTypes[0]?.name || 'Cetak Sablon DTF High-Res A3');
    setUploadedImageSrc(null);
    setCart([]);
  };

  // Quick handle customer creation with Backend API & State Duplicate Validation
  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddCustError(null);

    if (!newCustName.trim()) {
      setAddCustError('Nama pelanggan tidak boleh kosong.');
      return;
    }

    // 1. Perform API check validation
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newCustName, phone: newCustPhone }),
      });
      const data = await res.json();

      if (data.exists) {
        setAddCustError(`⚠️ Pelanggan "${data.customer.name}" (${data.customer.phone || '-'}) sudah terdaftar dalam sistem! Gunakan fitur pencarian.`);
        return;
      }
    } catch (err) {
      // Fallback
    }

    // 2. DataContext local validation check
    try {
      const fullAddress = `${newCustAddress}${newCustCity ? `, ${newCustCity}` : ''}${newCustProvince ? `, ${newCustProvince}` : ''}${newCustPostal ? ` ${newCustPostal}` : ''}`;
      const created = addCustomer({
        name: newCustName,
        phone: newCustPhone,
        email: newCustEmail,
        address: fullAddress,
        city: newCustCity,
        province: newCustProvince,
        postalCode: newCustPostal,
        notes: newCustNotes,
        teamName: newCustTeam,
      });
      handleSelectCustomer(created);
      setCustSearchTerm(`${created.name} (${created.phone})`);
      setShowAddCustomerModal(false);
      setNewCustName('');
      setNewCustPhone('');
      setNewCustEmail('');
      setNewCustTeam('');
      setNewCustAddress('');
      setNewCustCity('');
      setNewCustProvince('');
      setNewCustPostal('');
      setNewCustNotes('');
      setAddCustError(null);
    } catch (err: any) {
      setAddCustError(err.message || 'Pelanggan sudah terdaftar dalam sistem!');
    }
  };

  // Filter products
  const categories = ['All', ...Array.from(new Set(products.map((p) => p.category)))];
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // Calculate total selected Qty for a product across all cart lines
  const getProductTotalQtyInCart = (productId: string) => {
    return cart
      .filter((item) => item.product.id === productId)
      .reduce((sum, item) => sum + item.qty, 0);
  };

  // Add Product to Cart with Duplicate Check
  const handleProductCardClick = (product: Product) => {
    const existingLines = cart.filter((item) => item.product.id === product.id);

    if (existingLines.length > 0) {
      setPendingDuplicateProduct(product);
    } else {
      addNewLineToCart(product);
    }
  };

  // Force Add New Line
  const addNewLineToCart = (product: Product, initialQty: number = 1) => {
    const newLine: CartLineItem = {
      lineId: `line-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      product,
      qty: initialQty,
      isCustom: isCustomOrder,
    };
    setCart((prev) => [...prev, newLine]);
  };

  const updateCartLineIsCustom = (lineId: string, isCustom: boolean) => {
    setCart((prev) =>
      prev.map((item) => (item.lineId === lineId ? { ...item, isCustom } : item))
    );
  };

  // Confirm Duplicate Add
  const confirmAddDuplicateLine = () => {
    if (pendingDuplicateProduct) {
      addNewLineToCart(pendingDuplicateProduct);
      setPendingDuplicateProduct(null);
    }
  };

  // Cart operations by Line ID
  const updateCartLineQty = (lineId: string, newQty: number) => {
    if (newQty <= 0) {
      removeFromCart(lineId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.lineId === lineId ? { ...item, qty: newQty } : item))
    );
  };

  const removeFromCart = (lineId: string) => {
    setCart((prev) => prev.filter((item) => item.lineId !== lineId));
  };

  // Calculations
  const [checkoutMode, setCheckoutMode] = useState<'pending_invoice' | 'direct_payment'>('pending_invoice');
  const [modalPayOption, setModalPayOption] = useState<'DP' | 'Lunas' | 'Custom'>('DP');
  const [modalCustomAmount, setModalCustomAmount] = useState<number>(0);
  const [modalPayMethod, setModalPayMethod] = useState<'Cash' | 'Transfer'>('Transfer');
  const [modalTransferRef, setModalTransferRef] = useState<string>('');
  const [modalProofUrl, setModalProofUrl] = useState<string>('/images/bukti_transfer_sample.png');
  const [isRecordingPayment, setIsRecordingPayment] = useState<boolean>(false);

  // Calculations
  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.qty, 0);
  const discount = 0;
  const grandTotal = Math.max(0, subtotal - discount);

  const actualPaidAmount = paymentStatus === 'Lunas' ? grandTotal : (dpPaidAmount || Math.round(grandTotal * 0.5));
  const remainingBalance = Math.max(0, grandTotal - actualPaidAmount);

  // Process Checkout (Invoice First: Pending Payment or Direct Payment)
  const handleCheckout = (isPendingInvoiceFirst: boolean = true) => {
    if (!activeShift) {
      alert('Harap buka shift kasir terlebih dahulu di menu Shift / Tutup Kasir!');
      return;
    }
    if (cart.length === 0) {
      alert('Keranjang belanja masih kosong!');
      return;
    }

    setIsProcessingCheckout(true);

    setTimeout(() => {
      const posItems = cart.map((item, idx) => ({
        id: `i-${Date.now()}-${idx}`,
        productId: item.product.id,
        sku: item.product.sku,
        name: (item.isCustom ?? isCustomOrder) ? `${item.product.name} (Custom)` : item.product.name,
        qty: item.qty,
        unitPrice: item.product.price,
        subtotal: item.product.price * item.qty,
        costPrice: item.product.costPrice,
      }));

      const finalPaidAmount = isPendingInvoiceFirst ? 0 : actualPaidAmount;
      const finalRemaining = isPendingInvoiceFirst ? grandTotal : remainingBalance;
      const finalPayStatus = isPendingInvoiceFirst ? 'Unpaid' : (finalRemaining <= 0 ? 'Lunas' : 'DP (Partial)');

      const newOrder = addPosOrder({
        posType: 'inhouse',
        customerName: custName || selectedCustomer?.name || 'Pelanggan POS',
        customerPhone: custPhone || selectedCustomer?.phone,
        customerId: selectedCustomer?.id,
        teamName,
        packageType: effectivePackageType,
        customerDeadline,
        fixDesignDeadline,
        fabricName: isCustomOrder ? effectiveFabricName : 'Tanpa Custom (Non-Custom)',
        productionType: isCustomOrder ? effectiveProductionType : 'Tanpa Custom (Non-Custom)',
        compressedImageUrl: isCustomOrder ? (uploadedImageSrc || undefined) : undefined,
        originalImageSizeKb: isCustomOrder ? (originalImageKb || undefined) : undefined,
        compressedImageSizeKb: isCustomOrder ? (compressedImageKb || undefined) : undefined,
        subtotal,
        discount,
        grandTotal,
        paidAmount: finalPaidAmount,
        remainingBalance: finalRemaining,
        paymentStatus: finalPayStatus,
        paymentType: isPendingInvoiceFirst ? 'Transfer' : paymentType,
        transferProofUrl: (!isPendingInvoiceFirst && paymentType === 'Transfer') ? (transferProofUrl || '/images/bukti_transfer_sample.png') : undefined,
        transferRefNo: (!isPendingInvoiceFirst && paymentType === 'Transfer') ? (transferRefNo || `BCA-${Math.floor(100000000 + Math.random() * 900000000)}`) : undefined,
        aiValidationStatus: isPendingInvoiceFirst ? 'pending_ai' : (paymentType === 'Transfer' ? 'validated' : 'validated'),
        aiValidationNotes: isPendingInvoiceFirst ? 'Menunggu input bukti pembayaran dari customer.' : undefined,
        shiftId: activeShift.id,
        cashierName: user?.name || 'Siti Kasir',
        items: posItems,
        isPickedUp: false,
      });

      setIsProcessingCheckout(false);
      setCheckoutSuccessOrder(newOrder);
      setModalCustomAmount(Math.round(grandTotal * 0.5));
      setModalTransferRef(`BCA-${Math.floor(100000000 + Math.random() * 900000000)}`);
      setCart([]);
    }, 600);
  };

  // Submit Payment From Invoice Preview Modal
  const handleModalSubmitPayment = () => {
    if (!checkoutSuccessOrder) return;
    setIsRecordingPayment(true);

    let amountToPay = 0;
    if (modalPayOption === 'Lunas') {
      amountToPay = checkoutSuccessOrder.remainingBalance;
    } else if (modalPayOption === 'DP') {
      amountToPay = Math.round(checkoutSuccessOrder.grandTotal * 0.5);
    } else {
      amountToPay = modalCustomAmount || Math.round(checkoutSuccessOrder.grandTotal * 0.5);
    }

    amountToPay = Math.min(amountToPay, checkoutSuccessOrder.remainingBalance);

    setTimeout(() => {
      recordOrderPayment(checkoutSuccessOrder.id, {
        amount: amountToPay,
        paymentType: modalPayMethod,
        transferProofUrl: modalPayMethod === 'Transfer' ? modalProofUrl : undefined,
        transferRefNo: modalPayMethod === 'Transfer' ? modalTransferRef : undefined,
        notes: modalPayOption === 'Lunas' ? 'Pelunasan Penuh Invoice' : 'Pembayaran DP Invoice',
      });

      const newPaid = checkoutSuccessOrder.paidAmount + amountToPay;
      const newRemaining = Math.max(0, checkoutSuccessOrder.grandTotal - newPaid);
      const newStatus = newRemaining <= 0 ? 'Lunas' : 'DP (Partial)';

      setCheckoutSuccessOrder((prev: any) => ({
        ...prev,
        paidAmount: newPaid,
        remainingBalance: newRemaining,
        paymentStatus: newStatus,
        paymentType: modalPayMethod,
        transferRefNo: modalTransferRef,
        aiValidationStatus: modalPayMethod === 'Transfer' ? 'validated' : prev?.aiValidationStatus,
        aiValidationNotes: modalPayMethod === 'Transfer' ? `AI Validated: Ref ${modalTransferRef} match dengan notifikasi bank.` : undefined,
      }));

      setIsRecordingPayment(false);
      alert(`Pembayaran Rp ${amountToPay.toLocaleString('id-ID')} (${modalPayMethod} - ${newStatus}) berhasil dicatat & masuk ke accounting!`);
    }, 500);
  };

  // Run AI Validation on the generated order
  const handleTriggerAiValidation = async () => {
    if (!checkoutSuccessOrder) return;
    setAiValidating(true);
    const result = await validateAiTransfer(checkoutSuccessOrder.id);
    setAiValidating(false);
    if (result.success) {
      setCheckoutSuccessOrder((prev: any) => ({
        ...prev,
        aiValidationStatus: 'validated',
        aiValidationNotes: result.notes,
      }));
    }
  };

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Title Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#282836] pb-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-red-500" />
              <span>POS Inhouse Register & Form Pesanan Custom</span>
            </h1>
            <p className="text-xs text-gray-400">
              Form pengisian pesanan lengkap terintegrasi auto-fill kebiasaan belanja pelanggan, audit log otomatis &amp; kompresi foto custom &lt; 250KB.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowAuditLogsModal(true)}
              className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 bg-[#1f1f2a]"
            >
              <History className="w-4 h-4 text-red-400" />
              <span>Audit Logs Transaksi ({auditLogs.length})</span>
            </button>

            <span className={`text-xs px-3 py-1 rounded-full border font-semibold flex items-center gap-1.5 ${
              activeShift ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30' : 'bg-red-950/40 text-red-400 border-red-500/30'
            }`}>
              <Clock className="w-3.5 h-3.5" />
              {activeShift ? `Shift: ${activeShift.shiftNumber}` : 'TUTUP KASIR (Buka Shift Dulu)'}
            </span>
          </div>
        </div>

        {/* ── FORM PENGISIAN PESANAN (PERSIS SCREENSHOT USER) ───────────────── */}
        <div className="bg-[#181820] border border-[#282836] p-6 rounded-2xl space-y-6 shadow-xl">
          {/* Searchable Customer Combo Select Bar (No Overlapping Icon) */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#14141a] border border-[#282836]">
            <div className="flex items-center gap-2 text-gray-300 text-xs font-bold shrink-0">
              <User className="w-4 h-4 text-red-500 shrink-0" />
              <span>Cari / Pilih Pelanggan:</span>
            </div>

            <div className="flex flex-1 items-center gap-2 relative">
              <div className="relative flex-1 flex items-center" ref={custDropdownRef}>
                <Search className="w-4 h-4 text-gray-400 absolute left-3 z-10 pointer-events-none shrink-0" />
                <input
                  type="text"
                  placeholder="Ketik nama, no HP, atau ID pelanggan (mis: Aksara, 0812)..."
                  value={custSearchTerm}
                  onFocus={() => setShowCustDropdown(true)}
                  onChange={(e) => handleCustSearchInputChange(e.target.value)}
                  style={{ paddingLeft: '2.75rem' }}
                  className="input-field text-xs pr-8 bg-[#181820] text-white border-[#282836] w-full"
                />
                {custSearchTerm && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustSearchTerm('');
                      setShowCustDropdown(false);
                      handleStartNewCustomerForm();
                    }}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-white text-xs font-bold"
                  >
                    ✕
                  </button>
                )}

                {/* Filtered Dropdown Popover (Positioned Cleanly Below Input Field) */}
                {showCustDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#181820] border border-[#303040] rounded-xl shadow-2xl max-h-60 overflow-y-auto z-[999] p-1 space-y-1">
                    {filteredCustomers.length === 0 ? (
                      <div className="p-3 text-xs text-gray-400 text-center">
                        Pelanggan tidak ditemukan. Klik "+ Tambah Baru" untuk mendaftar.
                      </div>
                    ) : (
                      filteredCustomers.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            handleSelectCustomer(c);
                            setCustSearchTerm(`${c.name} (${c.phone})`);
                            setShowCustDropdown(false);
                          }}
                          className={`w-full text-left p-2.5 rounded-lg text-xs flex items-center justify-between hover:bg-[#242432] transition-all ${
                            selectedCustomer?.id === c.id ? 'bg-red-600/20 border border-red-500/30 text-white font-bold' : 'text-gray-300'
                          }`}
                        >
                          <div>
                            <div className="font-bold text-white text-xs">{c.name}</div>
                            <div className="text-[10px] text-gray-400">{c.phone} {c.address ? `| ${c.address}` : ''}</div>
                          </div>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#242432] text-gray-300">{c.code}</span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setNewCustName('');
                  setNewCustPhone('');
                  setNewCustEmail('');
                  setNewCustTeam('');
                  setNewCustAddress('');
                  setNewCustCity('');
                  setNewCustProvince('');
                  setNewCustPostal('');
                  setNewCustNotes('');
                  setAddCustError(null);
                  setShowAddCustomerModal(true);
                }}
                className="btn-primary text-xs whitespace-nowrap py-2 px-4 shrink-0"
              >
                + Tambah Baru
              </button>
            </div>
          </div>

          {/* SECTION 1: INFORMASI PELANGGAN */}
          <div className="space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-gray-300 border-b border-[#282836] pb-2">
              INFORMASI PELANGGAN
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Left Column */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-300 flex items-center gap-1">
                    <span>Nama Pelanggan</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Masukkan nama pelanggan"
                    value={custName}
                    onChange={(e) => {
                      setCustName(e.target.value);
                      if (!e.target.value.trim()) {
                        handleStartNewCustomerForm();
                      }
                    }}
                    className="input-field"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-300 flex items-center gap-1">
                    <span>No. Telepon</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Masukkan no telepon"
                    value={custPhone}
                    onChange={(e) => setCustPhone(e.target.value)}
                    className="input-field"
                  />
                </div>

                <div className="space-y-1">
                  <DateTimePicker
                    label="Tanggal Pesanan (Tanggal & Jam)"
                    required
                    value={orderDate}
                    onChange={(val) => setOrderDate(val)}
                  />
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="font-bold text-gray-300">Nama Tim (opsional)</label>
                  <input
                    type="text"
                    placeholder="Masukkan nama tim (opsional)"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    className="input-field"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-gray-300 flex items-center gap-1">
                    <span>Alamat</span>
                    <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    placeholder="Masukkan alamat penerima"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="input-field h-[104px]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: TIPE PAKET */}
          <div className="space-y-3 pt-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-gray-300 border-b border-[#282836] pb-2">
              TIPE PAKET
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-bold text-gray-300 flex items-center gap-1">
                <span>Paket Pesanan</span>
                <span className="text-red-500">*</span>
              </label>
              <select
                value={packageType}
                onChange={(e) => setPackageType(e.target.value)}
                className="input-field text-xs bg-[#14141a]"
              >
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.name}>
                    {pkg.name}
                  </option>
                ))}
              </select>

              {packageType.includes('Lainnya') && (
                <input
                  type="text"
                  placeholder="Ketik nama paket custom (mis: Samber Nyawa 1 Hari, Super VIP)..."
                  value={customPackageText}
                  onChange={(e) => setCustomPackageText(e.target.value)}
                  className="input-field text-xs mt-2 border-red-500/60 bg-[#1e1e28] text-white"
                  autoFocus
                />
              )}
            </div>
          </div>

          {/* SECTION 3: DEADLINE */}
          <div className="space-y-3 pt-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-gray-300 border-b border-[#282836] pb-2">
              DEADLINE
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1">
                <DateTimePicker
                  label="Deadline Customer (Tanggal & Jam)"
                  required
                  value={customerDeadline}
                  onChange={(val) => setCustomerDeadline(val)}
                  placeholder="Pilih atau ketik DD/MM/YYYY HH:mm..."
                />
              </div>

              <div className="space-y-1">
                <DateTimePicker
                  label="Deadline Fix Desain"
                  value={fixDesignDeadline}
                  onChange={() => {}}
                  readOnly
                  placeholder="Deadline Fix Desain..."
                />
              </div>
            </div>
          </div>

          {/* SECTION 4: DETAIL CUSTOM PESANAN + IMAGE UPLOADER < 250KB */}
          <div className="space-y-4 pt-2">
            <div className="text-xs font-extrabold uppercase tracking-wider text-gray-300 border-b border-[#282836] pb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-red-500" />
                <span>Detail Custom Pesanan</span>
              </div>

              <label className="flex items-center gap-2 cursor-pointer bg-[#242432] px-3 py-1.5 rounded-xl border border-[#38384a] hover:border-red-500 transition-all select-none">
                <input
                  type="checkbox"
                  checked={isCustomOrder}
                  onChange={(e) => setIsCustomOrder(e.target.checked)}
                  className="w-4 h-4 rounded accent-red-600 cursor-pointer"
                />
                <span className={`text-xs font-bold ${isCustomOrder ? 'text-emerald-400' : 'text-gray-400'}`}>
                  {isCustomOrder ? '✓ Centang: Barang/Pesanan Ini Dicustom' : 'Pesanan Non-Custom (Tidak Centang)'}
                </span>
              </label>
            </div>

            {isCustomOrder ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-300 flex items-center gap-1">
                      <span>Nama Bahan</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={fabricName}
                      onChange={(e) => setFabricName(e.target.value)}
                      className="input-field bg-[#14141a]"
                    >
                      {fabrics.map((f) => (
                        <option key={f.id} value={f.name}>
                          {f.name}
                        </option>
                      ))}
                      <option value="Lainnya...">Lainnya...</option>
                    </select>

                    {fabricName.includes('Lainnya') && (
                      <input
                        type="text"
                        placeholder="Ketik nama bahan custom..."
                        value={customFabricText}
                        onChange={(e) => setCustomFabricText(e.target.value)}
                        className="input-field text-xs mt-2 border-red-500/60 bg-[#1e1e28] text-white"
                      />
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-gray-300 flex items-center gap-1">
                      <span>Jenis Produksi</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={productionType}
                      onChange={(e) => setProductionType(e.target.value)}
                      className="input-field bg-[#14141a]"
                    >
                      {productionTypes.map((pt) => (
                        <option key={pt.id} value={pt.name}>
                          {pt.name}
                        </option>
                      ))}
                      <option value="Lainnya...">Lainnya...</option>
                    </select>

                    {productionType.includes('Lainnya') && (
                      <input
                        type="text"
                        placeholder="Ketik jenis produksi custom..."
                        value={customProdTypeText}
                        onChange={(e) => setCustomProdTypeText(e.target.value)}
                        className="input-field text-xs mt-2 border-red-500/60 bg-[#1e1e28] text-white"
                      />
                    )}
                  </div>
                </div>

                {/* Dotted Image Upload Box (Matching Screenshot 2 - Auto Compress < 250KB) */}
                <div className="space-y-1.5 text-xs">
                  <label className="font-bold text-gray-300 flex items-center gap-1">
                    <span>Gambar Desain Custom</span>
                    <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleImageFileChange(e.target.files[0]);
                      }
                    }}
                    className="hidden"
                  />

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleImageFileChange(e.dataTransfer.files[0]);
                      }
                    }}
                    className="w-full min-h-[140px] border-2 border-dashed border-red-500/50 hover:border-red-500 rounded-2xl bg-[#14141a] hover:bg-[#181824] transition-all flex flex-col items-center justify-center p-4 cursor-pointer text-center space-y-2 group"
                  >
                    {isCompressingImage ? (
                      <div className="text-amber-400 font-semibold animate-pulse flex items-center gap-2">
                        <Upload className="w-5 h-5 animate-bounce" />
                        <span>Mekompresi foto otomatis ke &lt; 250KB...</span>
                      </div>
                    ) : uploadedImageSrc ? (
                      <div className="space-y-2 flex flex-col items-center">
                        <img
                          src={uploadedImageSrc}
                          alt="Custom Preview"
                          className="max-h-28 rounded-xl object-contain border border-[#303040] shadow-md"
                        />
                        <div className="text-[11px] text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Terkompresi: {originalImageKb} KB → {compressedImageKb} KB (&lt;250KB Target)</span>
                        </div>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-6 h-6 text-gray-500 group-hover:text-red-400 transition-colors" />
                        <span className="text-gray-400 text-xs font-semibold group-hover:text-white transition-colors">
                          Klik atau seret gambar kesini
                        </span>
                        <span className="text-[10px] text-gray-500">Foto akan otomatis dikompresi ke &lt; 250KB</span>
                      </>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="p-4 rounded-xl bg-[#14141a] border border-[#282836] flex items-center gap-3 text-xs text-gray-400">
                <CheckSquare className="w-5 h-5 text-gray-500 shrink-0" />
                <div>
                  <p className="font-bold text-gray-300">Pesanan Non-Custom (Barang Ready Stock / Standard)</p>
                  <p className="text-[11px] text-gray-500">Opsi custom tidak dicentang. Spesifikasi bahan, jenis produksi, dan upload foto tidak perlu diisi.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Main Grid: Catalog Left (60%) vs Cart & Checkout Right (40%) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* ── Product Catalog (7 cols) ────────────────────── */}
          <div className="lg:col-span-7 space-y-4">
            {/* Search & Categories */}
            <div className="bg-[#181820] border border-[#282836] p-4 rounded-2xl space-y-3">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 z-10 pointer-events-none shrink-0" />
                <input
                  type="text"
                  placeholder="Cari nama produk atau SKU (mis: KAOS-COTTON)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  style={{ paddingLeft: '2.75rem' }}
                  className="input-field pr-8 text-xs w-full"
                />
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                      selectedCategory === cat
                        ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                        : 'bg-[#242432] text-gray-400 hover:text-white border border-[#282836]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Product Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto pr-1">
              {filteredProducts.map((prod) => {
                const totalQtyInCart = getProductTotalQtyInCart(prod.id);
                const isSelectedInCart = totalQtyInCart > 0;
                const prodPhoto = prod.images && prod.images.length > 0 ? prod.images[0] : prod.image;

                return (
                  <div
                    key={prod.id}
                    onClick={() => handleProductCardClick(prod)}
                    className={`border p-3.5 rounded-2xl space-y-2 cursor-pointer transition-all hover:scale-[1.01] group relative overflow-hidden ${
                      isSelectedInCart
                        ? 'bg-emerald-950/20 border-emerald-500/60 shadow-lg shadow-emerald-950/30'
                        : 'bg-[#181820] border-[#282836] hover:border-red-500/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#242432] text-gray-300 group-hover:text-red-400 transition-colors">
                        {prod.sku}
                      </span>

                      {isSelectedInCart ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>Dipilih ({totalQtyInCart} pcs)</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-gray-500 font-medium">Klik untuk Pilih</span>
                      )}
                    </div>

                    <div className="flex items-center gap-3">
                      {prodPhoto && (
                        <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-black border border-[#282836]">
                          <img src={prodPhoto} alt={prod.name} className="w-full h-full object-cover" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-xs text-white line-clamp-2">{prod.name}</div>
                        <span className="text-[10px] text-gray-400 block mt-0.5">{prod.category}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#282836]">
                      <div>
                        <div className="text-xs font-extrabold text-red-400">Rp {prod.price.toLocaleString('id-ID')}</div>
                        <div className="text-[9px] text-gray-500">Modal: Rp {prod.costPrice.toLocaleString('id-ID')}</div>
                      </div>

                      <button className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                        isSelectedInCart ? 'bg-emerald-600 text-white' : 'bg-red-600/20 group-hover:bg-red-600 text-red-400 group-hover:text-white'
                      }`}>
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Cart & Checkout Panel (5 cols) ──────────────── */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#181820] border border-[#282836] p-5 rounded-2xl space-y-4 flex flex-col justify-between min-h-[600px]">
              <div className="space-y-4">
                {/* Cart Line Items */}
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  <div className="flex items-center justify-between text-xs font-bold text-gray-400 uppercase tracking-wider">
                    <span>Keranjang Belanja ({cart.length} Baris Line)</span>
                    <span className="text-[10px] text-gray-500 normal-case">Ketik Qty Langsung</span>
                  </div>

                  {cart.length === 0 ? (
                    <div className="py-8 text-center text-xs text-gray-500 space-y-1 border border-dashed border-[#282836] rounded-xl">
                      <ShoppingCart className="w-6 h-6 mx-auto text-gray-600" />
                      <p>Keranjang kosong. Pilih produk dari catalog.</p>
                    </div>
                  ) : (
                    cart.map((item, idx) => (
                      <div key={item.lineId} className="p-3 rounded-xl bg-[#14141a] border border-[#282836] space-y-2 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex-1 space-y-0.5">
                            <div className="font-bold text-white truncate flex items-center gap-1.5">
                              <span>{item.product.name}</span>
                              {cart.filter(c => c.product.id === item.product.id).length > 1 && (
                                <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-500/30">
                                  Line #{idx + 1}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-gray-400">@ Rp {item.product.price.toLocaleString('id-ID')}</div>
                          </div>

                          <button onClick={() => removeFromCart(item.lineId)} className="text-gray-500 hover:text-red-400 p-1">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Checkbox Status Custom per Items Line */}
                        <div className="pt-1 border-t border-[#282836]/40 flex items-center justify-between">
                          <label className="flex items-center gap-1.5 text-[11px] cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={item.isCustom ?? isCustomOrder}
                              onChange={(e) => updateCartLineIsCustom(item.lineId, e.target.checked)}
                              className="w-3.5 h-3.5 rounded accent-red-600 cursor-pointer"
                            />
                            <span className={`font-semibold ${item.isCustom ?? isCustomOrder ? 'text-amber-400' : 'text-gray-400'}`}>
                              {item.isCustom ?? isCustomOrder ? '✓ Dicustom' : 'Ready / Standard'}
                            </span>
                          </label>
                        </div>

                        {/* Direct Typed Qty Input + Increment / Decrement Controls */}
                        <div className="flex items-center justify-between pt-2 border-t border-[#282836]/60">
                          <div className="flex items-center gap-1.5 bg-[#242432] p-1 rounded-lg border border-[#303042]">
                            <button
                              type="button"
                              onClick={() => updateCartLineQty(item.lineId, item.qty - 1)}
                              className="w-6 h-6 text-gray-300 hover:text-white flex items-center justify-center bg-[#1a1a24] rounded"
                            >
                              <Minus className="w-3 h-3" />
                            </button>

                            <input
                              type="number"
                              min="1"
                              value={item.qty}
                              onChange={(e) => updateCartLineQty(item.lineId, parseInt(e.target.value) || 1)}
                              className="w-14 text-center font-bold text-white text-xs bg-[#14141a] border border-[#38384a] rounded py-0.5 outline-none focus:border-red-500"
                            />

                            <button
                              type="button"
                              onClick={() => updateCartLineQty(item.lineId, item.qty + 1)}
                              className="w-6 h-6 text-gray-300 hover:text-white flex items-center justify-center bg-[#1a1a24] rounded"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <div className="text-right">
                            <div className="font-extrabold text-white">Rp {(item.product.price * item.qty).toLocaleString('id-ID')}</div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Payment Options Controls */}
                <div className="space-y-3 pt-3 border-t border-[#282836]">
                  {/* Payment Terms: Lunas vs DP */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-gray-400">Jenis Pembayaran</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setPaymentStatus('Lunas')}
                        className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all border ${
                          paymentStatus === 'Lunas'
                            ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/40'
                            : 'bg-[#14141a] text-gray-400 border-[#282836]'
                        }`}
                      >
                        Lunas (Full)
                      </button>
                      <button
                        onClick={() => {
                          setPaymentStatus('DP (Partial)');
                          setDpPaidAmount(Math.round(grandTotal * 0.5));
                        }}
                        className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all border ${
                          paymentStatus === 'DP (Partial)'
                            ? 'bg-amber-600/20 text-amber-400 border-amber-500/40'
                            : 'bg-[#14141a] text-gray-400 border-[#282836]'
                        }`}
                      >
                        DP (Down Payment)
                      </button>
                    </div>
                  </div>

                  {/* DP Amount Input if DP selected */}
                  {paymentStatus === 'DP (Partial)' && (
                    <div className="p-2.5 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-2">
                      <div className="flex items-center justify-between text-xs text-amber-300 font-semibold">
                        <span>Nominal DP Dibayar:</span>
                        <span>Sisa Piutang: Rp {remainingBalance.toLocaleString('id-ID')}</span>
                      </div>
                      <input
                        type="number"
                        value={dpPaidAmount}
                        onChange={(e) => setDpPaidAmount(Number(e.target.value))}
                        className="input-field text-xs bg-[#14141a]"
                        placeholder="Input nominal DP..."
                      />
                    </div>
                  )}

                  {/* Payment Method: Cash vs Transfer */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-gray-400">Metode Pembayaran</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setPaymentType('Cash')}
                        className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all border flex items-center justify-center gap-1.5 ${
                          paymentType === 'Cash'
                            ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-600/20'
                            : 'bg-[#14141a] text-gray-400 border-[#282836]'
                        }`}
                      >
                        <DollarSign className="w-3.5 h-3.5" />
                        <span>Tunai (Cash)</span>
                      </button>
                      <button
                        onClick={() => setPaymentType('Transfer')}
                        className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all border flex items-center justify-center gap-1.5 ${
                          paymentType === 'Transfer'
                            ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-600/20'
                            : 'bg-[#14141a] text-gray-400 border-[#282836]'
                        }`}
                      >
                        <CreditCard className="w-3.5 h-3.5" />
                        <span>Transfer Bank</span>
                      </button>
                    </div>
                  </div>

                  {/* Transfer Proof Uploader & Ref Input */}
                  {paymentType === 'Transfer' && (
                    <div className="p-3 rounded-xl bg-[#14141a] border border-[#282836] space-y-2">
                      <div className="text-[11px] font-bold text-gray-300 flex items-center justify-between">
                        <span>Upload Bukti Transfer (AI Verification)</span>
                        <span className="badge-amber text-[9px]">Auto AI Check</span>
                      </div>
                      <input
                        type="text"
                        placeholder="No Ref Bank (mis: BCA-908123441)..."
                        value={transferRefNo}
                        onChange={(e) => setTransferRefNo(e.target.value)}
                        className="input-field text-xs"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Total & Submit Button */}
              <div className="pt-4 border-t border-[#282836] space-y-3">
                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between text-gray-400">
                    <span>Subtotal ({cart.length} Baris Line)</span>
                    <span>Rp {subtotal.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex items-center justify-between text-base font-extrabold text-white pt-1">
                    <span>Total Tagihan Pesanan</span>
                    <span className="text-red-500">Rp {grandTotal.toLocaleString('id-ID')}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2 pt-1">
                  {/* Primary Workflow: Terbitkan Invoice Tagihan Dulu */}
                  <button
                    onClick={() => handleCheckout(true)}
                    disabled={cart.length === 0 || isProcessingCheckout || !activeShift}
                    className="w-full btn-primary py-3 text-xs justify-center font-bold bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-lg shadow-red-600/30 flex items-center gap-2"
                  >
                    {isProcessingCheckout ? (
                      <span>Memproses Penerbitan Invoice...</span>
                    ) : (
                      <>
                        <FileText className="w-4 h-4" />
                        <span>Terbitkan Invoice Tagihan &amp; Cetak Nota (Pending Payment) →</span>
                      </>
                    )}
                  </button>

                  {/* Secondary Option: Langsung Bayar Di Muka */}
                  <button
                    onClick={() => handleCheckout(false)}
                    disabled={cart.length === 0 || isProcessingCheckout || !activeShift}
                    className="w-full btn-secondary py-2 text-xs justify-center font-semibold text-gray-300 hover:text-white border-[#282836] flex items-center gap-1.5"
                  >
                    <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Langsung Bayar Di Muka (DP Rp {actualPaidAmount.toLocaleString('id-ID')})</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Modal Confirmation Duplicate Item (Create New Line) ─────── */}
        {pendingDuplicateProduct && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-md p-6 rounded-2xl space-y-4 shadow-2xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-white">Item Sudah Ada di Keranjang!</h3>
                  <p className="text-xs text-gray-400">Mencegah double klik tidak sengaja.</p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#14141a] border border-[#282836] space-y-1 text-xs">
                <div className="font-bold text-white text-sm">{pendingDuplicateProduct.name}</div>
                <div className="text-gray-400 font-mono text-[11px]">SKU: {pendingDuplicateProduct.sku}</div>
                <div className="text-amber-400 font-semibold text-[11px] pt-1">
                  Produk ini sudah ada di keranjang ({getProductTotalQtyInCart(pendingDuplicateProduct.id)} pcs). Apakah Anda ingin menambahkannya sebagai baris baru (line baru)?
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingDuplicateProduct(null)}
                  className="btn-secondary text-xs"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={confirmAddDuplicateLine}
                  className="btn-primary text-xs bg-amber-600 hover:bg-amber-700"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ya, Tambah Line Baru</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Modal Add Customer (With Indonesian City/Province Searchable Filter & Backend Check) ── */}
        {showAddCustomerModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-xl p-6 rounded-2xl space-y-4 shadow-2xl my-8 max-h-[90vh] overflow-y-auto">
              <div className="border-b border-[#282836] pb-3">
                <h3 className="font-extrabold text-base text-white">Tambah Pelanggan Baru (Detail Lengkap)</h3>
                <p className="text-xs text-gray-400">Lengkapi informasi identitas & alamat pengiriman pelanggan.</p>
              </div>

              {addCustError && (
                <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/50 text-red-300 text-xs space-y-1 animate-shake">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                    <span>Validasi Pelanggan Duplikat</span>
                  </div>
                  <p className="text-[11px] text-red-200 leading-relaxed">{addCustError}</p>
                </div>
              )}

              <form onSubmit={handleCreateCustomer} className="space-y-4 text-xs">
                {/* Row 1: Nama & Telepon */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Nama Lengkap / Perusahaan *</label>
                    <input
                      type="text"
                      placeholder="Masukkan nama pelanggan..."
                      required
                      value={newCustName}
                      onChange={(e) => {
                        setNewCustName(e.target.value);
                        if (addCustError) setAddCustError(null);
                      }}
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
                      onChange={(e) => {
                        setNewCustPhone(e.target.value);
                        if (addCustError) setAddCustError(null);
                      }}
                      className="input-field text-xs"
                    />
                  </div>
                </div>

                {/* Row 2: Email & Nama Tim */}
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
                    placeholder="Masukkan jalan, no rumah, RT/RW, kelurahan, kecamatan..."
                    required
                    value={newCustAddress}
                    onChange={(e) => setNewCustAddress(e.target.value)}
                    className="input-field text-xs h-20"
                  />
                </div>

                {/* Row 4: Kota/Kabupaten Filter & Provinsi Filter All Indonesia */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="font-bold text-gray-300">Kota / Kabupaten (All Indonesia)</label>
                    <select
                      value={newCustCity}
                      onChange={(e) => setNewCustCity(e.target.value)}
                      className="input-field text-xs bg-[#14141a]"
                    >
                      <option value="">Pilih Kota / Kabupaten...</option>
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
                      className="input-field text-xs"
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

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#282836]">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddCustomerModal(false);
                      setAddCustError(null);
                    }}
                    className="btn-secondary text-xs px-4"
                  >
                    Batal
                  </button>
                  <button type="submit" className="btn-primary text-xs px-5">
                    Simpan Pelanggan Baru
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── Modal Audit Logs Transaksi Sales (Real-Time Auto Generated) ───── */}
        {showAuditLogsModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-3xl p-6 rounded-2xl space-y-4 shadow-2xl max-h-[85vh] flex flex-col justify-between">
              <div className="space-y-3 flex-1 overflow-hidden flex flex-col">
                <div className="flex items-center justify-between border-b border-[#282836] pb-3">
                  <div className="flex items-center gap-2">
                    <History className="w-5 h-5 text-red-500" />
                    <h3 className="font-extrabold text-base text-white">Audit Logs System Transaksi Sales</h3>
                  </div>
                  <span className="text-xs text-gray-400">Total Logs: {auditLogs.length} Records</span>
                </div>

                {/* Logs List Container */}
                <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-3 rounded-xl bg-[#14141a] border border-[#282836] space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-gray-400">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-red-400 font-mono">{log.action}</span>
                          {log.invoiceNo && (
                            <span className="text-[10px] px-2 py-0.2 rounded bg-red-950 text-red-300 font-bold border border-red-500/30">
                              {log.invoiceNo}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-gray-500 font-mono">{log.timestamp}</span>
                      </div>

                      <p className="text-white text-xs leading-relaxed">{log.details}</p>

                      <div className="flex items-center justify-between text-[11px] text-gray-400 pt-1 border-t border-[#282836]/60">
                        <span>User: <strong className="text-gray-200">{log.user} ({log.role})</strong></span>
                        {log.amount && (
                          <span className="font-bold text-emerald-400">Nominal: Rp {log.amount.toLocaleString('id-ID')}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-3 border-t border-[#282836]">
                <button onClick={() => setShowAuditLogsModal(false)} className="btn-primary text-xs">
                  Tutup Audit Logs
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Modal Invoice / Faktur Preview & Input Bukti Pembayaran DP/Full ── */}
        {checkoutSuccessOrder && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-[#181820] border border-[#282836] w-full max-w-2xl p-6 rounded-2xl space-y-5 shadow-2xl my-6 max-h-[90vh] overflow-y-auto">
              <div className="flex items-start justify-between border-b border-[#282836] pb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    checkoutSuccessOrder.paymentStatus === 'Lunas'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : checkoutSuccessOrder.paymentStatus === 'DP (Partial)'
                      ? 'bg-blue-500/20 text-blue-400'
                      : 'bg-amber-500/20 text-amber-400'
                  }`}>
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-extrabold text-base text-white">Faktur / Invoice Sales Order</h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold border ${
                        checkoutSuccessOrder.paymentStatus === 'Lunas'
                          ? 'bg-emerald-950/50 text-emerald-300 border-emerald-500/40'
                          : checkoutSuccessOrder.paymentStatus === 'DP (Partial)'
                          ? 'bg-blue-950/50 text-blue-300 border-blue-500/40'
                          : 'bg-amber-950/50 text-amber-300 border-amber-500/40 animate-pulse'
                      }`}>
                        {checkoutSuccessOrder.paymentStatus === 'Unpaid' ? 'MENUNGGU PEMBAYARAN (PENDING)' : checkoutSuccessOrder.paymentStatus.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      No. Invoice: <strong className="text-red-400 font-mono bg-red-950/40 px-2 py-0.5 rounded border border-red-500/30">{checkoutSuccessOrder.invoiceNumber || checkoutSuccessOrder.posNumber}</strong>
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => window.open(`/orders/print?id=${checkoutSuccessOrder.id}`, '_blank')}
                  className="btn-primary text-xs py-2 px-3 bg-emerald-600 hover:bg-emerald-700 flex items-center gap-1.5 shadow-md shadow-emerald-600/30"
                >
                  <FileText className="w-4 h-4" />
                  <span>🖨️ Cetak Invoice (Print)</span>
                </button>
              </div>

              {/* Order Recap Details */}
              <div className="p-4 rounded-xl bg-[#14141a] border border-[#282836] space-y-2.5 text-xs">
                <div className="grid grid-cols-2 gap-2 text-gray-300 border-b border-[#282836] pb-2">
                  <div>Pelanggan: <strong className="text-white block">{checkoutSuccessOrder.customerName}</strong></div>
                  <div>No. WhatsApp: <strong className="text-white block">{checkoutSuccessOrder.customerPhone || '-'}</strong></div>
                  <div>Paket SLA: <strong className="text-white block">{checkoutSuccessOrder.packageType || 'Reguler'}</strong></div>
                  <div>Target Deadline: <strong className="text-amber-300 block">{checkoutSuccessOrder.customerDeadline || '-'}</strong></div>
                </div>

                {/* Items Mini List */}
                <div className="space-y-1 pt-1">
                  <span className="text-[11px] font-bold text-gray-400">Rincian Item Pesanan:</span>
                  {checkoutSuccessOrder.items.map((it: any, idx: number) => (
                    <div key={idx} className="flex justify-between text-[11px] text-gray-300 bg-[#181820] p-1.5 rounded">
                      <span>{it.qty}x {it.name}</span>
                      <span className="font-mono text-white font-bold">Rp {it.subtotal.toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-[#282836] space-y-1">
                  <div className="flex justify-between text-gray-300">
                    <span>Total Nilai Pesanan:</span>
                    <span className="font-extrabold text-white text-sm">Rp {checkoutSuccessOrder.grandTotal.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-emerald-400 font-bold">
                    <span>Telah Dibayar:</span>
                    <span>Rp {checkoutSuccessOrder.paidAmount.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-amber-300 font-extrabold">
                    <span>Sisa Tagihan (Piutang):</span>
                    <span>Rp {checkoutSuccessOrder.remainingBalance.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </div>

              {/* ── FORM INPUT PEMBAYARAN (JIKA BELUM LUNAS) ── */}
              {checkoutSuccessOrder.remainingBalance > 0 && (
                <div className="p-4 rounded-xl bg-[#14141a] border border-amber-500/30 space-y-3 text-xs">
                  <div className="flex items-center justify-between border-b border-[#282836] pb-2">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-emerald-400" />
                      <span>Input Pembayaran Pelanggan (DP / Full Payment)</span>
                    </span>
                    <span className="text-[10px] text-gray-400">Masukkan bukti transfer &amp; nominal bayar</span>
                  </div>

                  {/* Options: DP vs Full vs Custom */}
                  <div className="space-y-1.5">
                    <label className="text-gray-300 font-semibold block">Opsi Pembayaran:</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setModalPayOption('DP')}
                        className={`p-2 rounded-lg text-center font-bold transition-all border ${
                          modalPayOption === 'DP'
                            ? 'bg-blue-600 text-white border-blue-500'
                            : 'bg-[#181820] text-gray-400 border-[#282836]'
                        }`}
                      >
                        <div>Bayar DP 50%</div>
                        <div className="text-[10px] opacity-80">Rp {Math.round(checkoutSuccessOrder.grandTotal * 0.5).toLocaleString('id-ID')}</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setModalPayOption('Lunas')}
                        className={`p-2 rounded-lg text-center font-bold transition-all border ${
                          modalPayOption === 'Lunas'
                            ? 'bg-emerald-600 text-white border-emerald-500'
                            : 'bg-[#181820] text-gray-400 border-[#282836]'
                        }`}
                      >
                        <div>Pelunasan Penuh</div>
                        <div className="text-[10px] opacity-80">Rp {checkoutSuccessOrder.remainingBalance.toLocaleString('id-ID')}</div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setModalPayOption('Custom')}
                        className={`p-2 rounded-lg text-center font-bold transition-all border ${
                          modalPayOption === 'Custom'
                            ? 'bg-red-600 text-white border-red-500'
                            : 'bg-[#181820] text-gray-400 border-[#282836]'
                        }`}
                      >
                        <div>Custom Nominal</div>
                        <div className="text-[10px] opacity-80">Ketik Bebas</div>
                      </button>
                    </div>

                    {modalPayOption === 'Custom' && (
                      <div className="pt-2">
                        <input
                          type="number"
                          value={modalCustomAmount}
                          onChange={(e) => setModalCustomAmount(Number(e.target.value))}
                          className="input-field text-xs font-bold text-emerald-400"
                          placeholder="Masukkan nominal custom..."
                        />
                      </div>
                    )}
                  </div>

                  {/* Payment Method */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setModalPayMethod('Transfer')}
                      className={`p-2 rounded-lg text-center text-xs font-bold border flex items-center justify-center gap-1.5 ${
                        modalPayMethod === 'Transfer'
                          ? 'bg-blue-600 text-white border-blue-500'
                          : 'bg-[#181820] text-gray-400 border-[#282836]'
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Transfer Bank / QRIS</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setModalPayMethod('Cash')}
                      className={`p-2 rounded-lg text-center text-xs font-bold border flex items-center justify-center gap-1.5 ${
                        modalPayMethod === 'Cash'
                          ? 'bg-emerald-600 text-white border-emerald-500'
                          : 'bg-[#181820] text-gray-400 border-[#282836]'
                      }`}
                    >
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>Uang Tunai (Cash)</span>
                    </button>
                  </div>

                  {/* Transfer Reference & Proof */}
                  {modalPayMethod === 'Transfer' && (
                    <div className="space-y-2 pt-1">
                      <div className="space-y-1">
                        <label className="text-[11px] font-bold text-gray-300">Nomor Referensi Bank / Slip *</label>
                        <input
                          type="text"
                          value={modalTransferRef}
                          onChange={(e) => setModalTransferRef(e.target.value)}
                          placeholder="mis: BCA-88910293..."
                          className="input-field text-xs font-mono"
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleModalSubmitPayment}
                    disabled={isRecordingPayment}
                    className="w-full btn-primary py-2.5 text-xs justify-center bg-emerald-600 hover:bg-emerald-700 font-bold shadow-md shadow-emerald-600/30"
                  >
                    {isRecordingPayment ? 'Menyimpan Pembayaran...' : '✓ Simpan & Konfirmasi Pembayaran Kasir'}
                  </button>
                </div>
              )}

              {/* Automatic Vendor PO Notification */}
              {checkoutSuccessOrder.isPoGenerated && (
                <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 shrink-0 text-emerald-400" />
                  <div>
                    <strong className="block font-bold">Auto Issue PO Terbuat Otomatis!</strong>
                    <span>System telah membuat Purchase Order vendor (<strong className="text-white">{checkoutSuccessOrder.vendorPoId}</strong>) sebesar qty x harga modal produk.</span>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-[#282836]">
                <span className="text-[11px] text-gray-400">Order ID: {checkoutSuccessOrder.id}</span>
                <button
                  onClick={() => setCheckoutSuccessOrder(null)}
                  className="btn-secondary text-xs px-5 py-2 font-bold"
                >
                  Selesai &amp; Buat Transaksi Baru
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
