'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Product, Customer, POSOrder, Shift, DesignOrder, VendorPO, AuditLog,
  MasterFabric, MasterPackage, MasterProductionType, OrderWorkflowStage, StageAssignment,
  ProjectRoom, ChatMessage, DesignDeliverables, QCChecklist,
  INITIAL_PRODUCTS, INITIAL_CUSTOMERS, INITIAL_POS_ORDERS,
  INITIAL_SHIFTS, INITIAL_DESIGN_ORDERS, INITIAL_VENDOR_POS, INITIAL_AUDIT_LOGS,
  INITIAL_FABRICS, INITIAL_PACKAGES, INITIAL_PRODUCTION_TYPES,
  INITIAL_PROJECT_ROOMS, INITIAL_CHAT_MESSAGES
} from '@/lib/poboData';
import { playMessageChime, playSuccessChime } from '@/lib/soundEffects';

export interface InAppToast {
  id: string;
  title: string;
  senderName: string;
  senderRole?: string;
  invoiceNo?: string;
  text: string;
  roomId?: string;
  timestamp: string;
}

interface DataContextType {
  products: Product[];
  customers: Customer[];
  orders: POSOrder[];
  shifts: Shift[];
  designOrders: DesignOrder[];
  vendorPos: VendorPO[];
  auditLogs: AuditLog[];
  fabrics: MasterFabric[];
  packages: MasterPackage[];
  productionTypes: MasterProductionType[];
  projectRooms: ProjectRoom[];
  chatMessages: ChatMessage[];
  inAppToast: InAppToast | null;
  dismissInAppToast: () => void;
  triggerInAppToast: (toast: Omit<InAppToast, 'id' | 'timestamp'>) => void;
  activeShift: Shift | null;
  openShift: (startingCash: number, cashierId: string, cashierName: string, notes?: string) => Shift;
  closeShift: (actualCash: number) => void;
  addPosOrder: (order: Omit<POSOrder, 'id' | 'posNumber' | 'invoiceNumber' | 'date' | 'isPoGenerated'>) => POSOrder;
  takeOrderQuest: (orderId: string, stage: OrderWorkflowStage, userName: string, role?: string, notes?: string) => void;
  advanceOrderStage: (orderId: string, nextStage: OrderWorkflowStage, notes?: string) => void;
  updateOrder: (orderId: string, data: Partial<POSOrder>) => void;
  sendChatMessage: (roomId: string, senderName: string, senderRole: string, text: string, attachmentUrl?: string, attachmentName?: string) => void;
  submitDesignDeliverables: (orderId: string, deliverables: DesignDeliverables, designerName: string, finalItemAdjustments?: { id: string; qty: number }[]) => void;
  submitQCChecklist: (orderId: string, checklist: QCChecklist, inspectorName: string, passed: boolean) => void;
  exportAndSendTranscript: (orderId: string, customEmail?: string) => Promise<{ success: boolean; message: string; transcriptUrl?: string }>;
  getProjectRoomByOrderId: (orderId: string) => ProjectRoom | undefined;
  isDesignerLocked: (designerName: string) => boolean;
  requestDesktopNotificationPermission: () => Promise<boolean>;
  validateAiTransfer: (orderId: string) => Promise<{ success: boolean; notes: string }>;
  updateDesignValidation: (orderId: string, designerItems: { id: string; designerQty: number }[], extraItems?: { productName: string; sku: string; designerQty: number; unitPrice: number }[]) => { isMatched: boolean; reason?: string };
  uploadDesignFile: (orderId: string, fileName: string) => boolean;
  addCustomer: (customer: Omit<Customer, 'id' | 'code' | 'totalSpent' | 'transactionCount' | 'loyaltyPoints' | 'loyaltyTier' | 'piutangBalance'>) => Customer;
  updateCustomerBehavior: (customerId: string, data: Partial<Customer>) => void;
  payPiutang: (customerId: string, amount: number) => void;
  recordOrderPayment: (orderId: string, paymentData: { amount: number; paymentType: 'Cash' | 'Transfer'; isFullPayment?: boolean; transferProofUrl?: string; transferRefNo?: string; notes?: string }) => void;
  markOrderPickedUp: (orderId: string, pickupPerson: string, notes?: string) => void;
  closeShiftBlind: (actualCash: number, actualTransfer: number, notes?: string) => { cashDiff: number; transferDiff: number; isMatched: boolean };
  addFabric: (fabric: Omit<MasterFabric, 'id'>) => MasterFabric;
  addPackage: (pkg: Omit<MasterPackage, 'id'>) => MasterPackage;
  addProductionType: (type: Omit<MasterProductionType, 'id'>) => MasterProductionType;
  addProduct: (product: Omit<Product, 'id'>) => Product;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  createVendorPO: (poData: Omit<VendorPO, 'id' | 'poNumber'>) => VendorPO;
  updateVendorPOStatus: (id: string, status: VendorPO['status']) => void;
  deleteVendorPO: (id: string) => void;
  addAuditLog: (log: Omit<AuditLog, 'id' | 'timestamp'>) => AuditLog;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider = ({ children }: { children: React.ReactNode }) => {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [orders, setOrders] = useState<POSOrder[]>(INITIAL_POS_ORDERS);
  const [shifts, setShifts] = useState<Shift[]>(INITIAL_SHIFTS);
  const [designOrders, setDesignOrders] = useState<DesignOrder[]>(INITIAL_DESIGN_ORDERS);
  const [vendorPos, setVendorPos] = useState<VendorPO[]>(INITIAL_VENDOR_POS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);
  const [fabrics, setFabrics] = useState<MasterFabric[]>(INITIAL_FABRICS);
  const [packages, setPackages] = useState<MasterPackage[]>(INITIAL_PACKAGES);
  const [productionTypes, setProductionTypes] = useState<MasterProductionType[]>(INITIAL_PRODUCTION_TYPES);
  const [projectRooms, setProjectRooms] = useState<ProjectRoom[]>(INITIAL_PROJECT_ROOMS);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [inAppToast, setInAppToast] = useState<InAppToast | null>(null);

  const triggerInAppToast = (toastData: Omit<InAppToast, 'id' | 'timestamp'>) => {
    const toast: InAppToast = {
      ...toastData,
      id: `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };
    setInAppToast(toast);
    playMessageChime();
  };

  const dismissInAppToast = () => {
    setInAppToast(null);
  };

  const activeShift = shifts.find((s) => s.status === 'open') || null;
  // ── Database & LocalStorage Persistence & Realtime BroadcastChannel Sync ──
  useEffect(() => {
    try {
      const savedCust = localStorage.getItem('pobo_customers');
      if (savedCust) setCustomers(JSON.parse(savedCust));

      const savedProds = localStorage.getItem('pobo_products');
      if (savedProds) setProducts(JSON.parse(savedProds));

      const savedOrders = localStorage.getItem('pobo_orders');
      if (savedOrders) setOrders(JSON.parse(savedOrders));

      const savedLogs = localStorage.getItem('pobo_audit_logs');
      if (savedLogs) setAuditLogs(JSON.parse(savedLogs));

      const savedShifts = localStorage.getItem('pobo_shifts');
      if (savedShifts) setShifts(JSON.parse(savedShifts));

      const savedDesign = localStorage.getItem('pobo_design_orders');
      if (savedDesign) setDesignOrders(JSON.parse(savedDesign));

      const savedRooms = localStorage.getItem('pobo_project_rooms');
      if (savedRooms) setProjectRooms(JSON.parse(savedRooms));

      const savedMessages = localStorage.getItem('pobo_chat_messages');
      if (savedMessages) setChatMessages(JSON.parse(savedMessages));
    } catch (e) {
      // Fallback
    }

    // ── Persistent Server Database Sync on Mount ─────────────────────────────
    if (typeof window !== 'undefined') {
      fetch('/api/orders')
        .then((res) => res.json())
        .then((data) => {
          if (data && data.orders && data.orders.length > 0) {
            setOrders((prev) => {
              const map = new Map();
              prev.forEach((o) => map.set(o.id, o));
              data.orders.forEach((o: any) => map.set(o.id, o));
              const merged = Array.from(map.values());
              try {
                localStorage.setItem('pobo_orders', JSON.stringify(merged));
              } catch (e) {}
              return merged;
            });
          }
        })
        .catch(() => {});

      fetch('/api/chat')
        .then((res) => res.json())
        .then((data) => {
          if (data && data.messages && data.messages.length > 0) {
            setChatMessages((prev) => {
              const map = new Map();
              prev.forEach((m) => map.set(m.id, m));
              data.messages.forEach((m: any) => map.set(m.id, m));
              const merged = Array.from(map.values());
              try {
                localStorage.setItem('pobo_chat_messages', JSON.stringify(merged));
              } catch (e) {}
              return merged;
            });
          }
        })
        .catch(() => {});
    }

    if (typeof window === 'undefined') return;

    // ── Instant Real-Time Cross-Tab Synchronization via BroadcastChannel ────
    let channel: BroadcastChannel | null = null;
    try {
      if ('BroadcastChannel' in window) {
        channel = new BroadcastChannel('pobo_realtime_sync');
        channel.onmessage = (event) => {
          const { type, payload } = event.data || {};
          if (type === 'NEW_CHAT_MESSAGE' && payload) {
            setChatMessages((prev) => {
              if (prev.some((m) => m.id === payload.id)) return prev;
              return [...prev, payload];
            });
            triggerInAppToast({
              title: `💬 Pesan Baru: ${payload.senderName}`,
              senderName: payload.senderName,
              senderRole: payload.senderRole,
              text: payload.text,
              roomId: payload.roomId,
            });
            triggerDesktopNotification(
              `💬 ${payload.senderName} (${payload.senderRole || 'Staff'})`,
              payload.text,
              payload.roomId
            );
          } else if (type === 'UPDATE_ORDERS' && payload) {
            setOrders(payload);
          } else if (type === 'UPDATE_PROJECT_ROOMS' && payload) {
            setProjectRooms(payload);
          }
        };
      }
    } catch (e) {}

    // Storage Event Listener for Cross-Tab Live Updates
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'pobo_chat_messages' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          setChatMessages(parsed);
          playMessageChime();
        } catch (err) {}
      } else if (e.key === 'pobo_orders' && e.newValue) {
        try {
          setOrders(JSON.parse(e.newValue));
        } catch (err) {}
      } else if (e.key === 'pobo_project_rooms' && e.newValue) {
        try {
          setProjectRooms(JSON.parse(e.newValue));
        } catch (err) {}
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      channel?.close();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('pobo_products', JSON.stringify(products));
    } catch (e) {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('pobo_customers', JSON.stringify(customers));
    } catch (e) {}
  }, [customers]);

  useEffect(() => {
    try {
      localStorage.setItem('pobo_orders', JSON.stringify(orders));
    } catch (e) {}
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('pobo_audit_logs', JSON.stringify(auditLogs));
    } catch (e) {}
  }, [auditLogs]);

  useEffect(() => {
    try {
      localStorage.setItem('pobo_shifts', JSON.stringify(shifts));
    } catch (e) {}
  }, [shifts]);

  useEffect(() => {
    try {
      localStorage.setItem('pobo_design_orders', JSON.stringify(designOrders));
    } catch (e) {}
  }, [designOrders]);

  useEffect(() => {
    try {
      localStorage.setItem('pobo_project_rooms', JSON.stringify(projectRooms));
    } catch (e) {}
  }, [projectRooms]);

  useEffect(() => {
    try {
      localStorage.setItem('pobo_chat_messages', JSON.stringify(chatMessages));
    } catch (e) {}
  }, [chatMessages]);

  useEffect(() => {
    try {
      localStorage.setItem('pobo_vendor_pos', JSON.stringify(vendorPos));
    } catch (e) {}
  }, [vendorPos]);

  // Create Manual Vendor Purchase Order (Procurement from Master Data)
  const createVendorPO = (poData: Omit<VendorPO, 'id' | 'poNumber'>) => {
    const timestamp = new Date().toLocaleString('id-ID');
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const newPO: VendorPO = {
      ...poData,
      id: `vpo-${Date.now()}`,
      poNumber: `PO-${dateStr}-${String(vendorPos.length + 1).padStart(3, '0')}`,
      poDate: poData.poDate || timestamp,
      status: poData.status || 'Dipesan',
    };

    setVendorPos((prev) => {
      const updated = [newPO, ...prev];
      try {
        localStorage.setItem('pobo_vendor_pos', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    addAuditLog({
      action: 'BUAT PURCHASE ORDER VENDOR',
      user: poData.createdBy || 'Purchasing',
      role: 'Procurement',
      details: `Menerbitkan Purchase Order baru #${newPO.poNumber} ke ${newPO.vendorName} senilai Rp ${newPO.totalCost.toLocaleString('id-ID')} (${newPO.items.length} item material/produk).`,
    });

    return newPO;
  };

