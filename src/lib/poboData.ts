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
  isPickedUp?: boolean;
  pickedUpAt?: string;
  pickedUpBy?: string;
  paymentHistory?: {
    date: string;
    amount: number;
    type: 'Cash' | 'Transfer';
    notes?: string;
    transferRef?: string;
    proofUrl?: string;
  }[];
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
  expectedTransfer?: number;
  actualCash?: number;
  difference?: number;
  actualTransfer?: number;
  transferDifference?: number;
  auditStatus?: 'matched' | 'discrepancy' | 'MATCH' | 'DISCREPANCY';
  blindAuditSubmittedAt?: string;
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
  'Kota Denpasar',
  'Kota Medan',
  'Kota Palembang',
  'Kota Pekanbaru',
  'Kota Bandar Lampung',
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
  { id: 'f6', name: 'Dryfit Milano Sublimasi', description: 'Bahan jersey olahraga berpori anti UV', code: 'FAB-DRYFIT-MIL', defaultCostPerKg: 92000, defaultGsm: 160, availableColors: ['White Base', 'Custom Sublim'] },
  { id: 'f7', name: 'Canvas Twill Premium 12oz', description: 'Bahan apron barista & tote bag kuat', code: 'FAB-CANVAS-12OZ', defaultCostPerKg: 98000, defaultGsm: 340, availableColors: ['Black', 'Khaki', 'Brown', 'Navy'] },
];

export const INITIAL_PACKAGES: MasterPackage[] = [
  { id: 'pkg1', name: 'Ekonomi (17-20 hari kerja)', durationLabel: '17-20 hari kerja', slaDays: 20 },
  { id: 'pkg2', name: 'Reguler (7-10 hari kerja)', durationLabel: '7-10 hari kerja', slaDays: 10 },
  { id: 'pkg3', name: 'Ekspress (3-5 hari kerja)', durationLabel: '3-5 hari kerja', slaDays: 5 },
  { id: 'pkg4', name: 'Samber Nyawa (3 Hari Kilat)', durationLabel: '3 hari kilat', slaDays: 3 },
  { id: 'pkg5', name: 'Lainnya...', durationLabel: 'Custom SLA', slaDays: 30 },
];

export const INITIAL_PRODUCTION_TYPES: MasterProductionType[] = [
  { id: 'p1', name: 'Cetak Sablon DTF High-Res A3', description: 'Cetak digital film warna tajam' },
  { id: 'p2', name: 'Bordir Komputer Precision', description: 'Bordir logo & nama tim rapi' },
  { id: 'p3', name: 'Sublimasi Full Print', description: 'Cetakan jersey & sportwear' },
  { id: 'p4', name: 'Jasa Sewing & Jahit Custom', description: 'Penjahitan pola khusus' },
  { id: 'p5', name: 'Sablon DTF + Bordir Kombinasi', description: 'Kombinasi sablon & bordir' },
];

