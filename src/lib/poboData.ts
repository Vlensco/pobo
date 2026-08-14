export interface Product {
  id: string;
  sku: string;
  name: string;
  price: number;
  costPrice: number; // Modal price for Auto PO
  stock: number;
  category: string;
  image?: string;
  images?: string[];
}

export interface Customer {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city?: string;
  province?: string;
  postalCode?: string;
  notes?: string;
  teamName?: string;
  preferredPackage?: string;
  preferredFabric?: string;
  preferredProductionType?: string;
  usualItems?: {
    productId: string;
    productName: string;
    sku: string;
    qty: number;
    unitPrice: number;
  }[];
  totalSpent: number;
  transactionCount: number;
  loyaltyPoints: number;
  loyaltyTier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  piutangBalance: number;
}

export interface MasterFabric {
  id: string;
  name: string;
  description: string;
  code?: string;
  defaultCostPerKg?: number;
  defaultGsm?: number;
  availableColors?: string[];
}

export interface MasterPackage {
  id: string;
  name: string;
  durationLabel: string;
  slaDays: number;
}

export interface MasterProductionType {
  id: string;
  name: string;
  description: string;
}

export interface POSOrderItem {
  id: string;
  productId?: string;
  sku?: string;
  name: string;
  qty: number;
  unitPrice: number;
  subtotal: number;
  costPrice: number;
}

export type OrderWorkflowStage = 'Sales' | 'Desain' | 'Produksi' | 'QC' | 'Selesai';

export interface StageAssignment {
  stage: OrderWorkflowStage;
  assignedTo?: string;
  assignedRole?: string;
  assignedAt?: string;
  completedAt?: string;
  status: 'pending' | 'in_progress' | 'completed';
  notes?: string;
}

export interface DesignDeliverables {
  mockupUrl?: string;
  mockupName?: string;
  printFileUrl?: string;
  printFileName?: string;
  printFileDpi?: number;
  polaFileUrl?: string;
  polaFileName?: string;
  notes?: string;
  uploadedAt?: string;
  designerName?: string;
  isValidated?: boolean;
}

export interface QCChecklist {
  stitchQuality: boolean;
  sizeAccuracy: boolean;
  printQuality: boolean;
  cleanlinessPackaging: boolean;
  notes?: string;
  inspectorName?: string;
  inspectedAt?: string;
  status: 'passed' | 'rejected' | 'pending';
}

export interface ChatMessage {
  id: string;
  roomId: string;
  senderName: string;
  senderRole: string;
  text: string;
  timestamp: string;
  attachmentUrl?: string;
  attachmentName?: string;
  isSystemEvent?: boolean;
}

export interface ProjectRoom {
  id: string;
  orderId: string;
  invoiceNumber: string;
  customerName: string;
  status: 'active' | 'archived';
  createdAt: string;
  lastMessageAt: string;
  members: {
    name: string;
    role: string;
    joinedAt: string;
  }[];
}

export interface POSOrder {
  id: string;
  posNumber: string;
  invoiceNumber: string;
  posType: 'inhouse' | 'mitra';
  customerName: string;
  customerPhone?: string;
  customerId?: string;
  teamName?: string;
  packageType?: string;
  customerDeadline?: string;
  fixDesignDeadline?: string;
  fabricName?: string;
  productionType?: string;
  compressedImageUrl?: string;
  originalImageSizeKb?: number;
  compressedImageSizeKb?: number;
  date: string;
  subtotal: number;
  discount: number;
  grandTotal: number;
  paidAmount: number;
  remainingBalance: number;
  overpaidAmount?: number;
  paymentStatus: 'Lunas' | 'DP (Partial)' | 'Unpaid';
  paymentType: 'Cash' | 'Transfer';
  transferProofUrl?: string;
  transferRefNo?: string;
  aiValidationStatus: 'validated' | 'pending_ai' | 'rejected';
  aiValidationNotes?: string;
  shiftId: string;
  cashierName: string;
  items: POSOrderItem[];
  isPoGenerated: boolean;
  vendorPoId?: string;
  currentStage?: OrderWorkflowStage;
  stageHistory?: StageAssignment[];
  designDeliverables?: DesignDeliverables;
  qcChecklist?: QCChecklist;
  projectRoomId?: string;
}

export interface Shift {
  id: string;
  shiftNumber: string;
  cashierId: string;
  cashierName: string;
  openedAt: string;
  closedAt?: string;
  startingCash: number;
  cashSalesTotal: number;
  transferSalesTotal: number;
  dpSalesTotal: number;
  expectedCash: number;
  actualCash?: number;
  difference?: number;
  status: 'open' | 'closed';
  notes?: string;
}

export interface DesignItem {
  id: string;
  productName: string;
  sku: string;
  salesQty: number;
  designerQty: number;
  isExtraSKU?: boolean;
  unitPrice: number;
}

export interface DesignOrder {
  id: string;
  orderNumber: string;
  source: 'Jubelio' | 'POS Inhouse' | 'POS Mitra';
  customerName: string;
  date: string;
  status: 'Pending Design' | 'Matched' | 'Mismatch Blocked' | 'Approved Production';
  items: DesignItem[];
  designFile?: string;
  uploadedAt?: string;
  mismatchReason?: string;
}

