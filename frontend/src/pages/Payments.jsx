import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { CreditCard, Plus, Printer, FileText, Check, AlertCircle, ShoppingBag } from 'lucide-react';

export default function Payments() {
  const { authFetch } = useAuth();
  const [payments, setPayments] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Collect Payment Form State
  const [memberId, setMemberId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [formSuccess, setFormSuccess] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Invoice Details Modal state
  const [activeInvoice, setActiveInvoice] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);

  const fetchPaymentsData = async () => {
    try {
      const payRes = await authFetch('/payments');
      const payData = await payRes.json();
      if (payData.success) setPayments(payData.data);

      // Fetch members list to populate dropdown
      const memRes = await authFetch('/members');
      const memData = await memRes.json();
      if (memData.success) setMembers(memData.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPaymentsData();
  }, []);

  const handleCollectPayment = async (e) => {
    e.preventDefault();
    if (!memberId) return;

    setSubmitting(true);
    setFormError('');
    setFormSuccess('');

    try {
      const res = await authFetch('/payments', {
        method: 'POST',
        body: JSON.stringify({ memberId, paymentMethod })
      });
      const result = await res.json();

      if (result.success) {
        setFormSuccess(result.message);
        setMemberId(''); // Clear form selection
        fetchPaymentsData(); // Reload listings
      } else {
        setFormError(result.message || 'Payment collection failed.');
      }
    } catch (err) {
      setFormError('Server connection failure.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenInvoice = async (paymentId) => {
    try {
      const res = await authFetch(`/payments/invoice/${paymentId}`);
      const data = await res.json();
      if (data.success) {
        setActiveInvoice(data.data);
        setShowInvoiceModal(true);
      }
    } catch (err) {
      alert('Failed to load invoice items.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 font-sans text-slate-100 no-print">
      {/* Title Header */}
      <div>
        <h2 className="text-2xl font-black font-display text-white">Billing & Payments</h2>
        <p className="text-sm text-slate-400">Collect membership payments, print GST invoices, and track outstanding dues.</p>
      </div>

      {/* Grid: Form on Left, Log on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left pane: Collect Payment Form (4 cols) */}
        <div className="lg:col-span-4 glass-panel p-6 rounded-2xl glow-green flex flex-col justify-between h-[360px]">
          <div>
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-6">
              <ShoppingBag className="w-5 h-5 text-gym-accent" />
              <h3 className="font-bold text-sm text-white">Collect Plan Subscription Dues</h3>
            </div>

            <form onSubmit={handleCollectPayment} className="space-y-5">
              {/* Select Member */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Select Member</label>
                <select
                  required
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                >
                  <option value="">-- Choose Member --</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fullName} ({m.plan ? m.plan.name : 'No Active Plan'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Payment Method */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Transaction Method</label>
                <select
                  required
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-800 bg-[#121A2C]/50 text-xs text-white focus:outline-none focus:border-gym-accent"
                >
                  <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                  <option value="Cash">Cash in Hand</option>
                  <option value="Card">POS Credit/Debit Card</option>
                  <option value="Online">Net Banking / Razorpay</option>
                </select>
              </div>

              {/* Success/Error warnings */}
              {formError && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="p-3 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 text-xs flex items-center gap-2">
                  <Check className="w-4 h-4 flex-shrink-0" />
                  <span>{formSuccess}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !memberId}
                className="w-full py-3 px-4 rounded-xl bg-gym-accent hover:bg-gym-accentHover disabled:bg-slate-800 text-[#080B11] font-black text-xs transition shadow-lg shadow-lime-500/15 uppercase tracking-wider"
              >
                {submitting ? 'Generating Invoice...' : 'Collect & Print Invoice'}
              </button>
            </form>
          </div>
        </div>

        {/* Right pane: Payments History Log (8 cols) */}
        <div className="lg:col-span-8 glass-panel rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/10">
            <h3 className="text-base font-bold text-white">Payment Transaction Registers</h3>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center h-48">
                <div className="w-8 h-8 rounded-full border-2 border-t-gym-accent border-slate-800 animate-spin" />
              </div>
            ) : payments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                <CreditCard className="w-10 h-10 text-slate-700 animate-pulse-slow mb-3" />
                <p className="text-sm font-semibold text-slate-400">No payment records logged.</p>
              </div>
            ) : (
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-xs font-bold uppercase tracking-wider">
                    <th className="px-6 py-4">Invoice #</th>
                    <th className="px-6 py-4">Member Name</th>
                    <th className="px-6 py-4">Method</th>
                    <th className="px-6 py-4">Base Amount</th>
                    <th className="px-6 py-4">GST (18%)</th>
                    <th className="px-6 py-4">Total Paid</th>
                    <th className="px-6 py-4 text-right">Invoices</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-900/30 transition">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-white">
                        {p.invoiceNumber}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-200">
                        {p.member ? p.member.fullName : 'Anonymous Member'}
                      </td>
                      <td className="px-6 py-4 font-bold text-[10px] text-slate-400 uppercase">
                        {p.paymentMethod}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-300">
                        ₹{p.amount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-350">
                        ₹{p.gstAmount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs font-bold text-gym-accent">
                        ₹{p.totalAmount.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleOpenInvoice(p.id)}
                          className="p-1.5 rounded-lg border border-slate-850 bg-[#121A2C]/10 hover:border-gym-accent hover:text-gym-accent text-slate-400 transition"
                          title="Generate Printable GST Invoice Receipt"
                        >
                          <FileText className="w-4.5 h-4.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Corporate Printable GST Invoice Modal */}
      {showInvoiceModal && activeInvoice && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto print:static print:bg-white print:p-0">
          {/* Main A4 Document Box */}
          <div className="w-full max-w-3xl bg-white dark:bg-[#0C1220] text-slate-800 dark:text-slate-100 p-8 rounded-2xl shadow-2xl relative border border-slate-200 dark:border-slate-800 print:border-none print:shadow-none print:w-full print:max-w-none print:p-0 print:m-0 animate-fade-in font-sans">
            
            {/* Action Tools Header (No Print) */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-5 mb-6 no-print">
              <span className="text-xs font-bold text-gym-accent uppercase flex items-center gap-1.5">
                <FileText className="w-4 h-4" />
                <span>GST Tax Invoice Receipt</span>
              </span>
              <div className="flex gap-2">
                <button
                  onClick={handlePrint}
                  className="py-1.5 px-3.5 rounded-lg bg-gym-accent hover:bg-gym-accentHover text-[#080B11] font-black text-xs transition flex items-center gap-1.5 shadow-md shadow-lime-500/10"
                >
                  <Printer className="w-4.5 h-4.5" />
                  <span>Print A4 Invoice</span>
                </button>
                <button
                  onClick={() => setShowInvoiceModal(false)}
                  className="py-1.5 px-3 rounded-lg border border-slate-350 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-400 font-bold text-xs transition"
                >
                  Close Receipt
                </button>
              </div>
            </div>

            {/* Corporate Branding GST details */}
            <div className="grid grid-cols-2 gap-4 pb-8 border-b border-slate-200 dark:border-slate-800/80">
              <div>
                <h4 className="text-2xl font-black font-display tracking-tight text-slate-950 dark:text-white leading-none">
                  FITTRACK <span className="text-gym-accent dark:text-gym-accent">PRO</span>
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">FitTrack Pro Gyms Pvt. Ltd.</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 leading-normal">
                  Sec-15, Rohini, Near Metro, New Delhi - 110085<br />
                  Support: operations@fittrackpro.com | +91 99999 88888
                </p>
              </div>
              <div className="text-right">
                <h5 className="text-lg font-black text-slate-950 dark:text-white uppercase tracking-wider">GST INVOICE</h5>
                <p className="text-xs font-mono font-bold text-gym-accent dark:text-gym-accent mt-1">
                  Serial No: {activeInvoice.invoiceNumber}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 font-medium">
                  Date: {new Date(activeInvoice.paymentDate).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}<br />
                  GSTIN: 07AAAAA1111A1Z1 (Delhi, SGST 9%, CGST 9%)
                </p>
              </div>
            </div>

            {/* Customer demographic billing sheets */}
            <div className="grid grid-cols-2 gap-4 py-6 border-b border-slate-200 dark:border-slate-800/60 text-xs">
              <div>
                <p className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Billed To (Client)</p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white leading-none mb-1.5">{activeInvoice.member?.fullName}</p>
                <p className="text-[10px] text-slate-450 dark:text-slate-400 leading-normal">
                  Phone: {activeInvoice.member?.phone}<br />
                  Email: {activeInvoice.member?.email}<br />
                  Address: {activeInvoice.member?.address || 'N/A'}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Payment Details</p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white leading-none mb-1.5">Status: PAID</p>
                <p className="text-[10px] text-slate-450 dark:text-slate-400 leading-normal">
                  Method: {activeInvoice.paymentMethod}<br />
                  Reference: UPI-TXN-REF-{Math.floor(100000 + Math.random() * 900000)}<br />
                  Tax Category: Standard Composition
                </p>
              </div>
            </div>

            {/* Invoiced items list grid */}
            <div className="py-6">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                    <th className="pb-3">Description of Subscription Pack</th>
                    <th className="pb-3 text-right">Taxable Value</th>
                    <th className="pb-3 text-right">CGST (9%)</th>
                    <th className="pb-3 text-right">SGST (9%)</th>
                    <th className="pb-3 text-right">Gross Total Sum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-850">
                  <tr className="text-slate-800 dark:text-slate-200">
                    <td className="py-4">
                      <p className="font-bold text-sm text-slate-900 dark:text-white leading-none mb-1">
                        {activeInvoice.member?.plan?.name || 'Elite Gym Membership'}
                      </p>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 capitalize">
                        Duration: {activeInvoice.member?.plan?.duration || 'monthly'}
                      </span>
                    </td>
                    <td className="py-4 text-right font-mono">₹{activeInvoice.amount.toLocaleString()}</td>
                    <td className="py-4 text-right font-mono">₹{(activeInvoice.gstAmount / 2).toLocaleString()}</td>
                    <td className="py-4 text-right font-mono">₹{(activeInvoice.gstAmount / 2).toLocaleString()}</td>
                    <td className="py-4 text-right font-mono font-bold text-slate-950 dark:text-white">₹{activeInvoice.totalAmount.toLocaleString()}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Calculations totals summary box */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
              <div className="md:col-span-7 text-xs text-slate-450 dark:text-slate-400 italic">
                <p className="font-bold text-slate-500 dark:text-slate-450 not-italic uppercase tracking-wide mb-1">Declaration</p>
                This is a computer-generated GST tax receipt invoice. No physical seal signature is required. Fees once collected are non-refundable. Thank you for choosing FitTrack Pro Gym!
              </div>

              {/* Total calculations */}
              <div className="md:col-span-5 text-right space-y-2 text-xs border-l border-slate-100 dark:border-slate-850 pl-6">
                <div className="flex justify-between">
                  <span className="text-slate-500">Taxable Value (Base):</span>
                  <span className="font-mono">₹{activeInvoice.amount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Central Tax (CGST 9%):</span>
                  <span className="font-mono">₹{(activeInvoice.gstAmount / 2).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">State Tax (SGST 9%):</span>
                  <span className="font-mono">₹{(activeInvoice.gstAmount / 2).toLocaleString()}</span>
                </div>
                <div className="flex justify-between border-t border-slate-250 dark:border-slate-800 pt-2 text-sm font-black">
                  <span className="text-slate-950 dark:text-white">Gross Amount Paid:</span>
                  <span className="text-gym-accent dark:text-gym-accent font-mono">₹{activeInvoice.totalAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