export const INITIAL_PRODUCTS: Product[] = [
  { id: '1', sku: 'KAOS-COTTON-24S', name: 'Kaos Oversize Cotton Combed 24s', price: 85000, costPrice: 42000, stock: 250, category: 'Apparel' },
  { id: '2', sku: 'HOODIE-FLEECE-HEAVY', name: 'Hoodie Boxy Fleece Heavyweight', price: 190000, costPrice: 95000, stock: 120, category: 'Apparel' },
  { id: '3', sku: 'POLO-CVC-PREMIUM', name: 'Polo Shirt CVC Pique Premium', price: 95000, costPrice: 48000, stock: 180, category: 'Apparel' },
  { id: '4', sku: 'JERSEY-DRYFIT', name: 'Jersey Full Print Sublim Dryfit Milano', price: 150000, costPrice: 70000, stock: 200, category: 'Sportswear' },
  { id: '5', sku: 'KEMEJA-DRILL-JAPAN', name: 'Kemeja PDH/Pdl Drill Japan Bordir', price: 125000, costPrice: 65000, stock: 90, category: 'Uniform' },
  { id: '6', sku: 'APRON-CANVAS-BARISTA', name: 'Apron Barista Canvas 12oz + Logo Sablon', price: 75000, costPrice: 35000, stock: 110, category: 'Accessories' },
  { id: '7', sku: 'VARSITY-JACKET-FLEECE', name: 'Jaket Varsity Fleece Towel Embroidery', price: 180000, costPrice: 95000, stock: 60, category: 'Outerwear' },
  { id: '8', sku: 'WINDBREAKER-JACKET', name: 'Windbreaker Jacket Parasut Waterproof', price: 160000, costPrice: 80000, stock: 75, category: 'Outerwear' },
  { id: '9', sku: 'SABLON-DTF-A3', name: 'Cetak Sablon DTF High-Res A3', price: 15000, costPrice: 8000, stock: 500, category: 'Printing' },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'c1', code: 'CUST-001', name: 'PT Sentosa Maju Abadi', phone: '081211223344', email: 'purchasing@sentosamaju.co.id', address: 'Kawasan Industri Pulogadung Blok C-4, Jakarta Timur', city: 'Jakarta Timur', province: 'DKI Jakarta', postalCode: '13920', teamName: 'Divisi Operasional & Engineering', preferredPackage: 'Reguler (7-10 hari kerja)', preferredFabric: 'Drill Japan Premium', preferredProductionType: 'Bordir Komputer Precision', totalSpent: 28500000, transactionCount: 4, loyaltyPoints: 2850, loyaltyTier: 'Gold', piutangBalance: 12500000 },
  { id: 'c2', code: 'CUST-002', name: 'Komunitas Motor Brotherhood', phone: '081377889900', email: 'admin@brotherhood-mc.org', address: 'Jl. R.E. Martadinata No. 77, Bandung', city: 'Kota Bandung', province: 'Jawa Barat', postalCode: '40115', teamName: 'Brotherhood MC West Java', preferredPackage: 'Ekspress (3-5 hari kerja)', preferredFabric: 'Cotton Combed 24s Premium', preferredProductionType: 'Cetak Sablon DTF High-Res A3', totalSpent: 16200000, transactionCount: 3, loyaltyPoints: 1620, loyaltyTier: 'Silver', piutangBalance: 2250000 },
  { id: 'c3', code: 'CUST-003', name: 'Tim Esports Phantom Wolf', phone: '085799887766', email: 'manager@phantomwolf.gg', address: 'Apartemen Sudirman Tower 12B, Jakarta Selatan', city: 'Jakarta Selatan', province: 'DKI Jakarta', postalCode: '12190', teamName: 'Phantom Wolf Pro Roster', preferredPackage: 'Samber Nyawa (3 Hari Kilat)', preferredFabric: 'Dryfit Milano Sublimasi', preferredProductionType: 'Sublimasi Full Print', totalSpent: 21500000, transactionCount: 5, loyaltyPoints: 2150, loyaltyTier: 'Gold', piutangBalance: 2250000 },
  { id: 'c4', code: 'CUST-004', name: 'Cafe Kopi Senja Nusantara', phone: '081822334455', email: 'owner@senjanusantara.coffee', address: 'Jl. Malioboro No. 56, D.I. Yogyakarta', city: 'Kota Yogyakarta', province: 'D.I. Yogyakarta', postalCode: '55271', teamName: 'Barista & Front-of-House Team', preferredPackage: 'Reguler (7-10 hari kerja)', preferredFabric: 'Canvas Twill Premium 12oz', preferredProductionType: 'Cetak Sablon DTF High-Res A3', totalSpent: 14800000, transactionCount: 3, loyaltyPoints: 1480, loyaltyTier: 'Silver', piutangBalance: 2625000 },
  { id: 'c5', code: 'CUST-005', name: 'SMA 1 Bina Bangsa (Panitia Dies Natalis)', phone: '087811992288', email: 'osis@sman1binabangsa.sch.id', address: 'Jl. Pemuda No. 12, Semarang', city: 'Kota Semarang', province: 'Jawa Tengah', postalCode: '50132', teamName: 'Panitia Dies Natalis 45', preferredPackage: 'Reguler (7-10 hari kerja)', preferredFabric: 'Fleece Heavyweight 330gsm', preferredProductionType: 'Bordir Komputer Precision', totalSpent: 42000000, transactionCount: 6, loyaltyPoints: 4200, loyaltyTier: 'Platinum', piutangBalance: 0 },
  { id: 'c6', code: 'CUST-006', name: 'PT Aksara Kreasi Visual', phone: '081298765432', email: 'finance@aksarakreasi.co.id', address: 'Jl. Gatot Subroto Kav. 18, Jakarta Selatan', city: 'Jakarta Selatan', province: 'DKI Jakarta', postalCode: '12930', teamName: 'Creative Design Studio', preferredPackage: 'Reguler (7-10 hari kerja)', preferredFabric: 'CVC Pique Premium 24s', preferredProductionType: 'Bordir Komputer Precision', totalSpent: 35000000, transactionCount: 7, loyaltyPoints: 3500, loyaltyTier: 'Platinum', piutangBalance: 0 },
  { id: 'c7', code: 'CUST-007', name: 'Event Organizer Harmoni Fest', phone: '081399001122', email: 'production@harmonifest.id', address: 'Jl. Sunset Road No. 89, Kuta, Bali', city: 'Kota Denpasar', province: 'Bali', postalCode: '80361', teamName: 'Crew Sound & Stage Event', preferredPackage: 'Samber Nyawa (3 Hari Kilat)', preferredFabric: 'Cotton Combed 24s Premium', preferredProductionType: 'Cetak Sablon DTF High-Res A3', totalSpent: 58000000, transactionCount: 9, loyaltyPoints: 5800, loyaltyTier: 'Platinum', piutangBalance: 0 },
  { id: 'c8', code: 'CUST-008', name: 'Komunitas Sepeda Sehat Sudirman', phone: '081988776655', email: 'info@sudirman-cyclists.com', address: 'Jl. Jend. Sudirman Blok B-2, Jakarta Pusat', city: 'Jakarta Pusat', province: 'DKI Jakarta', postalCode: '10220', teamName: 'Sudirman Road Bike Division', preferredPackage: 'Ekspress (3-5 hari kerja)', preferredFabric: 'Taslan Waterproof Ultra', preferredProductionType: 'Sablon DTF + Bordir Kombinasi', totalSpent: 19400000, transactionCount: 4, loyaltyPoints: 1940, loyaltyTier: 'Gold', piutangBalance: 0 },
  { id: 'c9', code: 'CUST-009', name: 'Restoran Rasa Nusantara', phone: '085611447788', email: 'hrd@rasanusantara.id', address: 'Jl. Riau No. 101, Bandung', city: 'Kota Bandung', province: 'Jawa Barat', postalCode: '40115', teamName: 'Kitchen & Waitress Staff', preferredPackage: 'Reguler (7-10 hari kerja)', preferredFabric: 'Drill Japan Premium', preferredProductionType: 'Bordir Komputer Precision', totalSpent: 24600000, transactionCount: 5, loyaltyPoints: 2460, loyaltyTier: 'Gold', piutangBalance: 4600000 },
  { id: 'c10', code: 'CUST-010', name: 'BEM FT Universitas Indonesia', phone: '081288990011', email: 'bendahara@bemftui.ac.id', address: 'Gedung Dekanat FTUI, Kampus UI Depok', city: 'Kota Depok', province: 'Jawa Barat', postalCode: '16424', teamName: 'Pengurus Harian BEM FTUI 2026', preferredPackage: 'Reguler (7-10 hari kerja)', preferredFabric: 'Fleece Heavyweight 330gsm', preferredProductionType: 'Cetak Sablon DTF High-Res A3', totalSpent: 65000000, transactionCount: 8, loyaltyPoints: 6500, loyaltyTier: 'Platinum', piutangBalance: 13500000 },
];