export interface VendorPOItem {
  id: string;
  itemType: 'product' | 'fabric' | 'custom';
  sourceRefId?: string;
  itemName: string;
  skuOrCode: string;
  category?: string;
  unit: string; // 'Kg', 'Roll', 'Meter', 'Pcs', 'Yard', 'Pack'
  qty: number;
  unitCost: number;
  subtotal: number;
  notes?: string;
}

export interface VendorPO {
  id: string;
  poNumber: string;
  poDate: string;
  dueDate?: string;
  vendorName: string;
  vendorPhone?: string;
  vendorAddress?: string;
  poType: 'Material & Kain' | 'Produk Blank' | 'Aksesoris & Chemical' | 'Umum / Campuran';
  items: VendorPOItem[];
  totalItems: number;
  totalCost: number;
  discount?: number;
  tax?: number;
  paymentStatus?: 'Belum Dibayar' | 'DP' | 'Lunas';
  status: 'Draft' | 'Dipesan' | 'Diterima Sebagian' | 'Selesai' | 'Dibatalkan';
  notes?: string;
  createdBy?: string;
  posOrderRef?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  action: string;
  user: string;
  role: string;
  invoiceNo?: string;
  customerName?: string;
  details: string;
  itemsCount?: number;
  amount?: number;
}

// ── Indonesian Cities & Provinces Dataset ──────────────────────────────────
export const INDONESIA_PROVINCES = [
  'DKI Jakarta',
  'Jawa Barat',
  'Jawa Tengah',
  'Jawa Timur',
  'Banten',
  'D.I. Yogyakarta',
  'Bali',
  'Sumatera Utara',
  'Sumatera Barat',
  'Sumatera Selatan',
  'Riau',
  'Lampung',
  'Kalimantan Barat',
  'Kalimantan Timur',
  'Kalimantan Selatan',
  'Sulawesi Selatan',
  'Sulawesi Utara',
  'Nusa Tenggara Barat',
  'Papua',
];

export const INDONESIA_CITIES = [
  'Jakarta Selatan',
  'Jakarta Pusat',
  'Jakarta Barat',
  'Jakarta Timur',
  'Jakarta Utara',
  'Kota Bandung',
  'Kab. Bandung Barat',
  'Kota Surabaya',
  'Kota Semarang',
  'Kota Surakarta (Solo)',
  'Kota Yogyakarta',
  'Kota Malang',
  'Kota Tangerang',
  'Kota Tangerang Selatan',
  'Kota Bekasi',
  'Kota Depok',
  'Kota Bogor',
  'Kota Medan',
  'Kota Palembang',
  'Kota Pekanbaru',
  'Kota Bandar Lampung',
  'Kota Denpasar',
  'Kota Makassar',
  'Kota Manado',
  'Kota Samarinda',
  'Kota Pontianak',
  'Kota Banjarmasin',
  'Kota Mataram',
  'Kota Jayapura',
];

// ── Initial Master Data Arrays ──────────────────────────────────────

export const INITIAL_FABRICS: MasterFabric[] = [
  { id: 'f1', name: 'Cotton Combed 24s Premium', description: 'Bahan kaos lembut & menyerap keringat', code: 'FAB-COMBED-24S', defaultCostPerKg: 90000, defaultGsm: 185, availableColors: ['Hitam Reaktif', 'Putih Netral', 'Navy', 'Sage Green'] },
  { id: 'f2', name: 'Fleece Heavyweight 330gsm', description: 'Bahan hoodie tebal & hangat', code: 'FAB-FLEECE-330', defaultCostPerKg: 95000, defaultGsm: 330, availableColors: ['Hitam', 'Emerald Green', 'Charcoal Grey', 'Burgundy'] },
  { id: 'f3', name: 'CVC Pique Premium 24s', description: 'Bahan polo shirt berpori rapi', code: 'FAB-PIQUE-24S', defaultCostPerKg: 88000, defaultGsm: 210, availableColors: ['Navy Blue', 'Maroon', 'White', 'Black'] },
  { id: 'f4', name: 'Taslan Waterproof Ultra', description: 'Bahan coach jacket tahan air', code: 'FAB-TASLAN-WTP', defaultCostPerKg: 110000, defaultGsm: 190, availableColors: ['Army Green', 'Black', 'Khaki', 'Navy'] },
  { id: 'f5', name: 'Drill Japan Premium', description: 'Bahan kemeja tactical & seragam', code: 'FAB-DRILL-JPN', defaultCostPerKg: 85000, defaultGsm: 240, availableColors: ['Khaki', 'Black', 'Dark Grey', 'Navy'] },
];

export const INITIAL_PACKAGES: MasterPackage[] = [
  { id: 'pkg1', name: 'Ekonomi (17-20 hari kerja)', durationLabel: '17-20 hari kerja', slaDays: 20 },
  { id: 'pkg2', name: 'Reguler (7-10 hari kerja)', durationLabel: '7-10 hari kerja', slaDays: 10 },
  { id: 'pkg3', name: 'Ekspress (3-5 hari kerja)', durationLabel: '3-5 hari kerja', slaDays: 5 },
  { id: 'pkg4', name: 'Lainnya...', durationLabel: 'Custom SLA', slaDays: 30 },
];

