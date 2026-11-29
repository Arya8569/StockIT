import React from 'react';
import { Printer, CheckCircle2, X, Store, Calendar, CreditCard, Tag } from 'lucide-react';

export const InvoiceModal = ({ invoice, storeProfile, onClose }) => {
  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const invoiceDate = new Date(invoice.created_at || Date.now()).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });

  return (
    <div
      className="fixed inset-0 z-50 bg-[#162B33]/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
    >
      <div className="bg-white rounded-3xl border border-[#B8D4DE] shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden my-auto animate-fade-in">
        {/* Header banner - fixed top */}
        <div className="bg-[#213D48] text-white px-5 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E2F1EE] text-[#213D48] flex items-center justify-center flex-shrink-0">
              <CheckCircle2 className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h3 id="invoice-modal-title" className="text-base font-bold text-white leading-tight">
                Payment Successful!
              </h3>
              <p className="text-xs text-[#DCEEF3]/80">Inventory updated & deducted live</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            aria-label="Close invoice"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Invoice Slip Content */}
        <div className="overflow-y-auto flex-1 p-5 sm:p-6 bg-[#FCFDFD]">
          <div id="printable-bill" className="space-y-4 text-xs text-[#162B33]">
            {/* Shop Header */}
            <div className="text-center pb-3 border-b border-dashed border-[#B8D4DE]">
              <div className="w-9 h-9 mx-auto rounded-xl bg-[#213D48] text-white flex items-center justify-center font-black mb-1 text-sm">
                S
              </div>
              <h4 className="font-extrabold text-sm text-[#162B33]">{storeProfile?.name || 'Sharma Kirana & General Store'}</h4>
              <p className="text-[11px] text-[#507382]">{storeProfile?.subtitle || 'Local Commerce Hub'}</p>
              <p className="text-[10px] text-[#507382] mt-0.5">{storeProfile?.locality || 'Main Market, Sector 14, Gurugram'}</p>
              <p className="text-[10px] text-[#507382]">Phone: {storeProfile?.phone || '+91 98765 43210'}</p>
            </div>

            {/* Invoice Meta */}
            <div className="flex items-center justify-between text-[11px] py-1 border-b border-[#B8D4DE]/40">
              <div>
                <span className="text-[#507382]">Bill No: </span>
                <span className="font-mono font-bold text-[#162B33]">{invoice.invoice_number}</span>
              </div>
              <div className="flex items-center gap-1 text-[#507382]">
                <Calendar className="w-3 h-3" />
                <span>{invoiceDate}</span>
              </div>
            </div>

            {/* Itemized Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-[#B8D4DE] text-[10px] uppercase tracking-wider text-[#507382]">
                    <th className="py-1">Item</th>
                    <th className="py-1 text-center">Qty</th>
                    <th className="py-1 text-right">Price</th>
                    <th className="py-1 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#B8D4DE]/30">
                  {(invoice.items || []).map((it, idx) => (
                    <tr key={idx} className="py-1.5">
                      <td className="py-1.5">
                        <div className="font-semibold text-[#162B33]">{it.name}</div>
                        {it.applied_discount_percent > 0 && (
                          <div className="text-[9px] text-amber-700 font-bold flex items-center gap-0.5">
                            <Tag className="w-2.5 h-2.5" />
                            <span>{it.applied_discount_percent}% Clearance Applied</span>
                          </div>
                        )}
                      </td>
                      <td className="py-1.5 text-center font-medium">{it.quantity}</td>
                      <td className="py-1.5 text-right font-medium">₹{it.final_price_per_unit}</td>
                      <td className="py-1.5 text-right font-bold">₹{it.line_total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Summary */}
            <div className="pt-2 border-t border-dashed border-[#B8D4DE] space-y-1.5 text-right">
              <div className="flex justify-between text-[#507382]">
                <span>Subtotal:</span>
                <span>₹{invoice.subtotal}</span>
              </div>
              {invoice.discount_total > 0 && (
                <div className="flex justify-between text-amber-800 font-semibold">
                  <span>Clearance Savings:</span>
                  <span>-₹{invoice.discount_total}</span>
                </div>
              )}
              <div className="flex justify-between text-sm font-black text-[#162B33] pt-1 border-t border-[#162B33]">
                <span>Grand Total:</span>
                <span className="text-emerald-800">₹{invoice.grand_total}</span>
              </div>
              <div className="flex justify-between text-[10px] text-[#507382] pt-1">
                <span>Payment Mode:</span>
                <span className="font-bold uppercase text-[#213D48] flex items-center gap-1 justify-end">
                  <CreditCard className="w-3 h-3" />
                  {invoice.payment_mode || 'CASH / UPI'}
                </span>
              </div>
            </div>

            {/* Footer note */}
            <div className="text-center text-[10px] text-[#507382] pt-3 border-t border-[#B8D4DE]/40">
              <p>Thank you for shopping at your neighborhood store! 🙏</p>
              <p className="mt-0.5 font-mono text-[9px]">StockIt Billing Counter</p>
            </div>
          </div>
        </div>

        {/* Modal Actions - fixed bottom */}
        <div className="bg-[#E4EFF3]/90 px-5 py-3 border-t border-[#B8D4DE] flex items-center justify-between gap-3 flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-full bg-white text-[#507382] border border-[#B8D4DE] hover:bg-[#DCEEF3] transition-colors"
          >
            Done (Next Bill)
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-full bg-[#213D48] text-white hover:bg-[#162B33] shadow-sm transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Print Invoice</span>
          </button>
        </div>
      </div>
    </div>
  );
};