export const INITIAL_SHIFTS: Shift[] = [
  { id: 'sh-101', shiftNumber: 'SHIFT-20260818-01', cashierId: '3', cashierName: 'Siti Kasir', openedAt: '2026-08-18 08:00', startingCash: 500000, cashSalesTotal: 27300000, transferSalesTotal: 43400000, dpSalesTotal: 28500000, expectedCash: 27800000, status: 'open', notes: 'Shift Pagi Operasional POS & Rekonsiliasi Kasir' },
  { id: 'sh-100', shiftNumber: 'SHIFT-20260817-01', cashierId: '2', cashierName: 'Budi Sales', openedAt: '2026-08-17 08:00', closedAt: '2026-08-17 17:00', startingCash: 500000, cashSalesTotal: 7000000, transferSalesTotal: 15400000, dpSalesTotal: 9400000, expectedCash: 7500000, actualCash: 7500000, difference: 0, actualTransfer: 15400000, transferDifference: 0, auditStatus: 'matched', status: 'closed', notes: 'Shift kasir kemarin ditutup dengan audit fisik match (selisih 0).' }
];

export const INITIAL_POS_ORDERS: POSOrder[] = [
  { id: 'po-1', posNumber: 'POS-20260818-001', invoiceNumber: 'INV-20260818-001', posType: 'inhouse', customerName: 'PT Sentosa Maju Abadi', customerPhone: '081211223344', customerId: 'c1', teamName: 'Divisi Operasional & Engineering', packageType: 'Reguler (7-10 hari kerja)', customerDeadline: '2026-08-28 17:00', fixDesignDeadline: '2026-08-19 12:00', fabricName: 'Drill Japan Premium', productionType: 'Bordir Komputer Precision', date: '2026-08-18 08:30', subtotal: 12500000, discount: 0, grandTotal: 12500000, paidAmount: 0, remainingBalance: 12500000, paymentStatus: 'Unpaid', paymentType: 'Transfer', aiValidationStatus: 'pending_ai', aiValidationNotes: 'Invoice baru diterbitkan. Menunggu bukti transfer DP 50% dari bagian finance klien.', shiftId: 'sh-101', cashierName: 'Siti Kasir', isPickedUp: false, items: [{ id: 'i1', productId: '5', sku: 'KEMEJA-DRILL-JAPAN', name: 'Kemeja PDH/PDL Drill Japan Bordir Komputer', qty: 100, unitPrice: 125000, subtotal: 12500000, costPrice: 65000 }], isPoGenerated: false, currentStage: 'Sales', stageHistory: [{ stage: 'Sales', assignedTo: 'Siti Kasir', assignedRole: 'Sales Inhouse', assignedAt: '2026-08-18 08:30', status: 'in_progress', notes: 'Invoice INV-20260818-001 dicetak & dikirim ke finance PT Sentosa Maju Abadi. Menunggu pembayaran DP.' }, { stage: 'Desain', status: 'pending', notes: 'Menunggu validasi pembayaran DP.' }, { stage: 'Produksi', status: 'pending', notes: 'Menunggu ACC pola dari klien.' }, { stage: 'QC', status: 'pending', notes: 'Inspeksi bordir & jahitan.' }] },
  { id: 'po-2', posNumber: 'POS-20260818-002', invoiceNumber: 'INV-20260818-002', posType: 'inhouse', customerName: 'Komunitas Motor Brotherhood', customerPhone: '081377889900', customerId: 'c2', teamName: 'Brotherhood MC West Java', packageType: 'Ekspress (3-5 hari kerja)', customerDeadline: '2026-08-22 18:00', fixDesignDeadline: '2026-08-19 12:00', fabricName: 'Cotton Combed 24s Premium', productionType: 'Cetak Sablon DTF High-Res A3', date: '2026-08-18 09:00', subtotal: 4750000, discount: 0, grandTotal: 4750000, paidAmount: 2500000, remainingBalance: 2250000, paymentStatus: 'DP (Partial)', paymentType: 'Transfer', transferProofUrl: '/images/bukti_transfer_sample.png', transferRefNo: 'BCA-889123049', aiValidationStatus: 'validated', aiValidationNotes: 'AI Validated: Nominal DP Rp 2.500.000 cocok dengan mutasi rekening BCA.', shiftId: 'sh-101', cashierName: 'Siti Kasir', isPickedUp: false, items: [{ id: 'i2a', productId: '1', sku: 'KAOS-COTTON-24S', name: 'Kaos Oversize Cotton Combed 24s Black', qty: 50, unitPrice: 85000, subtotal: 4250000, costPrice: 42000 }, { id: 'i2b', productId: '9', sku: 'SABLON-DTF-A3', name: 'Sablon DTF Glow-in-the-dark Dada & Punggung A3', qty: 50, unitPrice: 10000, subtotal: 500000, costPrice: 5000 }], isPoGenerated: true, vendorPoId: 'VPO-20260818-01', currentStage: 'Desain', stageHistory: [{ stage: 'Sales', assignedTo: 'Siti Kasir', assignedRole: 'Sales Inhouse', assignedAt: '2026-08-18 09:00', completedAt: '2026-08-18 09:10', status: 'completed', notes: 'DP Transfer BCA Rp 2.500.000 divalidasi.' }, { stage: 'Desain', assignedTo: 'Budi (Lead Designer)', assignedRole: 'Designer', assignedAt: '2026-08-18 09:15', status: 'in_progress', notes: 'Sedang penyesuaian efek glow-in-the-dark pada logo elang di punggung dan pecah size pola S-3XL.' }, { stage: 'Produksi', status: 'pending', notes: 'Menunggu approval mockup dari ketua komunitas.' }, { stage: 'QC', status: 'pending', notes: 'Pengecekan kualitas sablon & presisi ukuran.' }] },
  { id: 'po-3', posNumber: 'POS-20260818-003', invoiceNumber: 'INV-20260818-003', posType: 'inhouse', customerName: 'Tim Esports Phantom Wolf', customerPhone: '085799887766', customerId: 'c3', teamName: 'Phantom Wolf Pro Roster', packageType: 'Samber Nyawa (3 Hari Kilat)', customerDeadline: '2026-08-21 15:00', fixDesignDeadline: '2026-08-19 12:00', fabricName: 'Dryfit Milano Sublimasi', productionType: 'Sublimasi Full Print', date: '2026-08-18 09:20', subtotal: 5250000, discount: 0, grandTotal: 5250000, paidAmount: 3000000, remainingBalance: 2250000, paymentStatus: 'DP (Partial)', paymentType: 'Transfer', transferProofUrl: '/images/bukti_transfer_sample.png', transferRefNo: 'MANDIRI-77491028', aiValidationStatus: 'validated', aiValidationNotes: 'AI Validated: DP Mandiri Rp 3.000.000 tervalidasi.', shiftId: 'sh-101', cashierName: 'Siti Kasir', isPickedUp: false, items: [{ id: 'i3', productId: '4', sku: 'JERSEY-DRYFIT', name: 'Jersey Full Print Sublim Dryfit Milano + Custom Nickname', qty: 35, unitPrice: 150000, subtotal: 5250000, costPrice: 70000 }], isPoGenerated: true, currentStage: 'Desain', stageHistory: [{ stage: 'Sales', assignedTo: 'Siti Kasir', assignedRole: 'Sales Inhouse', assignedAt: '2026-08-18 09:20', completedAt: '2026-08-18 09:25', status: 'completed', notes: 'DP Transfer Mandiri Rp 3.000.000 diterima.' }, { stage: 'Desain', status: 'pending', notes: 'Menunggu desainer mengambil quest tugas desain (setting font nickname & logo sponsor).' }, { stage: 'Produksi', status: 'pending', notes: 'Menunggu file print sublimasi.' }, { stage: 'QC', status: 'pending', notes: 'Cek kesesuaian list nickname & size.' }] },
  { id: 'po-4', posNumber: 'POS-20260818-004', invoiceNumber: 'INV-20260818-004', posType: 'inhouse', customerName: 'Cafe Kopi Senja Nusantara', customerPhone: '081822334455', customerId: 'c4', teamName: 'Barista & Front-of-House Team', packageType: 'Reguler (7-10 hari kerja)', customerDeadline: '2026-08-18 19:00', fixDesignDeadline: '2026-08-12 12:00', fabricName: 'Canvas Twill Premium 12oz', productionType: 'Cetak Sablon DTF High-Res A3', date: '2026-08-11 10:00', subtotal: 5625000, discount: 0, grandTotal: 5625000, paidAmount: 3000000, remainingBalance: 2625000, paymentStatus: 'DP (Partial)', paymentType: 'Transfer', transferProofUrl: '/images/bukti_transfer_sample.png', transferRefNo: 'BCA-102938475', aiValidationStatus: 'validated', shiftId: 'sh-101', cashierName: 'Siti Kasir', isPickedUp: false, items: [{ id: 'i4', productId: '6', sku: 'APRON-CANVAS-BARISTA', name: 'Apron Barista Canvas 12oz + Logo Kopi Senja Sablon', qty: 75, unitPrice: 75000, subtotal: 5625000, costPrice: 35000 }], isPoGenerated: true, currentStage: 'Selesai', stageHistory: [{ stage: 'Sales', status: 'completed', completedAt: '2026-08-11 10:15', notes: 'DP Transfer BCA Rp 3.000.000 diterima.' }, { stage: 'Desain', status: 'completed', completedAt: '2026-08-12 11:30', notes: 'Pola apron canvas & posisi logo disetujui owner kafe.' }, { stage: 'Produksi', status: 'completed', completedAt: '2026-08-16 16:00', notes: 'Jahit kanvas & sablon DTF beres 75 pcs.' }, { stage: 'QC', status: 'completed', completedAt: '2026-08-17 14:00', notes: 'Lolos QC 100%. Tali gesper kulit & jahitan rapi.' }, { stage: 'Selesai', status: 'in_progress', assignedTo: 'Siti Kasir', notes: 'BARANG SIAP DI COUNTER TOKO. Menunggu owner kafe datang ambil & bayar sisa pelunasan Rp 2.625.000.' }] },
  { id: 'po-5', posNumber: 'POS-20260818-005', invoiceNumber: 'INV-20260818-005', posType: 'inhouse', customerName: 'SMA 1 Bina Bangsa (Panitia Dies Natalis)', customerPhone: '087811992288', customerId: 'c5', teamName: 'Panitia Dies Natalis 45', packageType: 'Reguler (7-10 hari kerja)', customerDeadline: '2026-08-18 18:00', fixDesignDeadline: '2026-08-10 12:00', fabricName: 'Fleece Heavyweight 330gsm', productionType: 'Bordir Komputer Precision', date: '2026-08-09 14:00', subtotal: 21600000, discount: 0, grandTotal: 21600000, paidAmount: 21600000, remainingBalance: 0, paymentStatus: 'Lunas', paymentType: 'Cash', aiValidationStatus: 'validated', shiftId: 'sh-101', cashierName: 'Siti Kasir', isPickedUp: false, items: [{ id: 'i5', productId: '7', sku: 'VARSITY-JACKET-FLEECE', name: 'Jaket Varsity Fleece Towel Embroidery Dies Natalis 45', qty: 120, unitPrice: 180000, subtotal: 21600000, costPrice: 95000 }], isPoGenerated: true, currentStage: 'Selesai', stageHistory: [{ stage: 'Sales', status: 'completed', completedAt: '2026-08-09 14:20', notes: 'Pembayaran Lunas Tunai Kasir Rp 21.600.000.' }, { stage: 'Desain', status: 'completed', completedAt: '2026-08-10 10:00', notes: 'Pola varsity navy-white bordir towel lolos ACC osis.' }, { stage: 'Produksi', status: 'completed', completedAt: '2026-08-16 18:00', notes: 'Selesai jahit & bordir towel 120 pcs.' }, { stage: 'QC', status: 'completed', completedAt: '2026-08-17 16:00', notes: 'Lolos QC 100%, kancing snap lancar & packing polybag rapi per size.' }, { stage: 'Selesai', status: 'in_progress', assignedTo: 'Siti Kasir', notes: 'SIAP PICKUP: Barang sudah diplastik dan siap diserahkan ke panitia OSIS sore nanti.' }] },
  { id: 'po-6', posNumber: 'POS-20260816-006', invoiceNumber: 'INV-20260816-006', posType: 'inhouse', customerName: 'PT Aksara Kreasi Visual', customerPhone: '081298765432', customerId: 'c6', teamName: 'Creative Design Studio', packageType: 'Reguler (7-10 hari kerja)', customerDeadline: '2026-08-16 17:00', fixDesignDeadline: '2026-08-09 12:00', fabricName: 'CVC Pique Premium 24s', productionType: 'Bordir Komputer Precision', date: '2026-08-08 10:00', subtotal: 5700000, discount: 0, grandTotal: 5700000, paidAmount: 5700000, remainingBalance: 0, paymentStatus: 'Lunas', paymentType: 'Cash', aiValidationStatus: 'validated', shiftId: 'sh-101', cashierName: 'Siti Kasir', isPickedUp: true, pickedUpAt: '2026-08-16 16:30', pickedUpBy: 'Kurir Internal Kantor (Pak Joko)', items: [{ id: 'i6', productId: '3', sku: 'POLO-CVC-PREMIUM', name: 'Polo Shirt CVC Pique Premium Bordir Logo Studio', qty: 60, unitPrice: 95000, subtotal: 5700000, costPrice: 48000 }], isPoGenerated: true, currentStage: 'Selesai', stageHistory: [{ stage: 'Sales', status: 'completed', completedAt: '2026-08-08 10:15', notes: 'Lunas Cash Rp 5.700.000.' }, { stage: 'Desain', status: 'completed', completedAt: '2026-08-09 11:00', notes: 'Bordir logo dada kiri diameter 7cm diapprove.' }, { stage: 'Produksi', status: 'completed', completedAt: '2026-08-15 15:00', notes: 'Selesai produksi polo 60 pcs.' }, { stage: 'QC', status: 'completed', completedAt: '2026-08-16 11:00', notes: 'Lolos QC & setrika uap.' }, { stage: 'Selesai', status: 'completed', completedAt: '2026-08-16 16:30', notes: 'SUDAH DISERAHKAN: Diambil oleh kurir kantor Pak Joko. Surat jalan ditandatangani.' }] },
  { id: 'po-7', posNumber: 'POS-20260817-007', invoiceNumber: 'INV-20260817-007', posType: 'inhouse', customerName: 'Event Organizer Harmoni Fest', customerPhone: '081399001122', customerId: 'c7', teamName: 'Crew Sound & Stage Event', packageType: 'Samber Nyawa (3 Hari Kilat)', customerDeadline: '2026-08-17 16:00', fixDesignDeadline: '2026-08-14 12:00', fabricName: 'Cotton Combed 24s Premium', productionType: 'Cetak Sablon DTF High-Res A3', date: '2026-08-14 08:00', subtotal: 14000000, discount: 0, grandTotal: 14000000, paidAmount: 14000000, remainingBalance: 0, paymentStatus: 'Lunas', paymentType: 'Transfer', transferProofUrl: '/images/bukti_transfer_sample.png', transferRefNo: 'BCA-992817263', aiValidationStatus: 'validated', shiftId: 'sh-101', cashierName: 'Siti Kasir', isPickedUp: true, pickedUpAt: '2026-08-17 15:15', pickedUpBy: 'Driver GrabExpress Instant (Bpk. Ahmad)', items: [{ id: 'i7a', productId: '1', sku: 'KAOS-COTTON-24S', name: 'Kaos Oversize Crew Harmoni Fest 2026', qty: 200, unitPrice: 60000, subtotal: 12000000, costPrice: 38000 }, { id: 'i7b', productId: '9', sku: 'SABLON-DTF-A3', name: 'Sablon DTF High-Res Full Color Logo Event', qty: 200, unitPrice: 10000, subtotal: 2000000, costPrice: 4500 }], isPoGenerated: true, currentStage: 'Selesai', stageHistory: [{ stage: 'Sales', status: 'completed', completedAt: '2026-08-14 08:30', notes: 'Lunas Transfer BCA Rp 14.000.000.' }, { stage: 'Desain', status: 'completed', completedAt: '2026-08-14 11:00', notes: 'Setting film DTF kilat 3 jam.' }, { stage: 'Produksi', status: 'completed', completedAt: '2026-08-16 20:00', notes: 'Cetak mesin DTF non-stop 200 pcs.' }, { stage: 'QC', status: 'completed', completedAt: '2026-08-17 12:00', notes: 'QC pass, packing 10 karung aman.' }, { stage: 'Selesai', status: 'completed', completedAt: '2026-08-17 15:15', notes: 'SUDAH DIAMBIL: Diserahkan ke driver GrabExpress menuju venue Bali Art Center.' }] },
  { id: 'po-8', posNumber: 'POS-20260817-008', invoiceNumber: 'INV-20260817-008', posType: 'inhouse', customerName: 'Komunitas Sepeda Sehat Sudirman', customerPhone: '081988776655', customerId: 'c8', teamName: 'Sudirman Road Bike Division', packageType: 'Ekspress (3-5 hari kerja)', customerDeadline: '2026-08-17 18:00', fixDesignDeadline: '2026-08-13 12:00', fabricName: 'Taslan Waterproof Ultra', productionType: 'Sablon DTF + Bordir Kombinasi', date: '2026-08-12 11:30', subtotal: 6400000, discount: 0, grandTotal: 6400000, paidAmount: 6400000, remainingBalance: 0, paymentStatus: 'Lunas', paymentType: 'Transfer', transferProofUrl: '/images/bukti_transfer_sample.png', transferRefNo: 'MANDIRI-554433221', aiValidationStatus: 'validated', shiftId: 'sh-101', cashierName: 'Siti Kasir', isPickedUp: true, pickedUpAt: '2026-08-17 17:45', pickedUpBy: 'Ketua Komunitas (Pak Rudi Hartono)', items: [{ id: 'i8', productId: '8', sku: 'WINDBREAKER-JACKET', name: 'Windbreaker Jacket Parasut Waterproof Bordir Reflektif', qty: 40, unitPrice: 160000, subtotal: 6400000, costPrice: 80000 }], isPoGenerated: true, currentStage: 'Selesai', stageHistory: [{ stage: 'Sales', status: 'completed', completedAt: '2026-08-12 11:45', notes: 'Lunas Transfer Mandiri Rp 6.400.000.' }, { stage: 'Desain', status: 'completed', completedAt: '2026-08-13 10:00', notes: 'Pita reflektif & logo komunitas diapprove.' }, { stage: 'Produksi', status: 'completed', completedAt: '2026-08-16 17:00', notes: 'Penjahitan taslan & seam sealing anti air beres.' }, { stage: 'QC', status: 'completed', completedAt: '2026-08-17 14:00', notes: 'Uji waterproof & zipper lolos QC.' }, { stage: 'Selesai', status: 'completed', completedAt: '2026-08-17 17:45', notes: 'SUDAH DIAMBIL: Diambil langsung oleh Pak Rudi di toko fisik POBO.' }] },
  { id: 'po-9', posNumber: 'POS-20260818-009', invoiceNumber: 'INV-20260818-009', posType: 'inhouse', customerName: 'Restoran Rasa Nusantara', customerPhone: '085611447788', customerId: 'c9', teamName: 'Kitchen & Waitress Staff', packageType: 'Reguler (7-10 hari kerja)', customerDeadline: '2026-08-27 17:00', fixDesignDeadline: '2026-08-16 12:00', fabricName: 'Drill Japan Premium', productionType: 'Bordir Komputer Precision', date: '2026-08-15 09:30', subtotal: 9600000, discount: 0, grandTotal: 9600000, paidAmount: 5000000, remainingBalance: 4600000, paymentStatus: 'DP (Partial)', paymentType: 'Transfer', transferProofUrl: '/images/bukti_transfer_sample.png', transferRefNo: 'BCA-665544332', aiValidationStatus: 'validated', shiftId: 'sh-101', cashierName: 'Siti Kasir', isPickedUp: false, items: [{ id: 'i9', productId: '5', sku: 'KEMEJA-DRILL-JAPAN', name: 'Seragam Kemeja PDH Drill Japan Kombinasi Kerah Batik', qty: 80, unitPrice: 120000, subtotal: 9600000, costPrice: 65000 }], isPoGenerated: true, vendorPoId: 'VPO-20260818-02', currentStage: 'Produksi', stageHistory: [{ stage: 'Sales', status: 'completed', completedAt: '2026-08-15 09:45', notes: 'DP Transfer BCA Rp 5.000.000 divalidasi.' }, { stage: 'Desain', status: 'completed', completedAt: '2026-08-16 11:30', notes: 'Pola kemeja & file bordir tajam siap jalan.' }, { stage: 'Produksi', assignedTo: 'Operator Hendra', assignedRole: 'Operator Produksi', assignedAt: '2026-08-17 08:30', status: 'in_progress', notes: 'SEDANG PROSES PRODUKSI: Kain drill sudah dipotong, sedang proses bordir dada & jahit massal di mesin vendor.' }, { stage: 'QC', status: 'pending', notes: 'Menunggu penjahitan selesai untuk inspeksi kancing & bordir.' }, { stage: 'Selesai', status: 'pending', notes: 'Packing rapi per nama staff.' }] },
  { id: 'po-10', posNumber: 'POS-20260818-010', invoiceNumber: 'INV-20260818-010', posType: 'inhouse', customerName: 'BEM FT Universitas Indonesia', customerPhone: '081288990011', customerId: 'c10', teamName: 'Pengurus Harian BEM FTUI 2026', packageType: 'Reguler (7-10 hari kerja)', customerDeadline: '2026-08-20 18:00', fixDesignDeadline: '2026-08-13 12:00', fabricName: 'Fleece Heavyweight 330gsm', productionType: 'Cetak Sablon DTF High-Res A3', date: '2026-08-12 14:00', subtotal: 28500000, discount: 0, grandTotal: 28500000, paidAmount: 15000000, remainingBalance: 13500000, paymentStatus: 'DP (Partial)', paymentType: 'Transfer', transferProofUrl: '/images/bukti_transfer_sample.png', transferRefNo: 'BRI-3322119988', aiValidationStatus: 'validated', shiftId: 'sh-101', cashierName: 'Siti Kasir', isPickedUp: false, items: [{ id: 'i10', productId: '2', sku: 'HOODIE-FLEECE-HEAVY', name: 'Hoodie Boxy Fleece Heavyweight 330gsm Sablon DTF BEM FTUI', qty: 150, unitPrice: 190000, subtotal: 28500000, costPrice: 95000 }], isPoGenerated: true, vendorPoId: 'VPO-20260818-03', currentStage: 'QC', stageHistory: [{ stage: 'Sales', status: 'completed', completedAt: '2026-08-12 14:30', notes: 'DP Transfer BRI Rp 15.000.000 diterima.' }, { stage: 'Desain', status: 'completed', completedAt: '2026-08-13 11:00', notes: 'Layout hoodie & sablon DTF artwork FTUI disetujui.' }, { stage: 'Produksi', status: 'completed', completedAt: '2026-08-17 19:00', notes: 'Penjahitan 150 pcs hoodie fleece dan sablon selesai.' }, { stage: 'QC', assignedTo: 'Ratna (QC Lead)', assignedRole: 'QC Inspector', assignedAt: '2026-08-18 08:30', status: 'in_progress', notes: 'SEDANG INSPEKSI QC: Uji kualitas jahitan obras, ketahanan sablon DTF cuci, pengecekan size chart XS-3XL & pembersihan sisa benang.' }, { stage: 'Selesai', status: 'pending', notes: 'Menunggu pelunasan sisa DP saat barang diambil panitia kampus.' }] },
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
    invoiceNumber: 'INV-20260818-001',
    customerName: 'PT Sentosa Maju Abadi',
    status: 'active',
    createdAt: '2026-08-18 08:30',
    lastMessageAt: '2026-08-18 08:35',
    members: [
      { name: 'Siti Kasir', role: 'Sales', joinedAt: '2026-08-18 08:30' },
      { name: 'Budi (Lead Designer)', role: 'Desain', joinedAt: '2026-08-18 08:32' },
    ],
  },
  {
    id: 'room-po-2',
    orderId: 'po-2',
    invoiceNumber: 'INV-20260818-002',
    customerName: 'Komunitas Motor Brotherhood',
    status: 'active',
    createdAt: '2026-08-18 09:00',
    lastMessageAt: '2026-08-18 09:18',
    members: [
      { name: 'Siti Kasir', role: 'Sales', joinedAt: '2026-08-18 09:00' },
      { name: 'Budi (Lead Designer)', role: 'Desain', joinedAt: '2026-08-18 09:15' },
    ],
  },
  {
    id: 'room-po-3',
    orderId: 'po-3',
    invoiceNumber: 'INV-20260818-003',
    customerName: 'Tim Esports Phantom Wolf',
    status: 'active',
    createdAt: '2026-08-18 09:20',
    lastMessageAt: '2026-08-18 09:25',
    members: [
      { name: 'Siti Kasir', role: 'Sales', joinedAt: '2026-08-18 09:20' },
    ],
  },
  {
    id: 'room-po-4',
    orderId: 'po-4',
    invoiceNumber: 'INV-20260818-004',
    customerName: 'Cafe Kopi Senja Nusantara',
    status: 'active',
    createdAt: '2026-08-11 10:00',
    lastMessageAt: '2026-08-17 14:10',
    members: [
      { name: 'Siti Kasir', role: 'Sales', joinedAt: '2026-08-11 10:00' },
      { name: 'Budi (Lead Designer)', role: 'Desain', joinedAt: '2026-08-11 11:00' },
      { name: 'Operator Hendra', role: 'Produksi', joinedAt: '2026-08-12 14:00' },
      { name: 'Ratna (QC Lead)', role: 'QC', joinedAt: '2026-08-17 14:00' },
    ],
  },
  {
    id: 'room-po-5',
    orderId: 'po-5',
    invoiceNumber: 'INV-20260818-005',
    customerName: 'SMA 1 Bina Bangsa (Panitia Dies Natalis)',
    status: 'active',
    createdAt: '2026-08-09 14:00',
    lastMessageAt: '2026-08-17 16:30',
    members: [
      { name: 'Siti Kasir', role: 'Sales', joinedAt: '2026-08-09 14:00' },
      { name: 'Doni Designer', role: 'Desain', joinedAt: '2026-08-10 09:00' },
      { name: 'Operator Hendra', role: 'Produksi', joinedAt: '2026-08-11 08:00' },
      { name: 'Ratna (QC Lead)', role: 'QC', joinedAt: '2026-08-17 16:00' },
    ],
  },
  {
    id: 'room-po-6',
    orderId: 'po-6',
    invoiceNumber: 'INV-20260816-006',
    customerName: 'PT Aksara Kreasi Visual',
    status: 'archived',
    createdAt: '2026-08-08 10:00',
    lastMessageAt: '2026-08-16 16:35',
    members: [
      { name: 'Siti Kasir', role: 'Sales', joinedAt: '2026-08-08 10:00' },
      { name: 'Budi (Lead Designer)', role: 'Desain', joinedAt: '2026-08-08 11:00' },
      { name: 'Ratna (QC Lead)', role: 'QC', joinedAt: '2026-08-16 11:00' },
    ],
  },
  {
    id: 'room-po-7',
    orderId: 'po-7',
    invoiceNumber: 'INV-20260817-007',
    customerName: 'Event Organizer Harmoni Fest',
    status: 'archived',
    createdAt: '2026-08-14 08:00',
    lastMessageAt: '2026-08-17 15:20',
    members: [
      { name: 'Siti Kasir', role: 'Sales', joinedAt: '2026-08-14 08:00' },
      { name: 'Andi (Vector & DTF)', role: 'Desain', joinedAt: '2026-08-14 09:00' },
      { name: 'Operator Hendra', role: 'Produksi', joinedAt: '2026-08-14 12:00' },
    ],
  },
  {
    id: 'room-po-8',
    orderId: 'po-8',
    invoiceNumber: 'INV-20260817-008',
    customerName: 'Komunitas Sepeda Sehat Sudirman',
    status: 'archived',
    createdAt: '2026-08-12 11:30',
    lastMessageAt: '2026-08-17 17:50',
    members: [
      { name: 'Siti Kasir', role: 'Sales', joinedAt: '2026-08-12 11:30' },
      { name: 'Sarah (3D Specialist)', role: 'Desain', joinedAt: '2026-08-12 13:00' },
    ],
  },
  {
    id: 'room-po-9',
    orderId: 'po-9',
    invoiceNumber: 'INV-20260818-009',
    customerName: 'Restoran Rasa Nusantara',
    status: 'active',
    createdAt: '2026-08-15 09:30',
    lastMessageAt: '2026-08-17 11:45',
    members: [
      { name: 'Siti Kasir', role: 'Sales', joinedAt: '2026-08-15 09:30' },
      { name: 'Budi (Lead Designer)', role: 'Desain', joinedAt: '2026-08-15 11:00' },
      { name: 'Operator Hendra', role: 'Produksi', joinedAt: '2026-08-17 08:30' },
    ],
  },
  {
    id: 'room-po-10',
    orderId: 'po-10',
    invoiceNumber: 'INV-20260818-010',
    customerName: 'BEM FT Universitas Indonesia',
    status: 'active',
    createdAt: '2026-08-12 14:00',
    lastMessageAt: '2026-08-18 08:45',
    members: [
      { name: 'Siti Kasir', role: 'Sales', joinedAt: '2026-08-12 14:00' },
      { name: 'Doni Designer', role: 'Desain', joinedAt: '2026-08-12 16:00' },
      { name: 'Operator Hendra', role: 'Produksi', joinedAt: '2026-08-14 08:00' },
      { name: 'Ratna (QC Lead)', role: 'QC', joinedAt: '2026-08-18 08:30' },
    ],
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    roomId: 'room-po-1',
    senderName: 'System Bot',
    senderRole: 'System',
    text: 'Group Chat Proyek otomatis dibuat untuk pesanan INV-20260818-001 (PT Sentosa Maju Abadi). Status: Menunggu Pembayaran DP.',
    timestamp: '08:30',
    isSystemEvent: true,
  },
  {
    id: 'msg-2',
    roomId: 'room-po-1',
    senderName: 'Siti Kasir',
    senderRole: 'Sales',
    text: 'Invoice INV-20260818-001 sudah diterbitkan & dikirim ke finance PT Sentosa Maju Abadi. Mohon tim desain siap-siap bila DP masuk.',
    timestamp: '08:35',
  },
  {
    id: 'msg-3',
    roomId: 'room-po-2',
    senderName: 'System Bot',
    senderRole: 'System',
    text: 'Group Chat Proyek otomatis dibuat untuk pesanan INV-20260818-002 (Komunitas Motor Brotherhood). DP Rp 2.500.000 (BCA) VALID.',
    timestamp: '09:00',
    isSystemEvent: true,
  },
  {
    id: 'msg-4',
    roomId: 'room-po-2',
    senderName: 'Siti Kasir',
    senderRole: 'Sales',
    text: 'Klien minta efek glow-in-the-dark pada logo elang di punggung dan size chart S-3XL 50 pcs. Deadline fix desain jam 12:00 siang ini.',
    timestamp: '09:05',
  },
  {
    id: 'msg-5',
    roomId: 'room-po-2',
    senderName: 'System Bot',
    senderRole: 'System',
    text: 'Budi (Lead Designer) telah mengambil (Take Quest) proyek ini.',
    timestamp: '09:15',
    isSystemEvent: true,
  },
  {
    id: 'msg-6',
    roomId: 'room-po-2',
    senderName: 'Budi (Lead Designer)',
    senderRole: 'Desain',
    text: 'Siap mbak Siti, sedang saya render mockup 3D dan pecah file cetak DTF A3 resolusi 300 DPI.',
    timestamp: '09:18',
  },
  {
    id: 'msg-7',
    roomId: 'room-po-3',
    senderName: 'System Bot',
    senderRole: 'System',
    text: 'Group Chat Proyek dibuat untuk INV-20260818-003 (Tim Esports Phantom Wolf). DP Mandiri Rp 3.000.000 VALID. Tugas Desain siap diambil.',
    timestamp: '09:20',
    isSystemEvent: true,
  },
  {
    id: 'msg-8',
    roomId: 'room-po-3',
    senderName: 'Siti Kasir',
    senderRole: 'Sales',
    text: 'Paket Samber Nyawa 35 pcs Jersey Dryfit Milano Sublimasi. Font nickname pemain harus font gaming futuristic.',
    timestamp: '09:25',
  },
  {
    id: 'msg-9',
    roomId: 'room-po-10',
    senderName: 'System Bot',
    senderRole: 'System',
    text: 'Pesanan INV-20260818-010 (BEM FTUI 150 pcs Hoodie Fleece) telah masuk tahap Quality Control (QC).',
    timestamp: '08:30',
    isSystemEvent: true,
  },
  {
    id: 'msg-10',
    roomId: 'room-po-10',
    senderName: 'Ratna (QC Lead)',
    senderRole: 'QC',
    text: 'Sedang inspeksi 150 pcs hoodie fleece FTUI. Jahitan obras aman, sablon DTF lolos uji rekat & setrika. Siap packing kardus rapi.',
    timestamp: '08:45',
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