export const INITIAL_PRODUCTION_TYPES: MasterProductionType[] = [
  { id: 'p1', name: 'Cetak Sablon DTF High-Res A3', description: 'Cetak digital film warna tajam' },
  { id: 'p2', name: 'Bordir Komputer Precision', description: 'Bordir logo & nama tim rapi' },
  { id: 'p3', name: 'Sublimasi Full Print', description: 'Cetakan jersey & sportwear' },
  { id: 'p4', name: 'Jasa Sewing & Jahit Custom', description: 'Penjahitan pola khusus' },
];

export const INITIAL_PRODUCTS: Product[] = [
  { id: '1', sku: 'KAOS-COTTON-24S', name: 'Kaos Oversize Cotton Combed 24s', price: 85000, costPrice: 42000, stock: 150, category: 'Apparel' },
  { id: '2', sku: 'HOODIE-FLEECE-HEAVY', name: 'Hoodie Boxy Fleece Heavyweight', price: 210000, costPrice: 115000, stock: 85, category: 'Apparel' },
  { id: '3', sku: 'POLO-CVC-PREMIUM', name: 'Polo Shirt CVC Pique Premium', price: 110000, costPrice: 58000, stock: 120, category: 'Apparel' },
  { id: '4', sku: 'JACKET-COACH-WATERPROOF', name: 'Coach Jacket Taslan Waterproof', price: 195000, costPrice: 98000, stock: 45, category: 'Outerwear' },
  { id: '5', sku: 'SETTING-POLA-PROD', name: 'Jasa Setting Pola & Pecah Size', price: 35000, costPrice: 0, stock: 999, category: 'Jasa Setting Mitra' },
  { id: '6', sku: 'SABLON-DTF-A3', name: 'Cetak Sablon DTF High-Res A3', price: 45000, costPrice: 18000, stock: 500, category: 'Printing' },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'c1',
    code: 'CUST-001',
    name: 'PT Aksara Brand Indonesia',
    phone: '081298765432',
    email: 'finance@aksarabrand.com',
    address: 'Jl. Sudirman No. 45, Jakarta Selatan',
    city: 'Jakarta Selatan',
    province: 'DKI Jakarta',
    postalCode: '12190',
    teamName: 'Aksara Esports Team',
    preferredPackage: 'Reguler (7-10 hari kerja)',
    preferredFabric: 'Cotton Combed 24s Premium',
    preferredProductionType: 'Cetak Sablon DTF High-Res A3',
    usualItems: [
      { productId: '1', productName: 'Kaos Oversize Cotton Combed 24s', sku: 'KAOS-COTTON-24S', qty: 50, unitPrice: 85000 },
      { productId: '6', productName: 'Cetak Sablon DTF High-Res A3', sku: 'SABLON-DTF-A3', qty: 50, unitPrice: 15000 },
    ],
    totalSpent: 18500000,
    transactionCount: 12,
    loyaltyPoints: 1850,
    loyaltyTier: 'Gold',
    piutangBalance: 2500000,
  },
  {
    id: 'c2',
    code: 'CUST-002',
    name: 'Mitra Apparel Bandung (Kang Andi)',
    phone: '085711223344',
    email: 'andi.mitra@gmail.com',
    address: 'Jl. Cihampelas No. 120, Bandung',
    city: 'Kota Bandung',
    province: 'Jawa Barat',
    postalCode: '40131',
    teamName: 'Mitra Production FC',
    preferredPackage: 'Ekonomi (17-20 hari kerja)',
    preferredFabric: 'CVC Pique Premium 24s',
    preferredProductionType: 'Jasa Sewing & Jahit Custom',
    usualItems: [
      { productId: '5', productName: 'Jasa Setting Pola & Pecah Size', sku: 'SETTING-POLA-PROD', qty: 30, unitPrice: 35000 },
    ],
    totalSpent: 12400000,
    transactionCount: 8,
    loyaltyPoints: 1240,
    loyaltyTier: 'Silver',
    piutangBalance: 1200000,
  },
  {
    id: 'c3',
    code: 'CUST-003',
    name: 'Komunitas Motor Custom SC',
    phone: '081900112233',
    email: 'info@kmc-custom.org',
    address: 'Jl. Pemuda No. 88, Surabaya',
    city: 'Kota Surabaya',
    province: 'Jawa Timur',
    postalCode: '60271',
    teamName: 'SC Riders Club',
    preferredPackage: 'Ekspress (3-5 hari kerja)',
    preferredFabric: 'Taslan Waterproof Ultra',
    preferredProductionType: 'Bordir Komputer Precision',
    usualItems: [
      { productId: '4', productName: 'Coach Jacket Taslan Waterproof', sku: 'JACKET-COACH-WATERPROOF', qty: 20, unitPrice: 195000 },
    ],
    totalSpent: 6200000,
    transactionCount: 4,
    loyaltyPoints: 620,
    loyaltyTier: 'Bronze',
    piutangBalance: 0,
  },
];

