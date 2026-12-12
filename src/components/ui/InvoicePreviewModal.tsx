import { Download, Printer } from 'lucide-react';
import type { PaymentRecord } from '../../types/gym';
import { formatCurrency, formatDate } from '../../utils/format';
import { downloadInvoicePDF } from '../../utils/pdfExport';
import { Modal } from './Modal';
import { QRCodeGraphic } from './QRCodeGraphic';

interface InvoicePreviewModalProps {
  payment: PaymentRecord | null;
  onClose: () => void;
}

export function InvoicePreviewModal({ payment, onClose }: InvoicePreviewModalProps) {
  if (!payment) return null;

  return (
    <Modal
      open={Boolean(payment)}
      onClose={onClose}
      title={`Invoice ${payment.invoiceNumber}`}
      subtitle="Simulated demonstration tax invoice"
      size="lg"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-end gap-2.5 no-print">
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#151A19] bg-[#F5F2EA] hover:bg-[#EAE5D9] rounded-lg transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Invoice
          </button>
          <button
            onClick={() => downloadInvoicePDF(payment)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#FF6347] hover:bg-[#E55036] rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF
          </button>
        </div>

        <div className="border border-[#151A19]/12 rounded-xl overflow-hidden bg-white print-surface">
          <div className="bg-[#151A19] text-white px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-4 border-[#FF6347]">
            <div>
              <h3 className="font-editorial font-extrabold text-2xl tracking-wider">SHADOZZZ GYM</h3>
              <p className="text-xs text-[#A8B0A8] mt-1">
                Boutique Fitness Club · 42 Apex Boulevard, Indiranagar
              </p>
              <p className="text-[11px] text-[#A8B0A8] font-mono mt-0.5">GSTIN: 29AABCS8421F1Z5</p>
            </div>
            <div className="sm:text-right">
              <p className="text-[11px] font-mono text-[#FF6347] font-semibold tracking-wider">
                DEMO TAX INVOICE
              </p>
              <p className="font-mono text-base font-semibold mt-0.5 tabular-nums">
                {payment.invoiceNumber}
              </p>
              <p className="text-xs text-[#A8B0A8] mt-0.5 tabular-nums">
                {formatDate(payment.date)} · {payment.time}
              </p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#5A635E]">Billed To</p>
                <p className="font-bold text-[#151A19] text-base">{payment.memberName}</p>
                <p className="text-xs text-[#5A635E] font-mono tabular-nums">
                  Member ID: {payment.memberCode}
                </p>
                <p className="text-xs text-[#5A635E]">{payment.memberPhone}</p>
                <p className="text-xs text-[#5A635E]">{payment.memberEmail}</p>
              </div>
              <div className="sm:text-right space-y-1">
                <p className="text-xs font-semibold text-[#5A635E]">Payment Summary</p>
                <p className="font-semibold text-[#151A19]">{payment.paymentType}</p>
                <p className="text-xs text-[#5A635E]">Method: {payment.method}</p>
                <p className="text-xs text-[#5A635E] font-mono tabular-nums">
                  Ref: {payment.transactionRef}
                </p>
              </div>
            </div>

            <div className="border-t border-b border-[#151A19]/12">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#151A19]/12 text-xs text-[#5A635E]">
                    <th className="py-3 font-semibold">Item Description</th>
                    <th className="py-3 font-semibold text-right w-16">Qty</th>
                    <th className="py-3 font-semibold text-right w-32">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#151A19]/8">
                  {payment.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-3.5 font-medium text-[#151A19]">{item.description}</td>
                      <td className="py-3.5 text-right font-mono text-[#5A635E] tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="py-3.5 text-right font-mono font-medium text-[#151A19] tabular-nums">
                        {formatCurrency(item.unitPrice * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
              <div className="flex items-center gap-3">
                <div className="p-1.5 border border-[#151A19]/15 rounded-lg">
                  <QRCodeGraphic
                    value={`${payment.invoiceNumber}|${payment.memberCode}|${payment.totalAmount}`}
                    size={64}
                    fgColor="#151A19"
                  />
                </div>
                <div className="text-xs text-[#5A635E] max-w-[210px]">
                  <p className="font-semibold text-[#151A19]">Simulated Demo Receipt</p>
                  <p className="mt-0.5 leading-relaxed">
                    Frontend demonstration invoice — no real payment gateway charge occurred.
                  </p>
                </div>
              </div>

              <div className="w-full sm:w-64 space-y-2 text-sm">
                <div className="flex justify-between text-[#5A635E]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{formatCurrency(payment.subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#5A635E]">
                  <span>GST (18%)</span>
                  <span className="font-mono tabular-nums">{formatCurrency(payment.taxAmount)}</span>
                </div>
                <div className="pt-2 border-t border-[#151A19] flex justify-between font-bold text-base text-[#151A19]">
                  <span>Total Paid</span>
                  <span className="font-mono tabular-nums">{formatCurrency(payment.totalAmount)}</span>
                </div>
                {payment.remainingBalanceAfter > 0 && (
                  <div className="flex justify-between text-xs font-semibold text-amber-700 pt-1">
                    <span>Pending Balance</span>
                    <span className="font-mono tabular-nums">
                      {formatCurrency(payment.remainingBalanceAfter)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
