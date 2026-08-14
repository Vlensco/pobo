import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { POSOrder } from './poboData';

export function createOrderPdfDoc(order: POSOrder, customerAddress?: string): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 12;
  const contentWidth = pageWidth - (margin * 2); // 186mm

  // 1. Header & Kop Surat
  // Logo Box "P"
  doc.setFillColor(220, 38, 38); // #dc2626
  doc.roundedRect(margin, 12, 8, 8, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('P', margin + 2.7, 17.5);

  // Title "POBO APPARELS"
  doc.setTextColor(220, 38, 38);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('POBO APPARELS', margin + 11, 18);

  // Subtitle / Address
  doc.setTextColor(75, 85, 99); // #4b5563
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.text('Jl. Garment Industri No. 88, Jakarta Selatan 12190', margin, 24);
  doc.setFontSize(7.5);
  doc.setTextColor(107, 114, 128);
  doc.text('Telp: 0812-9876-5432 | Email: sales@poboapparels.co.id', margin, 28);

  // Right Header: Sales Order Number & Date
  doc.setTextColor(17, 24, 39); // #111827
  doc.setFontSize(11);
  doc.setFont('courier', 'bold');
  const invText = `SALES ORDER #${order.invoiceNumber || order.posNumber}`;
  doc.text(invText, pageWidth - margin, 18, { align: 'right' });

  doc.setTextColor(75, 85, 99);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text(`DATE: ${order.date}`, pageWidth - margin, 24, { align: 'right' });

  // Red Divider Line
  doc.setDrawColor(220, 38, 38);
  doc.setLineWidth(0.6);
  doc.line(margin, 31, pageWidth - margin, 31);

  // 2. Info Boxes (Customer & Order Details)
  const boxY = 34;
  const boxWidth = (contentWidth - 4) / 2; // ~91mm each
  const boxHeight = 36;

  // Left Box: Customer Info
  doc.setFillColor(249, 250, 251); // #f9fafb
  doc.setDrawColor(229, 231, 235); // #e5e7eb
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, boxY, boxWidth, boxHeight, 1.5, 1.5, 'FD');

  doc.setTextColor(17, 24, 39);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('CUSTOMER / BILL TO:', margin + 3, boxY + 5);

  doc.setDrawColor(209, 213, 219);
  doc.line(margin + 3, boxY + 6.5, margin + boxWidth - 3, boxY + 6.5);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(order.customerName, margin + 3, boxY + 11.5);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(55, 65, 81);
  doc.text(`Phone: ${order.customerPhone || '-'}`, margin + 3, boxY + 16);

  if (order.teamName) {
    doc.text(`Nama Tim: ${order.teamName}`, margin + 3, boxY + 20);
  }

  doc.text('Payment Term: ', margin + 3, boxY + 24);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(220, 38, 38);
  doc.text(order.paymentStatus, margin + 23, boxY + 24);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(75, 85, 99);
  doc.setFontSize(7);
  const addr = customerAddress || 'Jl. Sudirman No. 45, Jakarta';
  const splitAddr = doc.splitTextToSize(`Alamat: ${addr}`, boxWidth - 6);
  doc.text(splitAddr, margin + 3, boxY + 28.5);

  // Right Box: Order Specs
  const rightBoxX = margin + boxWidth + 4;
  doc.setFillColor(249, 250, 251);
  doc.setDrawColor(229, 231, 235);
  doc.roundedRect(rightBoxX, boxY, boxWidth, boxHeight, 1.5, 1.5, 'FD');

  doc.setTextColor(17, 24, 39);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('ORDER DETAILS:', rightBoxX + 3, boxY + 5);

  doc.setDrawColor(209, 213, 219);
  doc.line(rightBoxX + 3, boxY + 6.5, rightBoxX + boxWidth - 3, boxY + 6.5);

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(55, 65, 81);

  doc.text(`Customer PO Ref: ${order.posNumber}`, rightBoxX + 3, boxY + 11.5);
  doc.text(`Salesperson: ${order.cashierName}`, rightBoxX + 3, boxY + 16);
  doc.text(`Tipe Paket: ${order.packageType || 'Reguler'}`, rightBoxX + 3, boxY + 20);
  doc.text(`Jenis Bahan: ${order.fabricName || 'Cotton Combed 24s'}`, rightBoxX + 3, boxY + 24);
  doc.text(`Jenis Produksi: ${order.productionType || 'Sablon DTF'}`, rightBoxX + 3, boxY + 28);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(180, 83, 9); // #b45309
  doc.text(`ETA SLA Fix Design: ${order.fixDesignDeadline || 'Auto H+1'}`, rightBoxX + 3, boxY + 32.5);

  // 3. Items Table using autoTable
  const items = (order.items && order.items.length > 0) ? order.items : [];
  const tableRows = items.map((it, idx) => [
    (idx + 1).toString(),
    it.sku || `SKU-${idx + 1}`,
    it.name,
    `${it.qty} PCS`,
    `Rp ${it.unitPrice.toLocaleString('id-ID')}`,
    `Rp ${it.subtotal.toLocaleString('id-ID')}`
  ]);

  autoTable(doc, {
    startY: boxY + boxHeight + 4,
    margin: { left: margin, right: margin },
    head: [['NO.', 'SKU CODE', 'PART / ITEM NAME', 'QUANTITY', 'UNIT PRICE', 'SUBTOTAL']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [17, 24, 39],
      textColor: [255, 255, 255],
      fontSize: 7.5,
      fontStyle: 'bold',
      halign: 'left'
    },
    columnStyles: {
      0: { halign: 'center', cellWidth: 10 },
      1: { fontStyle: 'bold', cellWidth: 32 },
      2: { fontStyle: 'bold', cellWidth: 70 },
      3: { halign: 'center', fontStyle: 'bold', cellWidth: 22 },
      4: { halign: 'right', cellWidth: 26 },
      5: { halign: 'right', fontStyle: 'bold', cellWidth: 26 }
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [31, 41, 55],
      lineColor: [229, 231, 235],
      lineWidth: 0.1
    },
    alternateRowStyles: {
      fillColor: [249, 250, 251]
    }
  });

  // 4. Financial Summary Table
  const finalY = (doc as any).lastAutoTable ? (doc as any).lastAutoTable.finalY + 4 : 120;
  const summaryWidth = 72;
  const summaryX = pageWidth - margin - summaryWidth;

  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(55, 65, 81);

  let currentY = finalY;

  // Subtotal Items
  doc.text('Subtotal Items:', summaryX, currentY);
  doc.setFont('courier', 'bold');
  doc.text(`Rp ${order.subtotal.toLocaleString('id-ID')}`, pageWidth - margin, currentY, { align: 'right' });

  // Discount
  currentY += 4.5;
  doc.setFont('helvetica', 'normal');
  doc.text('Diskon:', summaryX, currentY);
  doc.setFont('courier', 'bold');
  doc.setTextColor(5, 150, 105); // #059669
  doc.text(`Rp ${order.discount.toLocaleString('id-ID')}`, pageWidth - margin, currentY, { align: 'right' });

  // Divider
  currentY += 2.5;
  doc.setDrawColor(17, 24, 39);
  doc.setLineWidth(0.5);
  doc.line(summaryX, currentY, pageWidth - margin, currentY);

  // Grand Total
  currentY += 4.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(220, 38, 38);
  doc.text('AMOUNT TOTAL:', summaryX, currentY);
  doc.setFont('courier', 'bold');
  doc.text(`Rp ${order.grandTotal.toLocaleString('id-ID')}`, pageWidth - margin, currentY, { align: 'right' });

  // Paid Amount
  currentY += 4.5;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(4, 120, 87); // #047857
  doc.text(`Sudah Dibayar (${order.paymentType}):`, summaryX, currentY);
  doc.setFont('courier', 'bold');
  doc.text(`Rp ${order.paidAmount.toLocaleString('id-ID')}`, pageWidth - margin, currentY, { align: 'right' });

  // Remaining Balance (if any)
  if (order.remainingBalance > 0) {
    currentY += 2;
    doc.setDrawColor(209, 213, 219);
    doc.setLineWidth(0.2);
    doc.line(summaryX, currentY, pageWidth - margin, currentY);

    currentY += 4.5;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(180, 83, 9); // #b45309
    doc.text('SISA KURANG BAYAR:', summaryX, currentY);
    doc.setFont('courier', 'bold');
    doc.text(`Rp ${order.remainingBalance.toLocaleString('id-ID')}`, pageWidth - margin, currentY, { align: 'right' });
  }

  // Overpayment / Refund (if customer paid more than revised grandTotal)
  const overpaid = order.overpaidAmount || (order.paidAmount > order.grandTotal ? order.paidAmount - order.grandTotal : 0);
  if (overpaid > 0) {
    currentY += 2;
    doc.setDrawColor(209, 213, 219);
    doc.setLineWidth(0.2);
    doc.line(summaryX, currentY, pageWidth - margin, currentY);

    currentY += 4.5;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(220, 38, 38); // #dc2626 Red
    doc.text('KELEBIHAN BAYAR (REFUND):', summaryX, currentY);
    doc.setFont('courier', 'bold');
    doc.text(`Rp ${overpaid.toLocaleString('id-ID')}`, pageWidth - margin, currentY, { align: 'right' });
  }

  // 5. Terms & Signatures (positioned directly below summary table)
  let footerY = currentY + 8;
  if (footerY + 30 > pageHeight - margin) {
    doc.addPage();
    footerY = margin;
  }

  // Top footer line
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.3);
  doc.line(margin, footerY, pageWidth - margin, footerY);

  // Terms (Left)
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(17, 24, 39);
  doc.text('Catatan Garansi & Ketentuan:', margin, footerY + 5);

  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(107, 114, 128);
  const termsText = doc.splitTextToSize(
    '* Toleransi ukuran ±1cm sesuai standar garment nasional. Barang yang sudah diproduksi sesuai spesifikasi yang disetujui tidak dapat dikembalikan.',
    75
  );
  doc.text(termsText, margin, footerY + 8.5);

  // Signatures (Right)
  const sigBox1X = pageWidth - margin - 65;
  const sigBox2X = pageWidth - margin - 28;

  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(107, 114, 128);
  doc.text('Hormat Kami, (Sales Officer)', sigBox1X, footerY + 5);
  doc.text('Approved By Customer', sigBox2X, footerY + 5);

  // Signature lines
  const sigLineY = footerY + 22;
  doc.setDrawColor(17, 24, 39);
  doc.setLineWidth(0.3);
  doc.line(sigBox1X, sigLineY, sigBox1X + 30, sigLineY);
  doc.line(sigBox2X, sigLineY, sigBox2X + 28, sigLineY);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(17, 24, 39);
  doc.text(order.cashierName || 'Sales Staff', sigBox1X, sigLineY + 3.5);
  doc.text(order.customerName || 'Customer', sigBox2X, sigLineY + 3.5);

  // Set PDF Metadata Title
  doc.setProperties({
    title: `${order.invoiceNumber || order.posNumber} - ${order.customerName}`
  });

  return doc;
}

export function generateOrderPdfDataUri(order: POSOrder, customerAddress?: string): string {
  const doc = createOrderPdfDoc(order, customerAddress);
  return doc.output('datauristring');
}

export function downloadOrderPdf(order: POSOrder, customerAddress?: string) {
  const doc = createOrderPdfDoc(order, customerAddress);
  const cleanInv = (order.invoiceNumber || order.posNumber).replace(/[/\\?%*:|"<>]/g, '');
  const cleanCust = (order.customerName || 'Customer').replace(/[/\\?%*:|"<>]/g, '');
  const fileName = `${cleanInv} - ${cleanCust}.pdf`;
  doc.save(fileName);
}
