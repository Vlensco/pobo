'use client';

import React, { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useData } from '@/context/DataContext';
import { POSOrder } from '@/lib/poboData';
import { generateOrderPdfDataUri } from '@/lib/pdfGenerator';
import { ArrowLeft, FileText, Loader2 } from 'lucide-react';

function PrintInvoiceContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id') || searchParams.get('inv');
  const { orders, customers } = useData();
  const [order, setOrder] = useState<POSOrder | null>(null);

  useEffect(() => {
    if (orderId) {
      const found = orders.find(
        (o) => o.id === orderId || o.posNumber === orderId || o.invoiceNumber === orderId
      );
      if (found) setOrder(found);
    } else if (orders.length > 0) {
      setOrder(orders[0]);
    }
  }, [orderId, orders]);

  useEffect(() => {
    if (order) {
      const cleanInv = (order.invoiceNumber || order.posNumber).replace(/[/\\?%*:|"<>]/g, '');
      const cleanCust = (order.customerName || 'Customer').replace(/[/\\?%*:|"<>]/g, '');
      document.title = `${cleanInv} - ${cleanCust}`;
    }
  }, [order]);

  const cust = useMemo(() => {
    if (!order) return undefined;
    return customers.find((c) => c.id === order.customerId || c.name.toLowerCase() === order.customerName.toLowerCase());
  }, [order, customers]);

  const pdfDataUri = useMemo(() => {
    if (!order) return null;
    return generateOrderPdfDataUri(order, cust?.address);
  }, [order, cust]);

  if (!order || !pdfDataUri) {
    return (
      <div className="min-h-screen bg-[#101014] text-white flex flex-col items-center justify-center p-6 space-y-4">
        <Loader2 className="w-8 h-8 text-red-500 animate-spin" />
        <p className="text-gray-400">Mengambil & Mengkompilasi Faktur PDF...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1a24] text-white flex flex-col h-screen overflow-hidden">
      {/* Top Controls Bar */}
      <header className="bg-[#101014] border-b border-[#282836] px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-xl">
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.close()}
            className="p-1.5 rounded-lg bg-[#242432] hover:bg-red-600 text-gray-300 hover:text-white transition-all flex items-center gap-1 text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Tutup Tab</span>
          </button>

          <div className="h-5 w-px bg-[#282836]" />

          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-red-500" />
            <div>
              <h1 className="font-extrabold text-sm font-mono text-white">
                {order.invoiceNumber || order.posNumber} — {order.customerName}
              </h1>
              <p className="text-[10px] text-gray-400">FAKTUR INVOICE POBO APPARELS ERP • PDF VEKTOR PREVIEW</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Native PDF Document Canvas */}
      <main className="flex-1 bg-[#1a1a24] p-4 md:p-6 flex flex-col items-center justify-center overflow-hidden">
        <iframe
          src={`${pdfDataUri}#toolbar=1`}
          className="w-full h-full border-0 shadow-2xl bg-[#525659]"
          title={`PDF Print Preview ${order.invoiceNumber || order.posNumber}`}
        />
      </main>
    </div>
  );
}

export default function PrintInvoicePage() {
  return (
    <Suspense fallback={<div className="p-8 text-white">Loading Invoice...</div>}>
      <PrintInvoiceContent />
    </Suspense>
  );
}