export const INITIAL_SHIFTS: Shift[] = [
  {
    id: 'sh-101',
    shiftNumber: 'SHIFT-20260812-01',
    cashierId: '3',
    cashierName: 'Siti Kasir',
    openedAt: '2026-08-12 08:00',
    startingCash: 500000,
    cashSalesTotal: 1450000,
    transferSalesTotal: 3800000,
    dpSalesTotal: 1500000,
    expectedCash: 1950000,
    status: 'open',
    notes: 'Shift Pagi Operasional POS Inhouse',
  },
];

export const INITIAL_POS_ORDERS: POSOrder[] = [
  {
    id: 'po-1',
    posNumber: 'POS-20260814-001',
    invoiceNumber: 'INV-20260814-001',
    posType: 'inhouse',
    customerName: 'PT Aksara Brand Indonesia',
    customerPhone: '081298765432',
    customerId: 'c1',
    teamName: 'Aksara Esports Team',
    packageType: 'Reguler (7-10 hari kerja)',
    customerDeadline: '2026-08-20 17:00',
    fixDesignDeadline: '2026-08-15 12:00',
    fabricName: 'Cotton Combed 24s Premium',
    productionType: 'Cetak Sablon DTF High-Res A3',
    date: '2026-08-14 09:30',
    subtotal: 5000000,
    discount: 0,
    grandTotal: 5000000,
    paidAmount: 2500000,
    remainingBalance: 2500000,
    paymentStatus: 'DP (Partial)',
    paymentType: 'Transfer',
    transferProofUrl: '/images/bukti_transfer_sample.png',
    transferRefNo: 'BCA-908123441',
    aiValidationStatus: 'validated',
    aiValidationNotes: 'AI Validated: Match Ref No BCA-908123441 with Inbox BCA Alert',
    shiftId: 'sh-101',
    cashierName: 'Siti Kasir',
    items: [
      { id: 'i1', productId: '1', sku: 'KAOS-COTTON-24S', name: 'Kaos Oversize Cotton Combed 24s', qty: 50, unitPrice: 85000, subtotal: 4250000, costPrice: 42000 },
      { id: 'i2', productId: '6', sku: 'SABLON-DTF-A3', name: 'Cetak Sablon DTF High-Res A3', qty: 50, unitPrice: 15000, subtotal: 750000, costPrice: 18000 },
    ],
    isPoGenerated: true,
    vendorPoId: 'VPO-20260814-01',
    currentStage: 'Desain',
    stageHistory: [
      {
        stage: 'Sales',
        assignedTo: 'Siti Kasir',
        assignedRole: 'Sales Inhouse',
        assignedAt: '2026-08-14 09:30',
        completedAt: '2026-08-14 09:35',
        status: 'completed',
        notes: 'Nota diterbitkan & DP 50% divalidasi.',
      },
      {
        stage: 'Desain',
        assignedTo: 'Budi (Lead Designer)',
        assignedRole: 'Designer',
        assignedAt: '2026-08-14 09:40',
        status: 'in_progress',
        notes: 'Sedang penyesuaian tata letak sablon DTF A3 dan pecah size pola.',
      },
      { stage: 'Produksi', status: 'pending', notes: 'Menunggu approval final fix mockup.' },
      { stage: 'QC', status: 'pending', notes: 'Pengecekan kualitas jahitan & sablon.' },
    ],
  },
  {
    id: 'po-2',
    posNumber: 'POS-20260814-002',
    invoiceNumber: 'INV-20260814-002',
    posType: 'inhouse',
    customerName: 'Komunitas Tiger Nusantara',
    customerPhone: '081388776655',
    customerId: 'c2',
    teamName: 'Tiger Riders Club',
    packageType: 'Samber Nyawa (3 Hari Kilat)',
    customerDeadline: '2026-08-17 18:00',
    fixDesignDeadline: '2026-08-15 15:00',
    fabricName: 'Fleece Cotton Tebal 330gsm',
    productionType: 'Sablon DTF + Bordir Komputer',
    date: '2026-08-14 10:15',
    subtotal: 7200000,
    discount: 200000,
    grandTotal: 7000000,
    paidAmount: 7000000,
    remainingBalance: 0,
    paymentStatus: 'Lunas',
    paymentType: 'Cash',
    aiValidationStatus: 'validated',
    shiftId: 'sh-101',
    cashierName: 'Budi Sales',
    items: [
      { id: 'i3', productId: '2', sku: 'HOODIE-FLEECE', name: 'Hoodie Jumper Heavyweight Fleece', qty: 30, unitPrice: 190000, subtotal: 5700000, costPrice: 95000 },
      { id: 'i4', productId: '6', sku: 'SABLON-DTF-A3', name: 'Sablon DTF Punggung Tiger Artwork', qty: 30, unitPrice: 50000, subtotal: 1500000, costPrice: 20000 },
    ],
    isPoGenerated: true,
    currentStage: 'Desain',
    stageHistory: [
      {
        stage: 'Sales',
        assignedTo: 'Budi Sales',
        assignedRole: 'Sales Inhouse',
        assignedAt: '2026-08-14 10:15',
        completedAt: '2026-08-14 10:20',
        status: 'completed',
        notes: 'Pembayaran Lunas via Kasir Cash Rp 7.000.000.',
      },
      {
        stage: 'Desain',
        status: 'in_progress',
        notes: 'MENUNGGU DESAINER: Harap pecah pola hoodie & layout gambar harimau depan dada + punggung.',
      },
      { stage: 'Produksi', status: 'pending', notes: 'Menunggu desainer submit file.' },
      { stage: 'QC', status: 'pending', notes: 'Pengecekan bordir & sablon.' },
    ],
  },
  {
    id: 'po-3',
    posNumber: 'POS-20260814-003',
    invoiceNumber: 'INV-20260814-003',
    posType: 'inhouse',
    customerName: 'CV Berkah Jaya Mandiri',
    customerPhone: '085711223344',
    customerId: 'c3',
    teamName: 'Staff Operasional Pabrik',
    packageType: 'Reguler (7-10 hari kerja)',
    customerDeadline: '2026-08-24 16:00',
    fixDesignDeadline: '2026-08-16 12:00',
    fabricName: 'Lacoste CVC Pique Premium',
    productionType: 'Bordir Komputer Dada Kiri',
    date: '2026-08-14 10:45',
    subtotal: 9500000,
    discount: 0,
    grandTotal: 9500000,
    paidAmount: 5000000,
    remainingBalance: 4500000,
    paymentStatus: 'DP (Partial)',
    paymentType: 'Transfer',
    transferProofUrl: '/images/bukti_transfer_sample.png',
    transferRefNo: 'MANDIRI-8839210',
    aiValidationStatus: 'validated',
    shiftId: 'sh-101',
    cashierName: 'Siti Kasir',
    items: [
      { id: 'i5', productId: '3', sku: 'POLO-LACOSTE', name: 'Wangki Polo Shirt Lacoste CVC', qty: 100, unitPrice: 95000, subtotal: 9500000, costPrice: 48000 },
    ],
    isPoGenerated: true,
    currentStage: 'Desain',
    stageHistory: [
      {
        stage: 'Sales',
        assignedTo: 'Siti Kasir',
        assignedRole: 'Sales Inhouse',
        assignedAt: '2026-08-14 10:45',
        completedAt: '2026-08-14 10:50',
        status: 'completed',
        notes: 'DP Transfer Mandiri Rp 5.000.000 tervalidasi.',
      },
      {
        stage: 'Desain',
        status: 'in_progress',
        notes: 'MENUNGGU DESAINER: Logo CV Berkah Jaya Mandiri bordir dada kiri diameter 8cm.',
      },
      { stage: 'Produksi', status: 'pending', notes: 'Menunggu file bordir desainer.' },
      { stage: 'QC', status: 'pending', notes: 'Inspeksi kerapian bordir.' },
    ],
  },
  {
    id: 'po-4',
    posNumber: 'POS-20260814-004',
    invoiceNumber: 'INV-20260814-004',
    posType: 'inhouse',
    customerName: 'Akademi Futsal Garuda Muda',
    customerPhone: '081900112233',
    customerId: 'c4',
    teamName: 'Garuda Muda U-19',
    packageType: 'Samber Nyawa (3 Hari Kilat)',
    customerDeadline: '2026-08-18 14:00',
    fixDesignDeadline: '2026-08-15 16:00',
    fabricName: 'Dryfit Milano Sublimasi Anti-UV',
    productionType: 'Full Print Sublimasi + Polyflex Nameset',
    date: '2026-08-14 11:10',
    subtotal: 4800000,
    discount: 0,
    grandTotal: 4800000,
    paidAmount: 2400000,
    remainingBalance: 2400000,
    paymentStatus: 'DP (Partial)',
    paymentType: 'Transfer',
    transferProofUrl: '/images/bukti_transfer_sample.png',
    transferRefNo: 'BCA-77665544',
    aiValidationStatus: 'validated',
    shiftId: 'sh-101',
    cashierName: 'Budi Sales',
    items: [
      { id: 'i6', productId: '4', sku: 'JERSEY-DRYFIT', name: 'Jersey Full Print Sublim Dryfit Milano', qty: 24, unitPrice: 200000, subtotal: 4800000, costPrice: 85000 },
    ],
    isPoGenerated: true,
    currentStage: 'Desain',
    stageHistory: [
      {
        stage: 'Sales',
        assignedTo: 'Budi Sales',
        assignedRole: 'Sales Inhouse',
        assignedAt: '2026-08-14 11:10',
        completedAt: '2026-08-14 11:15',
        status: 'completed',
        notes: 'DP 50% Rp 2.400.000 diterima.',
      },
      {
        stage: 'Desain',
        assignedTo: 'Doni Designer',
        assignedRole: 'Lead Designer',
        assignedAt: '2026-08-14 11:20',
        status: 'in_progress',
        notes: 'Sedang setting mockup jersey merah-putih gradasi emas + nameset nomor punggung pemain.',
      },
      { stage: 'Produksi', status: 'pending', notes: 'Menunggu file sublimasi print.' },
      { stage: 'QC', status: 'pending', notes: 'Inspeksi jahitan & polyflex nameset.' },
    ],
  },
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    timestamp: '2026-08-12 09:30:12',
    action: 'PENJUALAN POS INHOUSE',
    user: 'Siti Kasir',
    role: 'Sales / Kasir',
    invoiceNo: 'INV-20260812-001',
    customerName: 'PT Aksara Brand Indonesia',
    details: 'Membuat pesanan POS Inhouse (50 pcs Kaos 24s + 50 pcs Sablon DTF)',
    itemsCount: 100,
    amount: 5000000,
  },
  {
    id: 'log-2',
    timestamp: '2026-08-12 08:00:00',
    action: 'BUKA SHIFT KASIR',
    user: 'Siti Kasir',
    role: 'Kasir',
    details: 'Membuka Shift Pagi dengan saldo awal Rp 500.000',
  },
];

