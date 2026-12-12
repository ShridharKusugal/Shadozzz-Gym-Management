import { jsPDF } from 'jspdf';
import type { PaymentRecord } from '../types/gym';
import { formatDate } from './format';

function pdfCurrency(amount: number): string {
  return `INR ${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount)}`;
}

export function downloadInvoicePDF(payment: PaymentRecord): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 48;

  // Header Deep Charcoal Band (#151A19)
  doc.setFillColor(21, 26, 25);
  doc.rect(0, 0, pageWidth, 108, 'F');

  // Energetic Coral Accent Bar (#FF6347)
  doc.setFillColor(255, 99, 71);
  doc.rect(0, 108, pageWidth, 4, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('SHADOZZZ GYM', margin, 48);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(200, 206, 202);
  doc.text('Boutique Fitness Club · Strength & Conditioning Studio', margin, 66);
  doc.text('42 Apex Boulevard, Indiranagar · GSTIN: 29AABCS8421F1Z5', margin, 82);

  doc.setTextColor(255, 99, 71);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('DEMO TAX INVOICE', pageWidth - margin, 44, { align: 'right' });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.text(payment.invoiceNumber, pageWidth - margin, 64, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(200, 206, 202);
  doc.text(`Issued: ${formatDate(payment.date)}`, pageWidth - margin, 82, { align: 'right' });

  let y = 148;
  doc.setTextColor(100, 108, 104);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('BILLED TO', margin, y);
  doc.text('PAYMENT DETAILS', pageWidth / 2 + 20, y);

  y += 18;
  doc.setTextColor(21, 26, 25);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(payment.memberName, margin, y);
  doc.text(payment.paymentType, pageWidth / 2 + 20, y);

  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(80, 88, 84);
  doc.text(`Member ID: ${payment.memberCode}`, margin, y);
  doc.text(`Method: ${payment.method}`, pageWidth / 2 + 20, y);

  y += 15;
  doc.text(`Phone: ${payment.memberPhone}`, margin, y);
  doc.text(`Reference: ${payment.transactionRef}`, pageWidth / 2 + 20, y);

  y += 15;
  doc.text(`Email: ${payment.memberEmail}`, margin, y);
  doc.text(`Time: ${payment.time}`, pageWidth / 2 + 20, y);

  y += 38;
  doc.setFillColor(245, 242, 234);
  doc.rect(margin, y, pageWidth - margin * 2, 28, 'F');
  doc.setTextColor(21, 26, 25);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('DESCRIPTION', margin + 12, y + 18);
  doc.text('QTY', pageWidth - margin - 140, y + 18, { align: 'right' });
  doc.text('AMOUNT', pageWidth - margin - 12, y + 18, { align: 'right' });

  y += 44;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  payment.items.forEach((item) => {
    doc.setTextColor(21, 26, 25);
    doc.text(item.description, margin + 12, y);
    doc.text(String(item.quantity), pageWidth - margin - 140, y, { align: 'right' });
    doc.text(pdfCurrency(item.unitPrice * item.quantity), pageWidth - margin - 12, y, {
      align: 'right',
    });
    y += 14;
    doc.setDrawColor(230, 226, 218);
    doc.line(margin, y, pageWidth - margin, y);
    y += 22;
  });

  const summaryX = pageWidth - margin - 210;
  y += 10;
  doc.setFontSize(10);
  doc.setTextColor(95, 102, 98);
  doc.text('Subtotal', summaryX, y);
  doc.setTextColor(21, 26, 25);
  doc.text(pdfCurrency(payment.subtotal), pageWidth - margin - 12, y, { align: 'right' });

  y += 20;
  doc.setTextColor(95, 102, 98);
  doc.text('GST (18%)', summaryX, y);
  doc.setTextColor(21, 26, 25);
  doc.text(pdfCurrency(payment.taxAmount), pageWidth - margin - 12, y, { align: 'right' });

  y += 14;
  doc.setDrawColor(21, 26, 25);
  doc.setLineWidth(1.2);
  doc.line(summaryX, y, pageWidth - margin, y);

  y += 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(21, 26, 25);
  doc.text('Total Paid (Demo)', summaryX, y);
  doc.text(pdfCurrency(payment.totalAmount), pageWidth - margin - 12, y, { align: 'right' });

  if (payment.remainingBalanceAfter > 0) {
    y += 22;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(180, 83, 9);
    doc.text('Pending Balance Remaining', summaryX, y);
    doc.text(pdfCurrency(payment.remainingBalanceAfter), pageWidth - margin - 12, y, {
      align: 'right',
    });
  }

  doc.setDrawColor(230, 226, 218);
  doc.setLineWidth(0.5);
  doc.line(margin, 760, pageWidth - margin, 760);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(120, 126, 122);
  doc.text(
    'Simulated demonstration receipt from Shadozzz Gym. No real financial charge was processed.',
    margin,
    780
  );
  doc.text('Concierge: hello@shadozzzgym.studio · +91 98450 22109', margin, 795);

  doc.save(`${payment.invoiceNumber}_${payment.memberCode}.pdf`);
}

export function downloadSummaryReportPDF(
  title: string,
  dateRangeLabel: string,
  metrics: { label: string; value: string }[],
  tableHeaders: string[],
  tableRows: string[][]
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 42;

  doc.setFillColor(21, 26, 25);
  doc.rect(0, 0, pageWidth, 88, 'F');
  doc.setFillColor(255, 99, 71);
  doc.rect(0, 88, pageWidth, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('SHADOZZZ GYM — STUDIO REPORT', margin, 40);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(200, 206, 202);
  doc.text(`${title} · Period: ${dateRangeLabel}`, margin, 62);

  let y = 122;
  doc.setTextColor(21, 26, 25);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Key Performance Summary', margin, y);
  y += 18;

  const colWidth = (pageWidth - margin * 2) / 2;
  metrics.forEach((m, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = margin + col * colWidth;
    const cy = y + row * 38;
    doc.setFillColor(245, 242, 234);
    doc.roundedRect(x, cy, colWidth - 10, 30, 4, 4, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(95, 102, 98);
    doc.text(m.label, x + 10, cy + 12);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(21, 26, 25);
    doc.text(m.value, x + 10, cy + 25);
  });

  y += Math.ceil(metrics.length / 2) * 38 + 24;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Detailed Ledger Extract', margin, y);
  y += 14;

  const colCount = tableHeaders.length;
  const cellW = (pageWidth - margin * 2) / colCount;

  doc.setFillColor(21, 26, 25);
  doc.rect(margin, y, pageWidth - margin * 2, 24, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  tableHeaders.forEach((h, i) => {
    doc.text(h, margin + i * cellW + 6, y + 15);
  });

  y += 38;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  tableRows.slice(0, 22).forEach((row, rIdx) => {
    if (y > 760) return;
    if (rIdx % 2 === 0) {
      doc.setFillColor(248, 246, 241);
      doc.rect(margin, y - 12, pageWidth - margin * 2, 20, 'F');
    }
    doc.setTextColor(30, 36, 34);
    row.forEach((cell, i) => {
      doc.text(String(cell).slice(0, 22), margin + i * cellW + 6, y);
    });
    y += 20;
  });

  doc.save(`Shadozzz_Gym_${title.replace(/\s+/g, '_')}.pdf`);
}