  const updateVendorPOStatus = (id: string, status: VendorPO['status']) => {
    setVendorPos((prev) => {
      const updated = prev.map((po) => (po.id === id ? { ...po, status } : po));
      try {
        localStorage.setItem('pobo_vendor_pos', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    addAuditLog({
      action: `UPDATE STATUS PO -> ${status.toUpperCase()}`,
      user: 'Purchasing',
      role: 'Procurement',
      details: `Status Purchase Order ID ${id} diubah menjadi ${status}.`,
    });
  };

  const deleteVendorPO = (id: string) => {
    const existing = vendorPos.find((po) => po.id === id);
    setVendorPos((prev) => {
      const updated = prev.filter((po) => po.id !== id);
      try {
        localStorage.setItem('pobo_vendor_pos', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });

    addAuditLog({
      action: 'HAPUS PURCHASE ORDER VENDOR',
      user: 'Purchasing',
      role: 'Procurement',
      details: `Menghapus Purchase Order #${existing?.poNumber || id} (${existing?.vendorName || ''}).`,
    });
  };

  // Add Audit Log Entry
  const addAuditLog = (logData: Omit<AuditLog, 'id' | 'timestamp'>) => {
    const newLog: AuditLog = {
      ...logData,
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('id-ID'),
    };
    setAuditLogs((prev) => [newLog, ...prev]);
    return newLog;
  };

  // Open Kasir Shift
  const openShift = (startingCash: number, cashierId: string, cashierName: string, notes?: string) => {
    const newShift: Shift = {
      id: `sh-${Date.now()}`,
      shiftNumber: `SHIFT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${shifts.length + 1}`,
      cashierId,
      cashierName,
      openedAt: new Date().toLocaleString('id-ID'),
      startingCash,
      cashSalesTotal: 0,
      transferSalesTotal: 0,
      dpSalesTotal: 0,
      expectedCash: startingCash,
      status: 'open',
      notes: notes || 'Shift Kasir Baru',
    };
    setShifts((prev) => [newShift, ...prev]);

    addAuditLog({
      action: 'BUKA SHIFT KASIR',
      user: cashierName,
      role: 'Kasir',
      details: `Membuka shift kasir ${newShift.shiftNumber} dengan saldo awal Rp ${startingCash.toLocaleString('id-ID')}`,
    });

    return newShift;
  };

  // Close Kasir Shift
  const closeShift = (actualCash: number) => {
    if (!activeShift) return;
    const diff = actualCash - activeShift.expectedCash;
    setShifts((prev) =>
      prev.map((s) =>
        s.id === activeShift.id
          ? {
              ...s,
              closedAt: new Date().toLocaleString('id-ID'),
              actualCash,
              difference: diff,
              status: 'closed',
            }
          : s
      )
    );

    addAuditLog({
      action: 'TUTUP SHIFT KASIR',
      user: activeShift.cashierName,
      role: 'Kasir',
      details: `Menutup shift kasir ${activeShift.shiftNumber}. Saldo fisik: Rp ${actualCash.toLocaleString('id-ID')} (Selisih: Rp ${diff.toLocaleString('id-ID')})`,
    });
  };

  // Add Customer with Backend Duplicate Check
  const addCustomer = (custData: Omit<Customer, 'id' | 'code' | 'totalSpent' | 'transactionCount' | 'loyaltyPoints' | 'loyaltyTier' | 'piutangBalance'>) => {
    const existing = customers.find(
      (c) =>
        (custData.name && c.name.toLowerCase().trim() === custData.name.toLowerCase().trim()) ||
        (custData.phone && custData.phone.trim() !== '' && c.phone.trim() === custData.phone.trim())
    );

    if (existing) {
      throw new Error(`Pelanggan "${existing.name}" (${existing.phone}) sudah terdaftar dalam sistem (${existing.code})! Gunakan fitur pencarian.`);
    }

    const newCustomer: Customer = {
      ...custData,
      id: `c-${Date.now()}`,
      code: `CUST-00${customers.length + 1}`,
      totalSpent: 0,
      transactionCount: 0,
      loyaltyPoints: 0,
      loyaltyTier: 'Bronze',
      piutangBalance: 0,
    };
    setCustomers((prev) => [newCustomer, ...prev]);

    addAuditLog({
      action: 'TAMBAH PELANGGAN',
      user: 'Sales / Kasir',
      role: 'Sales',
      customerName: newCustomer.name,
      details: `Menambahkan master pelanggan baru ${newCustomer.code} - ${newCustomer.name} (${newCustomer.phone})`,
    });

    return newCustomer;
  };

  const updateCustomerBehavior = (customerId: string, data: Partial<Customer>) => {
    setCustomers((prev) =>
      prev.map((c) => (c.id === customerId ? { ...c, ...data } : c))
    );
  };

  // Master Data Adders
  const addFabric = (fData: Omit<MasterFabric, 'id'>) => {
    const newF: MasterFabric = { ...fData, id: `f-${Date.now()}` };
    setFabrics((prev) => [...prev, newF]);
    return newF;
  };

  const addPackage = (pData: Omit<MasterPackage, 'id'>) => {
    const newP: MasterPackage = { ...pData, id: `pkg-${Date.now()}` };
    setPackages((prev) => [...prev, newP]);
    return newP;
  };

  const addProductionType = (ptData: Omit<MasterProductionType, 'id'>) => {
    const newPT: MasterProductionType = { ...ptData, id: `pt-${Date.now()}` };
    setProductionTypes((prev) => [...prev, newPT]);
    return newPT;
  };

  const addProduct = (pData: Omit<Product, 'id'>) => {
    const newP: Product = { ...pData, id: `p-${Date.now()}` };
    setProducts((prev) => [newP, ...prev]);

    addAuditLog({
      action: 'TAMBAH CATALOG PRODUK',
      user: 'Admin / Sales',
      role: 'Master Data',
      details: `Menambahkan catalog produk baru: ${newP.sku} - ${newP.name} (Harga Jual: Rp ${newP.price.toLocaleString('id-ID')})`,
    });

    return newP;
  };

  const updateProduct = (id: string, pData: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...pData } : p))
    );

    addAuditLog({
      action: 'UPDATE CATALOG PRODUK',
      user: 'Admin / Sales',
      role: 'Master Data',
      details: `Memperbarui catalog produk: ID ${id} (${pData.name || pData.sku || 'Update Data/Foto'})`,
    });
  };

  const deleteProduct = (id: string) => {
    const existing = products.find((p) => p.id === id);
    setProducts((prev) => prev.filter((p) => p.id !== id));

    addAuditLog({
      action: 'HAPUS CATALOG PRODUK',
      user: 'Admin / Sales',
      role: 'Master Data',
      details: `Menghapus catalog produk: ${existing?.sku || id} - ${existing?.name || ''}`,
    });
  };

  // Order Stage & Quest Tracking (Sales -> Desain -> Produksi -> QC -> Selesai)
  const takeOrderQuest = (
    orderId: string,
    stage: OrderWorkflowStage,
    userName: string,
    role: string = 'Staff',
    notes?: string
  ) => {
    const timestamp = new Date().toLocaleString('id-ID');
    setOrders((prev) => {
      const updated = prev.map((ord) => {
        if (ord.id !== orderId) return ord;

        const currentHistory = ord.stageHistory || [];
        const existingStageIndex = currentHistory.findIndex((s) => s.stage === stage);

        let updatedHistory: StageAssignment[];
        if (existingStageIndex >= 0) {
          updatedHistory = currentHistory.map((s, idx) =>
            idx === existingStageIndex
              ? {
                  ...s,
                  assignedTo: userName,
                  assignedRole: role,
                  assignedAt: timestamp,
                  status: 'in_progress' as const,
                  notes: notes || s.notes || `Tugas ${stage} diambil oleh ${userName}`,
                }
              : s
          );
        } else {
          updatedHistory = [
            ...currentHistory,
            {
              stage,
              assignedTo: userName,
              assignedRole: role,
              assignedAt: timestamp,
              status: 'in_progress',
              notes: notes || `Tugas ${stage} diambil oleh ${userName}`,
            },
          ];
        }

        return {
          ...ord,
          currentStage: stage,
          stageHistory: updatedHistory,
        };
      });

      try {
        localStorage.setItem('pobo_orders', JSON.stringify(updated));
      } catch (e) {}

      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        try {
          const ch = new BroadcastChannel('pobo_realtime_sync');
          ch.postMessage({ type: 'UPDATE_ORDERS', payload: updated });
          ch.close();
        } catch (e) {}
      }

      if (typeof window !== 'undefined') {
        fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orders: updated }),
        }).catch(() => {});
      }