export const INITIAL_DESIGN_ORDERS: DesignOrder[] = [
  {
    id: 'des-1',
    orderNumber: 'JUBELIO-SO-9921',
    source: 'Jubelio',
    customerName: 'PT Aksara Brand Indonesia',
    date: '2026-08-12 11:00',
    status: 'Pending Design',
    items: [
      { id: 'di-1', productName: 'Kaos Oversize Cotton Combed 24s', sku: 'KAOS-COTTON-24S', salesQty: 50, designerQty: 0, unitPrice: 85000 },
      { id: 'di-2', productName: 'Cetak Sablon DTF High-Res A3', sku: 'SABLON-DTF-A3', salesQty: 50, designerQty: 0, unitPrice: 15000 },
    ],
  },
];

export const INITIAL_VENDOR_POS: VendorPO[] = [
  {
    id: 'vpo-1',
    poNumber: 'PO-20260814-001',
    poDate: '2026-08-14 09:30',
    dueDate: '2026-08-18',
    vendorName: 'PT Tekstil Nusantara Jaya',
    vendorPhone: '081234567890',
    vendorAddress: 'Kawasan Industri Rungkut Blok B-12, Surabaya',
    poType: 'Material & Kain',
    totalItems: 125,
    totalCost: 11250000,
    discount: 0,
    tax: 0,
    paymentStatus: 'DP',
    status: 'Dipesan',
    notes: 'Pengadaan bahan baku kain Cotton Combed 24s dan Fleece Heavyweight untuk batch produksi minggu ini.',
    createdBy: 'Admin Purchasing',
    items: [
      {
        id: 'vpoi-1',
        itemType: 'fabric',
        sourceRefId: 'f1',
        itemName: 'Cotton Combed 24s Premium (Reaktif)',
        skuOrCode: 'FAB-COMBED-24S',
        category: 'Kain / Bahan Baku',
        unit: 'Kg',
        qty: 75,
        unitCost: 90000,
        subtotal: 6750000,
        notes: 'Warna Hitam Reaktif & Navy',
      },
      {
        id: 'vpoi-2',
        itemType: 'fabric',
        sourceRefId: 'f2',
        itemName: 'Cotton Fleece Heavyweight 330gsm',
        skuOrCode: 'FAB-FLEECE-HVY',
        category: 'Kain / Bahan Baku',
        unit: 'Kg',
        qty: 50,
        unitCost: 90000,
        subtotal: 4500000,
        notes: 'Warna Emerald Green & Charcoal',
      },
    ],
  },
  {
    id: 'vpo-2',
    poNumber: 'PO-20260814-002',
    poDate: '2026-08-14 11:00',
    dueDate: '2026-08-16',
    vendorName: 'CV Blank Apparel Sentosa',
    vendorPhone: '081987654321',
    vendorAddress: 'Jl. Surya Kencana No. 45, Bandung',
    poType: 'Produk Blank',
    totalItems: 100,
    totalCost: 4200000,
    discount: 0,
    tax: 0,
    paymentStatus: 'Lunas',
    status: 'Diterima Sebagian',
    notes: 'Pembelian kaos polos blank siap cetak DTF.',
    createdBy: 'Admin Purchasing',
    items: [
      {
        id: 'vpoi-3',
        itemType: 'product',
        sourceRefId: '1',
        itemName: 'Kaos Oversize Heavyweight 24s (Blank)',
        skuOrCode: 'TSHIRT-OVERSIZE-24S',
        category: 'Apparel Blank',
        unit: 'Pcs',
        qty: 100,
        unitCost: 42000,
        subtotal: 4200000,
        notes: 'Size L (50 pcs), XL (50 pcs)',
      },
    ],
  },
];

