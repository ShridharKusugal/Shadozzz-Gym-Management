import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  CreditCard,
  FileText,
  Download,
  Search,
  CheckCircle2,
  IndianRupee,
  AlertCircle,
} from 'lucide-react';
import { useGym } from '../context/GymContext';
import type { PaymentMethod, PaymentRecord, PaymentType } from '../types/gym';
import { formatCurrency, formatDate } from '../utils/format';
import { downloadInvoicePDF } from '../utils/pdfExport';
import { AnimatedCounter } from '../components/ui/AnimatedCounter';
import { InvoicePreviewModal } from '../components/ui/InvoicePreviewModal';

const paymentSchema = z.object({
  memberId: z.string().min(1, 'Select a member'),
  paymentType: z.enum(['Full Payment', 'Partial Payment', 'Installment', 'Renewal', 'PT Package']),
  method: z.enum(['Cash', 'UPI', 'Card', 'Bank Transfer']),
  amount: z.number().min(100, 'Minimum payment is ₹100'),
  transactionRef: z.string().min(3, 'Enter reference or receipt number'),
  notes: z.string().optional(),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

export function PaymentsPage() {
  const { members, payments, collectPayment } = useGym();

  const [selectedInvoice, setSelectedInvoice] = useState<PaymentRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [methodFilter, setMethodFilter] = useState<'all' | PaymentMethod>('all');
  const [lastCreatedPayment, setLastCreatedPayment] = useState<PaymentRecord | null>(null);

  const defaultDueMember = members.find((m) => m.pendingBalance > 0) || members[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      memberId: defaultDueMember?.id || '',
      paymentType: defaultDueMember?.pendingBalance ? 'Installment' : 'Full Payment',
      method: 'UPI',
      amount: defaultDueMember?.pendingBalance || 6500,
      transactionRef: `UPI-${Math.floor(10000000 + Math.random() * 89999999)}`,
      notes: '',
    },
  });

  const watchedMemberId = watch('memberId');
  const watchedAmount = Number(watch('amount') || 0);
  const activeMember = members.find((m) => m.id === watchedMemberId);

  const billingSummary = useMemo(() => {
    const totalCollected = payments.reduce((sum, p) => sum + p.totalAmount, 0);
    const totalPending = members.reduce((sum, m) => sum + m.pendingBalance, 0);
    const duesAccounts = members.filter((m) => m.pendingBalance > 0).length;
    return { totalCollected, totalPending, duesAccounts, invoiceCount: payments.length };
  }, [payments, members]);

  const filteredPayments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return payments.filter((p) => {
      if (methodFilter !== 'all' && p.method !== methodFilter) return false;
      if (!q) return true;
      return (
        p.memberName.toLowerCase().includes(q) ||
        p.memberCode.toLowerCase().includes(q) ||
        p.invoiceNumber.toLowerCase().includes(q) ||
        p.transactionRef.toLowerCase().includes(q)
      );
    });
  }, [payments, searchQuery, methodFilter]);

  const onSubmit = (data: PaymentFormValues) => {
    const created = collectPayment({
      memberId: data.memberId,
      amount: data.amount,
      paymentType: data.paymentType as PaymentType,
      method: data.method as PaymentMethod,
      transactionRef: data.transactionRef,
      notes: data.notes,
    });
    setLastCreatedPayment(created);
    setValue('transactionRef', `TXN-${Math.floor(10000000 + Math.random() * 89999999)}`);
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-[#151A19] text-white border border-[#151A19]">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Recorded Collections</span>
            <IndianRupee className="w-4 h-4 text-[#FF6347]" />
          </div>
          <AnimatedCounter
            value={billingSummary.totalCollected}
            format="currency"
            className="block mt-2 font-display font-bold text-2xl text-white"
          />
          <p className="text-xs text-[#FF6347] mt-1 font-mono tabular-nums">
            {billingSummary.invoiceCount} GST invoices issued
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-zinc-200">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Pending Member Dues</span>
            <AlertCircle className="w-4 h-4 text-amber-600" />
          </div>
          <AnimatedCounter
            value={billingSummary.totalPending}
            format="currency"
            className="block mt-2 font-display font-bold text-2xl text-amber-700"
          />
          <p className="text-xs text-zinc-500 mt-1">
            Across {billingSummary.duesAccounts} member accounts
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-zinc-200">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Accepted Channels</span>
            <CreditCard className="w-4 h-4 text-zinc-400" />
          </div>
          <p className="font-display font-bold text-lg text-[#151A19] mt-2">
            Cash · UPI · Card · Bank
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Simulated billing desk with instant PDF invoicing
          </p>
        </div>
      </div>

      {/* Payment Desk + History Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Collect Payment Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="xl:col-span-5 bg-white border border-zinc-200 rounded-xl p-6 space-y-4 self-start"
        >
          <div className="pb-3 border-b border-zinc-200">
            <h2 className="font-display font-bold text-lg text-[#151A19]">
              Record Simulated Payment
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Settle full, partial, or installment payments and generate an itemized GST invoice.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
              Select Member *
            </label>
            <select
              {...register('memberId', {
                onChange: (e) => {
                  const found = members.find((m) => m.id === e.target.value);
                  if (found) {
                    setValue('amount', found.pendingBalance > 0 ? found.pendingBalance : 6500);
                    setValue('paymentType', found.pendingBalance > 0 ? 'Installment' : 'Renewal');
                  }
                },
              })}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-zinc-300 bg-white focus:border-[#151A19] outline-none"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.memberCode} — {m.name}{' '}
                  {m.pendingBalance > 0 ? `(Due: ${formatCurrency(m.pendingBalance)})` : ''}
                </option>
              ))}
            </select>
          </div>

          {activeMember && (
            <div className="p-3.5 rounded-lg bg-[#F5F2EA]/70 flex items-center justify-between text-xs">
              <span className="text-zinc-600">Current Pending Balance</span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  activeMember.pendingBalance > 0 ? 'text-amber-700' : 'text-emerald-700'
                }`}
              >
                {formatCurrency(activeMember.pendingBalance)}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Payment Type
              </label>
              <select
                {...register('paymentType')}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-zinc-300 bg-white"
              >
                <option value="Full Payment">Full Payment</option>
                <option value="Partial Payment">Partial Payment</option>
                <option value="Installment">Installment</option>
                <option value="Renewal">Renewal</option>
                <option value="PT Package">PT Package</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Payment Method
              </label>
              <select
                {...register('method')}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-zinc-300 bg-white"
              >
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="Cash">Cash</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Amount (INR) *
              </label>
              <input
                type="number"
                {...register('amount', { valueAsNumber: true })}
                className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-lg border border-zinc-300 focus:border-[#151A19] outline-none"
              />
              {errors.amount && (
                <p className="text-xs text-rose-600 mt-1">{errors.amount.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Transaction Ref *
              </label>
              <input
                {...register('transactionRef')}
                className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-zinc-300 focus:border-[#151A19] outline-none"
              />
              {errors.transactionRef && (
                <p className="text-xs text-rose-600 mt-1">{errors.transactionRef.message}</p>
              )}
            </div>
          </div>

          {/* Live GST Breakdown */}
          <div className="p-3.5 rounded-lg border border-zinc-200 text-xs space-y-1.5">
            <div className="flex justify-between text-zinc-500">
              <span>Taxable Subtotal</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(Math.round(watchedAmount / 1.18))}
              </span>
            </div>
            <div className="flex justify-between text-zinc-500">
              <span>GST (18% inclusive)</span>
              <span className="font-mono tabular-nums">
                {formatCurrency(watchedAmount - Math.round(watchedAmount / 1.18))}
              </span>
            </div>
            <div className="pt-1.5 border-t border-zinc-200 flex justify-between font-bold text-[#151A19]">
              <span>Total Settlement</span>
              <span className="font-mono tabular-nums">{formatCurrency(watchedAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#FF6347] hover:bg-[#E55036] text-white font-display font-bold text-sm transition-colors cursor-pointer"
          >
            Confirm Payment &amp; Generate Invoice
          </button>

          {lastCreatedPayment && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-emerald-900 truncate">
                    {lastCreatedPayment.invoiceNumber} Ready
                  </p>
                  <p className="text-[11px] text-emerald-700 truncate">
                    {lastCreatedPayment.memberName} · {formatCurrency(lastCreatedPayment.totalAmount)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInvoice(lastCreatedPayment)}
                className="px-3 py-1.5 rounded-lg bg-[#151A19] text-white text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Preview Invoice
              </button>
            </div>
          )}
        </form>

        {/* Payment History & Invoices Ledger */}
        <div className="xl:col-span-7 bg-white border border-zinc-200 rounded-xl overflow-hidden flex flex-col">
          <div className="p-5 border-b border-zinc-200 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display font-bold text-base text-[#151A19]">
                Payment Ledger &amp; Invoices
              </h3>
              <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
                {(['all', 'UPI', 'Card', 'Cash', 'Bank Transfer'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setMethodFilter(m)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                      methodFilter === m
                        ? 'bg-[#151A19] text-white'
                        : 'text-zinc-600 hover:text-[#151A19]'
                    }`}
                  >
                    {m === 'all' ? 'All' : m}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by invoice #, member name, ID, or transaction reference..."
                className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-zinc-200 bg-[#F5F2EA]/70 focus:bg-white focus:border-[#151A19] outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-[#F5F2EA]/60 border-b border-zinc-200 text-xs text-zinc-500">
                  <th className="py-3 px-5 font-semibold">Invoice</th>
                  <th className="py-3 px-4 font-semibold">Member</th>
                  <th className="py-3 px-4 font-semibold">Channel</th>
                  <th className="py-3 px-4 font-semibold text-right">Amount</th>
                  <th className="py-3 px-5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <p className="font-mono text-xs font-semibold text-[#151A19]">
                        {p.invoiceNumber}
                      </p>
                      <p className="text-[11px] text-zinc-400 font-mono tabular-nums">
                        {formatDate(p.date)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#151A19] text-xs">{p.memberName}</p>
                      <p className="text-[11px] text-zinc-500 font-mono">
                        {p.memberCode} · {p.paymentType}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-zinc-600 whitespace-nowrap">
                      <p className="font-medium text-[#151A19]">{p.method}</p>
                      <p className="text-[11px] text-zinc-400 font-mono">{p.transactionRef}</p>
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <p className="font-mono text-xs font-bold text-[#151A19] tabular-nums">
                        {formatCurrency(p.totalAmount)}
                      </p>
                      {p.remainingBalanceAfter > 0 && (
                        <p className="text-[11px] font-mono text-amber-700 tabular-nums">
                          Bal {formatCurrency(p.remainingBalanceAfter)}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => setSelectedInvoice(p)}
                          className="p-2 rounded-lg text-zinc-600 hover:text-[#151A19] hover:bg-zinc-200/70 transition-colors"
                          title="Preview & Print Invoice"
                        >
                          <FileText className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => downloadInvoicePDF(p)}
                          className="p-2 rounded-lg text-zinc-600 hover:text-[#151A19] hover:bg-zinc-200/70 transition-colors"
                          title="Download PDF"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <InvoicePreviewModal payment={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
    </div>
  );
}