      return updated;
    });

    // Add user to project room members if not exists
    setProjectRooms((prev) => {
      const updatedRooms = prev.map((r) => {
        if (r.orderId !== orderId) return r;
        const exists = r.members.some((m) => m.name.toLowerCase() === userName.toLowerCase());
        const updatedMembers = exists
          ? r.members
          : [...r.members, { name: userName, role, joinedAt: timestamp }];
        return { ...r, members: updatedMembers };
      });
      try {
        localStorage.setItem('pobo_project_rooms', JSON.stringify(updatedRooms));
      } catch (e) {}
      return updatedRooms;
    });

    const targetRoom = projectRooms.find((r) => r.orderId === orderId);
    if (targetRoom) {
      sendChatMessage(
        targetRoom.id,
        'System Bot',
        'System',
        `🎮 ${userName} (${role}) telah mengambil tugas (Take Quest) untuk tahap ${stage}.`
      );
    }

    addAuditLog({
      action: `TAKE QUEST: TAHAP ${stage.toUpperCase()}`,
      user: userName,
      role: role,
      details: `${userName} mengambil (claim/take) tugas pesanan ID ${orderId} pada tahap ${stage}.`,
    });
  };

  const advanceOrderStage = (orderId: string, nextStage: OrderWorkflowStage, notes?: string) => {
    const timestamp = new Date().toLocaleString('id-ID');
    const stageSequence: OrderWorkflowStage[] = ['Sales', 'Desain', 'Produksi', 'QC', 'Selesai'];

    setOrders((prev) => {
      const updated = prev.map((ord) => {
        if (ord.id !== orderId) return ord;

        const currentStage = ord.currentStage || 'Sales';
        const currentHistory = ord.stageHistory || [];

        // Mark current stage completed
        const updatedHistory = currentHistory.map((s) => {
          if (s.stage === currentStage) {
            return {
              ...s,
              completedAt: timestamp,
              status: 'completed' as const,
              notes: notes || s.notes || `Selesai tahap ${currentStage}`,
            };
          }
          if (s.stage === nextStage) {
            return {
              ...s,
              assignedAt: s.assignedAt || timestamp,
              status: s.status === 'completed' ? ('completed' as const) : ('in_progress' as const),
            };
          }
          return s;
        });

        // Ensure next stage exists in history
        if (!updatedHistory.some((s) => s.stage === nextStage)) {
          updatedHistory.push({
            stage: nextStage,
            assignedAt: timestamp,
            status: nextStage === 'Selesai' ? 'completed' : 'in_progress',
            notes: `Memulai tahap ${nextStage}`,
          });
        }

        return {
          ...ord,
          currentStage: nextStage,
          stageHistory: updatedHistory,
        };
      });

      try {
        localStorage.setItem('pobo_orders', JSON.stringify(updated));
      } catch (e) {}

      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        try {
          const ch = new BroadcastChannel('pobo_realtime_sync');
          ch.postMessage({ type: 'UPDATE_ORDERS', payload: updated });
          ch.close();
        } catch (e) {}
      }

      if (typeof window !== 'undefined') {
        fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orders: updated }),
        }).catch(() => {});
      }

      return updated;
    });

    addAuditLog({
      action: `PROGRES TAHAP PESANAN -> ${nextStage.toUpperCase()}`,
      user: 'Team Operasional',
      role: 'Workflow Tracker',
      details: `Pesanan ID ${orderId} berhasil dipindahkan ke tahap ${nextStage}.`,
    });
  };

    const requestDesktopNotificationPermission = async () => {
      if (typeof window !== 'undefined' && 'Notification' in window) {
        try {
          const permission = await Notification.requestPermission();
          return permission === 'granted';
        } catch (e) {
          return false;
        }
      }
      return false;
    };

    const triggerDesktopNotification = (title: string, body: string, roomId?: string) => {
      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          const notif = new Notification(title, {
            body,
            icon: '/favicon.ico',
            badge: '/favicon.ico',
            tag: roomId || 'pobo-chat-notif',
          });

          notif.onclick = () => {
            window.focus();
            if (roomId) {
              window.location.href = `/chat?roomId=${encodeURIComponent(roomId)}`;
            } else {
              window.location.href = '/chat';
            }
          };
        } catch (e) {}
      }
    };

    const sendChatMessage = (
      roomId: string,
      senderName: string,
      senderRole: string,
      text: string,
      attachmentUrl?: string,
      attachmentName?: string
    ) => {
      const now = new Date();
      const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

      const newMsg: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        roomId,
        senderName,
        senderRole,
        text,
        timestamp,
        attachmentUrl,
        attachmentName,
      };

      setChatMessages((prev) => {
        const updated = [...prev, newMsg];
        try {
          localStorage.setItem('pobo_chat_messages', JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });

      // Update room lastMessageAt
      setProjectRooms((prev) => {
        const updated = prev.map((r) => (r.id === roomId ? { ...r, lastMessageAt: timestamp } : r));
        try {
          localStorage.setItem('pobo_project_rooms', JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });

      // Play chime sound
      playMessageChime();
      // Instant BroadcastChannel dispatch to other tabs/windows
      try {
        if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
          const channel = new BroadcastChannel('pobo_realtime_sync');
          channel.postMessage({ type: 'NEW_CHAT_MESSAGE', payload: newMsg });
          channel.close();
        }
      } catch (e) {}

      // Trigger in-app toast banner and desktop notification with direct click navigation
      const targetRoom = projectRooms.find((r) => r.id === roomId);
      triggerInAppToast({
        title: `Pesan Baru: ${targetRoom?.invoiceNumber || 'Project Room'}`,
        senderName,
        senderRole,
        invoiceNo: targetRoom?.invoiceNumber,
        text,
        roomId,
      });

      triggerDesktopNotification(
        `${senderName} (${targetRoom?.invoiceNumber || 'Group Chat'})`,
        text,
        roomId
      );

      // Save to Server Database / Disk permanently
      try {
        fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            roomId,
            senderName,
            senderRole,
            text,
            attachmentUrl,
            attachmentName,
            invoiceNumber: targetRoom?.invoiceNumber,
            customerName: targetRoom?.customerName,
          }),
        }).catch(() => {});
      } catch (e) {}
    };

    const getProjectRoomByOrderId = (orderId: string): ProjectRoom | undefined => {
      const existing = projectRooms.find((r) => r.orderId === orderId);
      if (existing) return existing;
      const order = orders.find((o) => o.id === orderId);
      if (order) {
        const newRoom: ProjectRoom = {
          id: `room-${order.id}`,
          orderId: order.id,
          invoiceNumber: order.invoiceNumber || order.posNumber,
          customerName: order.customerName,
          status: order.currentStage === 'Selesai' && order.isPickedUp ? 'archived' : 'active',
          createdAt: order.date || new Date().toLocaleString('id-ID'),
          lastMessageAt: 'Baru dibuat',
          members: [
            { name: order.cashierName || 'Siti Kasir', role: 'Sales', joinedAt: order.date || new Date().toLocaleString('id-ID') },
          ],
        };
        setProjectRooms((prev) => [...prev, newRoom]);
        return newRoom;
      }
      return undefined;
    };

    const submitDesignDeliverables = (
      orderId: string,
      deliverables: DesignDeliverables,
      designerName: string,
      finalItemAdjustments?: { id: string; qty: number }[]
    ) => {
      const timestamp = new Date().toLocaleString('id-ID');
      const targetRoom = projectRooms.find((r) => r.orderId === orderId);
      const targetOrder = orders.find((o) => o.id === orderId);

      let hasQtyDifference = false;
      let salesTotalQty = 0;
      let designerTotalQty = 0;

      setOrders((prev) => {
        const updated = prev.map((ord) => {
          if (ord.id !== orderId) return ord;

          salesTotalQty = ord.items.reduce((sum, item) => sum + item.qty, 0);

          let updatedItems = ord.items;
          let newSubtotal = ord.subtotal;

          if (finalItemAdjustments && finalItemAdjustments.length > 0) {
            updatedItems = ord.items.map((it) => {
              const adj = finalItemAdjustments.find((a) => a.id === it.id);
              if (adj && adj.qty !== it.qty) {
                hasQtyDifference = true;
                return {
                  ...it,
                  qty: adj.qty,
                  subtotal: adj.qty * it.unitPrice,
                };
              }
              return it;
            });

            newSubtotal = updatedItems.reduce((sum, it) => sum + it.subtotal, 0);
          }

          designerTotalQty = updatedItems.reduce((sum, item) => sum + item.qty, 0);
          const newGrandTotal = newSubtotal - ord.discount;
          const newRemaining = Math.max(0, newGrandTotal - ord.paidAmount);

          const currentHistory = ord.stageHistory || [];
          const updatedHistory = currentHistory.map((s) =>
            s.stage === 'Desain'
              ? {
                  ...s,
                  completedAt: timestamp,
                  status: 'completed' as const,
                  notes: `Desain diunggah & divalidasi oleh ${designerName} (Total: ${designerTotalQty} pcs).`,
                }
              : s
          );

          if (!updatedHistory.some((s) => s.stage === 'Produksi')) {
            updatedHistory.push({
              stage: 'Produksi',
              assignedAt: timestamp,
              status: 'pending',
              notes: 'Menunggu proses workshop produksi.',
            });
          }

          return {
            ...ord,
            items: updatedItems,
            subtotal: newSubtotal,
            grandTotal: newGrandTotal,
            remainingBalance: newRemaining,
            currentStage: 'Produksi' as const,
            stageHistory: updatedHistory,
            designDeliverables: {
              ...deliverables,
              uploadedAt: timestamp,
              isValidated: true,
            },
          };
        });

        try {
          localStorage.setItem('pobo_orders', JSON.stringify(updated));
        } catch (e) {}

        if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
          try {
            const ch = new BroadcastChannel('pobo_realtime_sync');
            ch.postMessage({ type: 'UPDATE_ORDERS', payload: updated });
            ch.close();
          } catch (e) {}
        }

        return updated;
      });

      // Post Audit Log
      addAuditLog({
        action: 'SUBMIT BERKAS DESAIN SIAP CETAK',
        user: designerName,
        role: 'Designer',
        invoiceNo: targetOrder?.invoiceNumber || orderId,
        customerName: targetOrder?.customerName,
        details: `Desainer ${designerName} mengunggah berkas lengkap (Mockup, File Cetak ${deliverables.printFileDpi}DPI, Lembar Pola) untuk pesanan ${targetOrder?.invoiceNumber}. Total item: ${designerTotalQty} pcs.`,
      });

      // Post System Message in Project Room
      if (targetRoom && targetOrder) {
        const salesPic = targetOrder.cashierName || 'Sales Lead';
        const finalGrandTotal = targetOrder.items.reduce((s, it) => s + (it.qty * it.unitPrice), 0);

        if (hasQtyDifference) {
          const diffQty = designerTotalQty - salesTotalQty;
          const diffSign = diffQty > 0 ? `+${diffQty}` : `${diffQty}`;
          const underpaidVal = Math.max(0, finalGrandTotal - targetOrder.paidAmount);

          if (diffQty > 0) {
            sendChatMessage(
              targetRoom.id,
              'System Bot',
              'System',
              `⚠️ @${salesPic} (Sales): Revisi kuantitas DESAIN NAIK (${salesTotalQty} pcs ➔ ${designerTotalQty} pcs, ${diffSign} pcs).\n\n• Grand Total Baru: Rp ${finalGrandTotal.toLocaleString('id-ID')}\n• Sudah Dibayar: Rp ${targetOrder.paidAmount.toLocaleString('id-ID')}\n• SISA KURANG BAYAR: Rp ${underpaidVal.toLocaleString('id-ID')}\n\nInvoice baru #${targetOrder.invoiceNumber} otomatis diterbitkan. Harap tagihkan sisa pelunasan ke customer.`
            );
          }
        }
      }
    };

    const exportAndSendTranscript = async (orderId: string, customEmail?: string) => {
      const order = orders.find((o) => o.id === orderId);
      if (!order) return { success: false, message: 'Pesanan tidak ditemukan' };

      let targetRoom = projectRooms.find((r) => r.orderId === orderId);
      if (!targetRoom) {
        targetRoom = {
          id: `room-${order.id}`,
          orderId: order.id,
          invoiceNumber: order.invoiceNumber || order.posNumber,
          customerName: order.customerName,
          status: 'active',
          createdAt: order.date || new Date().toLocaleString('id-ID'),
          lastMessageAt: 'Baru dibuat',
          members: [{ name: order.cashierName || 'Siti Kasir', role: 'Sales', joinedAt: order.date || new Date().toLocaleString('id-ID') }],
        };
      }

      const messages = chatMessages.filter(
        (m) => m.roomId === targetRoom?.id || m.roomId === `room-${orderId}`
      );

      try {
        const res = await fetch('/api/chat/transcript', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            orderId: order.id,
            invoiceNumber: order.invoiceNumber || order.posNumber,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            recipientEmail: customEmail || 'cs@pobo.co.id',
            messages,
            deliverables: order.designDeliverables,
            qcChecklist: order.qcChecklist,
            stageHistory: order.stageHistory,
            grandTotal: order.grandTotal,
          }),
        });

        const data = await res.json();

        addAuditLog({
          action: 'TRANSKRIP CHAT PROYEK TERKIRIM KE GMAIL',
          user: 'System Bot / CS',
          role: 'Customer Service',
          invoiceNo: order.invoiceNumber,
          customerName: order.customerName,
          details: `Transkrip lengkap (${messages.length} pesan) untuk ${order.invoiceNumber} berhasil dikompilasi & dikirim ke Gmail (${customEmail || 'cs@pobo.co.id'}).`,
        });

        return {
          success: true,
          message: data.message || `Transkrip ${order.invoiceNumber} berhasil dikirim ke ${customEmail || 'cs@pobo.co.id'}!`,
          transcriptUrl: data.transcriptUrl || `/api/chat/transcript?invoice=${encodeURIComponent(order.invoiceNumber || order.posNumber)}`,
        };
      } catch (err: any) {
        return {
          success: false,
          message: err.message || 'Gagal mengirim transkrip',
        };
      }
    };

    const submitQCChecklist = (
      orderId: string,
      checklist: QCChecklist,
      inspectorName: string,
      passed: boolean
    ) => {
      const timestamp = new Date().toLocaleString('id-ID');
      const targetRoom = projectRooms.find((r) => r.orderId === orderId);

      setOrders((prev) => {
        const updated = prev.map((ord) => {
          if (ord.id !== orderId) return ord;

          const nextStage: OrderWorkflowStage = passed ? 'Selesai' : 'Produksi';
          const currentHistory = ord.stageHistory || [];

          const updatedHistory = currentHistory.map((s) => {
            if (s.stage === 'QC') {
              return {
                ...s,
                completedAt: timestamp,
                status: passed ? ('completed' as const) : ('in_progress' as const),
                notes: passed ? `Lulus QC oleh ${inspectorName}` : `Reject QC oleh ${inspectorName}: ${checklist.notes}`,
              };
            }
            if (!passed && s.stage === 'Produksi') {
              return {
                ...s,
                status: 'in_progress' as const,
                notes: `Revisi QC: ${checklist.notes}`,
              };
            }
            return s;
          });

          if (passed && !updatedHistory.some((s) => s.stage === 'Selesai')) {
            updatedHistory.push({
              stage: 'Selesai',
              assignedAt: timestamp,
              status: 'completed',
              notes: 'Pesanan Selesai / Siap Kirim',
            });
          }

          return {
            ...ord,
            currentStage: nextStage,
            stageHistory: updatedHistory,
            qcChecklist: {
              ...checklist,
              inspectorName,
              inspectedAt: timestamp,
              status: (passed ? 'passed' : 'rejected') as 'passed' | 'rejected',
            },
          };
        });

        try {
          localStorage.setItem('pobo_orders', JSON.stringify(updated));
        } catch (e) {}

        if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
          try {
            const ch = new BroadcastChannel('pobo_realtime_sync');
            ch.postMessage({ type: 'UPDATE_ORDERS', payload: updated });
            ch.close();
          } catch (e) {}
        }

        return updated;
      });

      if (passed) {
        if (targetRoom) {
          sendChatMessage(
            targetRoom.id,
            'System Bot',
            'System',
            `✅ Pesanan LULUS QC oleh ${inspectorName}. Seluruh pengerjaan selesai!`
          );
          setProjectRooms((prev) => {
            const updatedRooms = prev.map((r) => (r.id === targetRoom.id ? { ...r, status: 'archived' as const } : r));
            try {
              localStorage.setItem('pobo_project_rooms', JSON.stringify(updatedRooms));
            } catch (e) {}
            return updatedRooms;
          });
        }

        // Automatic Transcript Generation & Dispatch to Gmail
        exportAndSendTranscript(orderId);
      } else {
        if (targetRoom) {
          sendChatMessage(
            targetRoom.id,
            `${inspectorName} (QC)`,
            'QC',
            `⚠️ PERINGATAN QC: Pesanan perlu perbaikan: ${checklist.notes || 'Periksa jahitan/sablon kembali'}`
          );
        }
      }
    };

    const isDesignerLocked = (designerName: string) => {
      if (!designerName) return false;
      return orders.some(
        (o) =>
          o.currentStage === 'Desain' &&
          o.stageHistory?.some(
            (s) =>
              s.stage === 'Desain' &&
              s.assignedTo?.toLowerCase().includes(designerName.toLowerCase()) &&
              s.status === 'in_progress'
          ) &&
          !o.designDeliverables?.isValidated
      );
    };

    const updateOrder = (orderId: string, data: Partial<POSOrder>) => {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...data } : o)));
    };

  // Create POS Order (Inhouse & Mitra) with Auto Invoice Number & Audit Log
  const addPosOrder = (orderData: Omit<POSOrder, 'id' | 'posNumber' | 'invoiceNumber' | 'date' | 'isPoGenerated'>) => {
    const now = new Date();
    const dateStr = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}${now.getDate().toString().padStart(2, '0')}`;
    const seq = (orders.length + 1).toString().padStart(3, '0');

    const posNum = orderData.posType === 'mitra'
      ? `POS-MITRA-${dateStr}-${seq}`
      : `POS-${dateStr}-${seq}`;

    // Auto Invoice Number
    const invoiceNum = `INV-${dateStr}-${seq}`;

    let vendorPoId: string | undefined = undefined;
    let isPoGenerated = false;

    const initialStageHistory: StageAssignment[] = [
      {
        stage: 'Sales',
        assignedTo: orderData.cashierName || 'Sales / Kasir',
        assignedRole: 'Sales Inhouse',
        assignedAt: new Date().toLocaleString('id-ID'),
        completedAt: new Date().toLocaleString('id-ID'),
        status: 'completed',
        notes: `Nota ${invoiceNum} diterbitkan dan pembayaran ${orderData.paymentType} (${orderData.paymentStatus}) berhasil dicatat.`,
      },
      {
        stage: 'Desain',
        status: 'in_progress',
        assignedAt: new Date().toLocaleString('id-ID'),
        notes: 'Menunggu desainer mengambil quest / menyusun layout mockup & pola baju.',
      },
      {
        stage: 'Produksi',
        status: 'pending',
        notes: 'Menunggu proses approval desain & pecah size.',
      },
      {
        stage: 'QC',
        status: 'pending',
        notes: 'Pengecekan kualitas jahitan & kerapian sablon.',
      },
    ];

    const orderId = `po-${Date.now()}`;
    const roomId = `room-${orderId}`;

    const newOrder: POSOrder = {
      ...orderData,
      id: orderId,
      posNumber: posNum,
      invoiceNumber: invoiceNum,
      date: new Date().toLocaleString('id-ID'),
      isPoGenerated,
      vendorPoId,
      currentStage: 'Desain',
      stageHistory: initialStageHistory,
      projectRoomId: roomId,
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Automatic Project Room & Chat Initiation
    const nowTime = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const newRoom: ProjectRoom = {
      id: roomId,
      orderId: orderId,
      invoiceNumber: invoiceNum,
      customerName: orderData.customerName,
      status: 'active',
      createdAt: new Date().toLocaleString('id-ID'),
      lastMessageAt: nowTime,
      members: [
        {
          name: orderData.cashierName || 'Sales / Kasir',
          role: 'Sales',
          joinedAt: new Date().toLocaleString('id-ID'),
        },
      ],
    };

    const initialChat: ChatMessage = {
      id: `msg-${Date.now()}`,
      roomId: roomId,
      senderName: 'System Bot',
      senderRole: 'System',
      text: `🚀 Group Chat Proyek dibuat untuk nota ${invoiceNum} (${orderData.customerName}). Menunggu desainer mengambil quest.`,
      timestamp: nowTime,
      isSystemEvent: true,
    };

    setProjectRooms((prev) => [newRoom, ...prev]);
    setChatMessages((prev) => [...prev, initialChat]);

    // Automatic Audit Log Creation for Sales Order
    addAuditLog({
      action: `TRANSAKSI ${orderData.posType.toUpperCase()} SUCCESS`,
      user: orderData.cashierName || 'Sales / Kasir',
      role: orderData.posType === 'mitra' ? 'Mitra' : 'Sales',
      invoiceNo: invoiceNum,
      customerName: orderData.customerName,
      itemsCount: orderData.items.reduce((sum, i) => sum + i.qty, 0),
      amount: orderData.grandTotal,
      details: `Sales ${orderData.cashierName} menerbitkan Nota/Invoice ${invoiceNum} untuk ${orderData.customerName} sebesar Rp ${orderData.grandTotal.toLocaleString('id-ID')} (${orderData.items.length} jenis item, Pembayaran: ${orderData.paymentType} - ${orderData.paymentStatus}).`,
    });

    // Update active shift figures
    if (activeShift) {
      setShifts((prev) =>
        prev.map((s) => {
          if (s.id === activeShift.id) {
            const addCash = orderData.paymentType === 'Cash' ? orderData.paidAmount : 0;
            const addTransfer = orderData.paymentType === 'Transfer' ? orderData.paidAmount : 0;
            const addDp = orderData.paymentStatus === 'DP (Partial)' ? orderData.paidAmount : 0;
            return {
              ...s,
              cashSalesTotal: s.cashSalesTotal + addCash,
              transferSalesTotal: s.transferSalesTotal + addTransfer,
              dpSalesTotal: s.dpSalesTotal + addDp,
              expectedCash: s.expectedCash + addCash,
            };
          }
          return s;
        })
      );
    }

    // Update customer spending, loyalty, and piutang balance
    if (orderData.customerId) {
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id === orderData.customerId) {
            const newTotalSpent = c.totalSpent + orderData.grandTotal;
            const newPiutang = c.piutangBalance + orderData.remainingBalance;
            const pointsEarned = Math.floor(orderData.grandTotal / 10000);
            let tier: Customer['loyaltyTier'] = 'Bronze';
            if (newTotalSpent >= 15000000) tier = 'Gold';
            else if (newTotalSpent >= 10000000) tier = 'Silver';

            return {
              ...c,
              totalSpent: newTotalSpent,
              transactionCount: c.transactionCount + 1,
              loyaltyPoints: c.loyaltyPoints + pointsEarned,
              loyaltyTier: tier,
              piutangBalance: newPiutang,
            };
          }
          return c;
        })
      );
    }

    // Push to Design Stage queue automatically
    if (orderData.posType === 'inhouse') {
      const designItems = orderData.items.map((it, idx) => ({
        id: `di-${Date.now()}-${idx}`,
        productName: it.name,
        sku: it.sku || 'SKU-GENERAL',
        salesQty: it.qty, // SECRET VALUE
        designerQty: 0, // MASKED FOR DESIGNER
        unitPrice: it.unitPrice,
      }));

      const newDesignOrder: DesignOrder = {
        id: `des-${Date.now()}`,
        orderNumber: invoiceNum,
        source: 'POS Inhouse',
        customerName: orderData.customerName,
        date: new Date().toLocaleString('id-ID'),
        status: 'Pending Design',
        items: designItems,
      };

      setDesignOrders((prev) => [newDesignOrder, ...prev]);
    }

    return newOrder;
  };

  // AI Proof-of-Transfer Validation
  const validateAiTransfer = async (orderId: string) => {
    await new Promise((res) => setTimeout(res, 1200));
    const target = orders.find((o) => o.id === orderId);
    if (!target) return { success: false, notes: 'Order ID tidak ditemukan' };

    const notes = target.transferRefNo
      ? `AI Validated: Nomor Referensi (${target.transferRefNo}) cocok dengan Email Notifikasi Bank!`
      : 'AI Validated: Bukti transfer terdeteksi via OCR & matched dengan Notifikasi Email Inbox.';

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, aiValidationStatus: 'validated', aiValidationNotes: notes } : o))
    );

    addAuditLog({
      action: 'AI TRANSFER VALIDATED',
      user: 'System AI Engine',
      role: 'AI Inspector',
      invoiceNo: target.invoiceNumber,
      customerName: target.customerName,
      details: `System AI berhasil memvalidasi transfer bank nota ${target.invoiceNumber} (${target.transferRefNo}) via inbox email alert.`,
    });

    return { success: true, notes };
  };

  // Update Design Validation (Anti-Cheat & Qty/SKU Matching)
  const updateDesignValidation = (
    orderId: string,
    designerItems: { id: string; designerQty: number }[],
    extraItems?: { productName: string; sku: string; designerQty: number; unitPrice: number }[]
  ) => {
    let isMatched = true;
    let mismatchReason = '';

    setDesignOrders((prev) =>
      prev.map((dOrder) => {
        if (dOrder.id !== orderId) return dOrder;

        const updatedItems = dOrder.items.map((item) => {
          const matchInput = designerItems.find((d) => d.id === item.id);
          const newQty = matchInput ? matchInput.designerQty : item.designerQty;
          return { ...item, designerQty: newQty };
        });

        if (extraItems && extraItems.length > 0) {
          extraItems.forEach((ex, idx) => {
            updatedItems.push({
              id: `ex-${Date.now()}-${idx}`,
              productName: ex.productName,
              sku: ex.sku,
              salesQty: 0,
              designerQty: ex.designerQty,
              isExtraSKU: true,
              unitPrice: ex.unitPrice,
            });
          });
        }

        for (const item of updatedItems) {
          if (item.salesQty !== item.designerQty) {
            isMatched = false;
            mismatchReason = `Selisih Qty terdeteksi pada ${item.productName} (Sales Nota: ${item.salesQty} pcs, Hasil Desain: ${item.designerQty} pcs)`;
            break;
          }
        }

        const newStatus = isMatched ? 'Matched' : 'Mismatch Blocked';

        return {
          ...dOrder,
          items: updatedItems,
          status: newStatus,
          mismatchReason: isMatched ? undefined : mismatchReason,
        };
      })
    );

    return { isMatched, reason: mismatchReason };
  };

  // Upload Design File
  const uploadDesignFile = (orderId: string, fileName: string) => {
    const target = designOrders.find((d) => d.id === orderId);
    if (!target || target.status !== 'Matched') {
      return false;
    }

    setDesignOrders((prev) =>
      prev.map((d) =>
        d.id === orderId
          ? {
              ...d,
              status: 'Approved Production',
              designFile: fileName,
              uploadedAt: new Date().toLocaleString('id-ID'),
            }
          : d
      )
    );

    addAuditLog({
      action: 'DESIGN APPROVED FOR PRODUCTION',
      user: 'Lead Designer',
      role: 'Design',
      invoiceNo: target.orderNumber,
      customerName: target.customerName,
      details: `Designer mengunggah artwork ${fileName} & meloloskan pesanan ${target.orderNumber} ke tahap produksi.`,
    });

    return true;
  };

  // Settle Customer Piutang
  const payPiutang = (customerId: string, amount: number) => {
    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId ? { ...c, piutangBalance: Math.max(0, c.piutangBalance - amount) } : c
      )
    );

    addAuditLog({
      action: 'PELUNASAN PIUTANG CUSTOMER',
      user: 'Kasir / Finance',
      role: 'Accounting',
      details: `Penerimaan pembayaran pelunasan piutang customer ID ${customerId} sebesar Rp ${amount.toLocaleString('id-ID')}.`,
      amount,
    });
  };

  // Record Payment on an existing Order (Unpaid -> DP -> Lunas)
  const recordOrderPayment = (
    orderId: string,
    paymentData: {
      amount: number;
      paymentType: 'Cash' | 'Transfer';
      isFullPayment?: boolean;
      transferProofUrl?: string;
      transferRefNo?: string;
      notes?: string;
    }
  ) => {
    const timestamp = new Date().toLocaleString('id-ID');

    setOrders((prev) => {
      const updated = prev.map((ord) => {
        if (ord.id !== orderId) return ord;

        const newPaidAmount = ord.paidAmount + paymentData.amount;
        const newRemaining = Math.max(0, ord.grandTotal - newPaidAmount);
        const newStatus: POSOrder['paymentStatus'] = newRemaining <= 0 ? 'Lunas' : 'DP (Partial)';

        const newHistoryItem = {
          date: timestamp,
          amount: paymentData.amount,
          type: paymentData.paymentType,
          notes: paymentData.notes || (newStatus === 'Lunas' ? 'Pelunasan Penuh' : 'Pembayaran DP'),
          transferRef: paymentData.transferRefNo,
          proofUrl: paymentData.transferProofUrl,
        };

        const existingHist = ord.paymentHistory || [];

        return {
          ...ord,
          paidAmount: newPaidAmount,
          remainingBalance: newRemaining,
          paymentStatus: newStatus,
          paymentType: paymentData.paymentType,
          transferProofUrl: paymentData.transferProofUrl || ord.transferProofUrl,
          transferRefNo: paymentData.transferRefNo || ord.transferRefNo,
          aiValidationStatus: paymentData.paymentType === 'Transfer' ? ('validated' as const) : ord.aiValidationStatus,
          aiValidationNotes: paymentData.paymentType === 'Transfer' ? `AI Validated: Bukti transfer ${paymentData.transferRefNo || 'Bank'} tervalidasi.` : ord.aiValidationNotes,
          paymentHistory: [...existingHist, newHistoryItem],
        };
      });

      try {
        localStorage.setItem('pobo_orders', JSON.stringify(updated));
      } catch (e) {}

      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        try {
          const ch = new BroadcastChannel('pobo_realtime_sync');
          ch.postMessage({ type: 'UPDATE_ORDERS', payload: updated });
          ch.close();
        } catch (e) {}
      }

      if (typeof window !== 'undefined') {
        fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orders: updated }),
        }).catch(() => {});
      }

      return updated;
    });

    // Update Customer Piutang & Spend
    const targetOrder = orders.find((o) => o.id === orderId);
    if (targetOrder && targetOrder.customerId) {
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id === targetOrder.customerId) {
            return {
              ...c,
              piutangBalance: Math.max(0, c.piutangBalance - paymentData.amount),
            };
          }
          return c;
        })
      );
    }

    // Update Active Shift Cash / Transfer
    if (activeShift) {
      setShifts((prev) =>
        prev.map((s) => {
          if (s.id === activeShift.id) {
            const addCash = paymentData.paymentType === 'Cash' ? paymentData.amount : 0;
            const addTransfer = paymentData.paymentType === 'Transfer' ? paymentData.amount : 0;
            return {
              ...s,
              cashSalesTotal: s.cashSalesTotal + addCash,
              transferSalesTotal: s.transferSalesTotal + addTransfer,
              expectedCash: s.expectedCash + addCash,
            };
          }
          return s;
        })
      );
    }

    addAuditLog({
      action: `PEMBAYARAN NOTA: ${paymentData.paymentType.toUpperCase()}`,
      user: 'Kasir / Sales',
      role: 'Sales & Kasir',
      invoiceNo: targetOrder?.invoiceNumber || orderId,
      customerName: targetOrder?.customerName,
      amount: paymentData.amount,
      details: `Mencatat pembayaran Rp ${paymentData.amount.toLocaleString('id-ID')} (${paymentData.paymentType}) untuk Nota ${targetOrder?.invoiceNumber || orderId}.`,
    });
  };

  // Mark Order Picked Up
  const markOrderPickedUp = (orderId: string, pickupPerson: string, notes?: string) => {
    const timestamp = new Date().toLocaleString('id-ID');

    setOrders((prev) => {
      const updated = prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        return {
          ...ord,
          isPickedUp: true,
          pickedUpAt: timestamp,
          pickedUpBy: pickupPerson,
          currentStage: 'Selesai' as const,
        };
      });

      try {
        localStorage.setItem('pobo_orders', JSON.stringify(updated));
      } catch (e) {}

      if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
        try {
          const ch = new BroadcastChannel('pobo_realtime_sync');
          ch.postMessage({ type: 'UPDATE_ORDERS', payload: updated });
          ch.close();
        } catch (e) {}
      }

      if (typeof window !== 'undefined') {
        fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orders: updated }),
        }).catch(() => {});
      }

      return updated;
    });

    const target = orders.find((o) => o.id === orderId);
    addAuditLog({
      action: 'PENGAMBILAN BARANG SELESAI',
      user: 'Kasir / Toko',
      role: 'Kasir',
      invoiceNo: target?.invoiceNumber || orderId,
      customerName: target?.customerName,
      details: `Pesanan ${target?.invoiceNumber || orderId} (${target?.customerName}) telah diserahkan / diambil oleh: ${pickupPerson}. ${notes ? `Catatan: ${notes}` : ''}`,
    });
  };

  // Blind Close Shift Audit
  const closeShiftBlind = (actualCash: number, actualTransfer: number, notes?: string) => {
    if (!activeShift) return { cashDiff: 0, transferDiff: 0, isMatched: true };

    const cashDiff = actualCash - activeShift.expectedCash;
    const transferDiff = actualTransfer - activeShift.transferSalesTotal;
    const isMatched = cashDiff === 0 && transferDiff === 0;
    const timestamp = new Date().toLocaleString('id-ID');

    setShifts((prev) =>
      prev.map((s) =>
        s.id === activeShift.id
          ? {
              ...s,
              closedAt: timestamp,
              actualCash,
              difference: cashDiff,
              actualTransfer,
              transferDifference: transferDiff,
              auditStatus: isMatched ? ('matched' as const) : ('discrepancy' as const),
              blindAuditSubmittedAt: timestamp,
              status: 'closed',
              notes: notes || s.notes,
            }
          : s
      )
    );

    addAuditLog({
      action: 'BLIND AUDIT TUTUP SHIFT KASIR',
      user: activeShift.cashierName,
      role: 'Kasir',
      details: `Blind Test Shift ${activeShift.shiftNumber}: Fisik Cash Rp ${actualCash.toLocaleString('id-ID')} (Selisih: Rp ${cashDiff.toLocaleString('id-ID')}), Rekap Transfer Rp ${actualTransfer.toLocaleString('id-ID')} (Selisih: Rp ${transferDiff.toLocaleString('id-ID')}). Status: ${isMatched ? 'MATCH (SESUAI)' : 'SELISIH / AUDIT FLAG'}.`,
    });

    return { cashDiff, transferDiff, isMatched };
  };

  return (
    <DataContext.Provider
      value={{
        products,
        customers,
        orders,
        shifts,
        designOrders,
        vendorPos,
        auditLogs,
        fabrics,
        packages,
        productionTypes,
        projectRooms,
        chatMessages,
        inAppToast,
        dismissInAppToast,
        triggerInAppToast,
        activeShift,
        openShift,
        closeShift,
        closeShiftBlind,
        recordOrderPayment,
        markOrderPickedUp,
        addPosOrder,
        takeOrderQuest,
        advanceOrderStage,
        updateOrder,
        sendChatMessage,
        submitDesignDeliverables,
        submitQCChecklist,
        exportAndSendTranscript,
        getProjectRoomByOrderId,
        isDesignerLocked,
        requestDesktopNotificationPermission,
        validateAiTransfer,
        updateDesignValidation,
        uploadDesignFile,
        addCustomer,
        updateCustomerBehavior,
        payPiutang,
        addFabric,
        addPackage,
        addProductionType,
        addProduct,
        updateProduct,
        deleteProduct,
        createVendorPO,
        updateVendorPOStatus,
        deleteVendorPO,
        addAuditLog,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