export const INITIAL_PROJECT_ROOMS: ProjectRoom[] = [
  {
    id: 'room-po-1',
    orderId: 'po-1',
    invoiceNumber: 'INV-20260814-001',
    customerName: 'PT Aksara Brand Indonesia',
    status: 'active',
    createdAt: '2026-08-14 09:30',
    lastMessageAt: '2026-08-14 09:42',
    members: [
      { name: 'Siti Kasir', role: 'Sales', joinedAt: '2026-08-14 09:30' },
      { name: 'Budi (Lead Designer)', role: 'Desain', joinedAt: '2026-08-14 09:40' },
    ],
  },
  {
    id: 'room-po-2',
    orderId: 'po-2',
    invoiceNumber: 'INV-20260814-002',
    customerName: 'Komunitas Tiger Nusantara',
    status: 'active',
    createdAt: '2026-08-14 10:15',
    lastMessageAt: '2026-08-14 10:16',
    members: [
      { name: 'Budi Sales', role: 'Sales', joinedAt: '2026-08-14 10:15' },
    ],
  },
  {
    id: 'room-po-3',
    orderId: 'po-3',
    invoiceNumber: 'INV-20260814-003',
    customerName: 'CV Berkah Jaya Mandiri',
    status: 'active',
    createdAt: '2026-08-14 10:45',
    lastMessageAt: '2026-08-14 10:46',
    members: [
      { name: 'Siti Kasir', role: 'Sales', joinedAt: '2026-08-14 10:45' },
    ],
  },
  {
    id: 'room-po-4',
    orderId: 'po-4',
    invoiceNumber: 'INV-20260814-004',
    customerName: 'Akademi Futsal Garuda Muda',
    status: 'active',
    createdAt: '2026-08-14 11:10',
    lastMessageAt: '2026-08-14 11:22',
    members: [
      { name: 'Budi Sales', role: 'Sales', joinedAt: '2026-08-14 11:10' },
      { name: 'Doni Designer', role: 'Desain', joinedAt: '2026-08-14 11:20' },
    ],
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    roomId: 'room-po-1',
    senderName: 'System Bot',
    senderRole: 'System',
    text: 'Group Chat Proyek otomatis dibuat untuk pesanan INV-20260814-001 (PT Aksara Brand Indonesia). Anggota awal: Siti Kasir (Sales).',
    timestamp: '2026-08-14 09:30',
    isSystemEvent: true,
  },
  {
    id: 'msg-2',
    roomId: 'room-po-1',
    senderName: 'Siti Kasir',
    senderRole: 'Sales',
    text: 'Halo tim Desain & Produksi! Customer minta sablon DTF bagian dada kiri dan punggung ukuran A3. Deadline fix desain besok jam 12:00 ya.',
    timestamp: '2026-08-14 09:32',
  },
  {
    id: 'msg-3',
    roomId: 'room-po-1',
    senderName: 'System Bot',
    senderRole: 'System',
    text: 'Budi (Lead Designer) telah mengambil (Take Quest) proyek ini.',
    timestamp: '2026-08-14 09:40',
    isSystemEvent: true,
  },
  {
    id: 'msg-4',
    roomId: 'room-po-1',
    senderName: 'Budi (Lead Designer)',
    senderRole: 'Desain',
    text: 'Siap mbak Siti, saya sudah take quest-nya. Sedang susun mockup 3D dan file DTF high-res 300 DPI.',
    timestamp: '2026-08-14 09:42',
  },
  {
    id: 'msg-5',
    roomId: 'room-po-2',
    senderName: 'System Bot',
    senderRole: 'System',
    text: 'Group Chat Proyek otomatis dibuat untuk pesanan INV-20260814-002 (Komunitas Tiger Nusantara). Anggota awal: Budi Sales (Sales).',
    timestamp: '2026-08-14 10:15',
    isSystemEvent: true,
  },
  {
    id: 'msg-6',
    roomId: 'room-po-2',
    senderName: 'Budi Sales',
    senderRole: 'Sales',
    text: 'Customer minta hoodie 30 pcs, sablon artwork harimau di dada dan punggung. Pembayaran lunas, mohon desainer segera ambil tugas.',
    timestamp: '2026-08-14 10:16',
  },
  {
    id: 'msg-7',
    roomId: 'room-po-3',
    senderName: 'System Bot',
    senderRole: 'System',
    text: 'Group Chat Proyek otomatis dibuat untuk pesanan INV-20260814-003 (CV Berkah Jaya Mandiri). Anggota awal: Siti Kasir (Sales).',
    timestamp: '2026-08-14 10:45',
    isSystemEvent: true,
  },
  {
    id: 'msg-8',
    roomId: 'room-po-3',
    senderName: 'Siti Kasir',
    senderRole: 'Sales',
    text: 'Order 100 pcs Polo Shirt Lacoste CVC untuk seragam pabrik. Bordir logo CV Berkah Jaya di dada kiri.',
    timestamp: '2026-08-14 10:46',
  },
  {
    id: 'msg-9',
    roomId: 'room-po-4',
    senderName: 'System Bot',
    senderRole: 'System',
    text: 'Group Chat Proyek otomatis dibuat untuk pesanan INV-20260814-004 (Akademi Futsal Garuda Muda). Anggota awal: Budi Sales (Sales).',
    timestamp: '2026-08-14 11:10',
    isSystemEvent: true,
  },
  {
    id: 'msg-10',
    roomId: 'room-po-4',
    senderName: 'System Bot',
    senderRole: 'System',
    text: 'Doni Designer telah mengambil (Take Quest) proyek ini.',
    timestamp: '2026-08-14 11:20',
    isSystemEvent: true,
  },
  {
    id: 'msg-11',
    roomId: 'room-po-4',
    senderName: 'Doni Designer',
    senderRole: 'Desain',
    text: 'Siap, jersey Garuda Muda 24 pcs sedang saya proses pola sublim full printing + susun list nama & nomor punggung.',
    timestamp: '2026-08-14 11:22',
  },
];

export interface SenderTheme {
  nameColor: string;
  badgeBg: string;
  avatarBg: string;
  bubbleBorder: string;
  accentBg: string;
}

export function getSenderTheme(name: string, role?: string): SenderTheme {
  const lowerRole = (role || '').toLowerCase();
  const lowerName = (name || '').toLowerCase();

  // 1. Sales / Kasir -> Amber / Gold
  if (lowerRole.includes('sales') || lowerRole.includes('kasir') || lowerName.includes('siti') || lowerName.includes('sales')) {
    return {
      nameColor: 'text-amber-400',
      badgeBg: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
      avatarBg: 'bg-amber-500/20 text-amber-300 border border-amber-500/40',
      bubbleBorder: 'border-l-2 border-l-amber-500/60 border-t-[#282834] border-r-[#282834] border-b-[#282834]',
      accentBg: 'bg-amber-500/10',
    };
  }

  // 2. Designers -> Violet for Doni, Pink for Sarah, Teal for Andi, Cyan for Budi/Lead
  if (lowerName.includes('doni')) {
    return {
      nameColor: 'text-violet-400',
      badgeBg: 'bg-violet-500/10 border-violet-500/30 text-violet-300',
      avatarBg: 'bg-violet-500/20 text-violet-300 border border-violet-500/40',
      bubbleBorder: 'border-l-2 border-l-violet-500/60 border-t-[#282834] border-r-[#282834] border-b-[#282834]',
      accentBg: 'bg-violet-500/10',
    };
  }
  if (lowerName.includes('sarah')) {
    return {
      nameColor: 'text-pink-400',
      badgeBg: 'bg-pink-500/10 border-pink-500/30 text-pink-300',
      avatarBg: 'bg-pink-500/20 text-pink-300 border border-pink-500/40',
      bubbleBorder: 'border-l-2 border-l-pink-500/60 border-t-[#282834] border-r-[#282834] border-b-[#282834]',
      accentBg: 'bg-pink-500/10',
    };
  }
  if (lowerName.includes('andi')) {
    return {
      nameColor: 'text-teal-400',
      badgeBg: 'bg-teal-500/10 border-teal-500/30 text-teal-300',
      avatarBg: 'bg-teal-500/20 text-teal-300 border border-teal-500/40',
      bubbleBorder: 'border-l-2 border-l-teal-500/60 border-t-[#282834] border-r-[#282834] border-b-[#282834]',
      accentBg: 'bg-teal-500/10',
    };
  }
  if (lowerRole.includes('desain') || lowerRole.includes('designer') || lowerName.includes('budi')) {
    return {
      nameColor: 'text-cyan-400',
      badgeBg: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300',
      avatarBg: 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40',
      bubbleBorder: 'border-l-2 border-l-cyan-500/60 border-t-[#282834] border-r-[#282834] border-b-[#282834]',
      accentBg: 'bg-cyan-500/10',
    };
  }

  // 3. Produksi / Operator -> Emerald Green
  if (lowerRole.includes('prod') || lowerRole.includes('operator')) {
    return {
      nameColor: 'text-emerald-400',
      badgeBg: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
      avatarBg: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
      bubbleBorder: 'border-l-2 border-l-emerald-500/60 border-t-[#282834] border-r-[#282834] border-b-[#282834]',
      accentBg: 'bg-emerald-500/10',
    };
  }

  // 4. Quality Control (QC) -> Lime / Mint
  if (lowerRole.includes('qc') || lowerRole.includes('quality') || lowerName.includes('qc')) {
    return {
      nameColor: 'text-lime-400',
      badgeBg: 'bg-lime-500/10 border-lime-500/30 text-lime-300',
      avatarBg: 'bg-lime-500/20 text-lime-300 border border-lime-500/40',
      bubbleBorder: 'border-l-2 border-l-lime-500/60 border-t-[#282834] border-r-[#282834] border-b-[#282834]',
      accentBg: 'bg-lime-500/10',
    };
  }

  // 5. Default Palettes for any other name
  const PALETTES = [
    { nameColor: 'text-sky-400', badgeBg: 'bg-sky-500/10 border-sky-500/30 text-sky-300', avatarBg: 'bg-sky-500/20 text-sky-300 border border-sky-500/40', bubbleBorder: 'border-l-2 border-l-sky-500/60 border-t-[#282834] border-r-[#282834] border-b-[#282834]', accentBg: 'bg-sky-500/10' },
    { nameColor: 'text-orange-400', badgeBg: 'bg-orange-500/10 border-orange-500/30 text-orange-300', avatarBg: 'bg-orange-500/20 text-orange-300 border border-orange-500/40', bubbleBorder: 'border-l-2 border-l-orange-500/60 border-t-[#282834] border-r-[#282834] border-b-[#282834]', accentBg: 'bg-orange-500/10' },
    { nameColor: 'text-indigo-400', badgeBg: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300', avatarBg: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40', bubbleBorder: 'border-l-2 border-l-indigo-500/60 border-t-[#282834] border-r-[#282834] border-b-[#282834]', accentBg: 'bg-indigo-500/10' },
    { nameColor: 'text-rose-400', badgeBg: 'bg-rose-500/10 border-rose-500/30 text-rose-300', avatarBg: 'bg-rose-500/20 text-rose-300 border border-rose-500/40', bubbleBorder: 'border-l-2 border-l-rose-500/60 border-t-[#282834] border-r-[#282834] border-b-[#282834]', accentBg: 'bg-rose-500/10' },
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const idx = Math.abs(hash) % PALETTES.length;
  return PALETTES[idx];
}
