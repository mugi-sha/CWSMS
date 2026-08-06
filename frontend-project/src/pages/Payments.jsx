import { useState, useEffect } from 'react';
import Layout from '../components/Layout.jsx';
import { getPayments, createPayment, getServiceRecords } from '../services/api.js';
import { Plus, X, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Payments() {
  const [payments,  setPayments]  = useState([]);
  const [records,   setRecords]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [showForm,  setShowForm]  = useState(false);
  const [form, setForm] = useState({ servicePackageId:'', amountPaid:'', paymentDate: today() });
  const [saving, setSaving] = useState(false);

  function today() { return new Date().toISOString().slice(0,10); }

  useEffect(() => {
    Promise.all([getPayments(), getServiceRecords()])
      .then(([p, s]) => { setPayments(p.data); setRecords(s.data); })
      .finally(() => setLoading(false));
  }, []);

  const unpaid = records.filter(r => !r.payment);

  function handleRecordSelect(id) {
    const r = records.find(x => String(x.id) === id);
    setForm(f => ({
      ...f, servicePackageId: id,
      amountPaid: r?.package ? String(Number(r.package.packagePrice ?? r.package.PackagePrice)) : f.amountPaid,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault(); setSaving(true);
    try {
      const { data } = await createPayment({
        servicePackageId: parseInt(form.servicePackageId),
        amountPaid: parseFloat(form.amountPaid),
        paymentDate: form.paymentDate,
      });
      setPayments(p => [data, ...p]);
      // mark the service record as paid in local state
      setRecords(r => r.map(x => x.id === parseInt(form.servicePackageId) ? { ...x, payment: data } : x));
      setForm({ servicePackageId:'', amountPaid:'', paymentDate: today() });
      setShowForm(false);
      toast.success('Payment recorded');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  }

  const total = payments.reduce((s, p) => s + Number(p.AmountPaid ?? p.amountPaid), 0);

  return (
    <Layout>
      <div className="px-8 py-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><CreditCard size={22} className="text-primary-700" /> Payments</h1>
            <p className="text-gray-500 text-sm mt-1">Record and track service payments</p>
          </div>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-700 text-white rounded-lg font-medium text-sm hover:bg-primary-600 transition-colors shadow-sm">
            <Plus size={16} /> Record Payment
          </button>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 text-lg">Record Payment</h2>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Service Record *</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700"
                    value={form.servicePackageId} onChange={e => handleRecordSelect(e.target.value)} required>
                    <option value="">Select service record</option>
                    {unpaid.map(r => (
                      <option key={r.id} value={r.id}>
                        #{r.id} — {r.carPlateNumber ?? r.PlateNumber} — {r.package?.packageName ?? r.package?.PackageName} ({(r.serviceDate ?? r.ServiceDate)?.slice?.(0,10)})
                      </option>
                    ))}
                  </select>
                  {unpaid.length === 0 && <p className="text-xs text-gray-400 mt-1">All records are already paid.</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount Paid (RWF) *</label>
                  <input type="number" min="0" step="500"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700"
                    value={form.amountPaid} onChange={e => setForm(f => ({...f, amountPaid: e.target.value}))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Date *</label>
                  <input type="date"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700"
                    value={form.paymentDate} onChange={e => setForm(f => ({...f, paymentDate: e.target.value}))} required />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 py-2 bg-primary-700 text-white rounded-lg text-sm font-medium hover:bg-primary-600 disabled:opacity-60">
                    {saving ? 'Saving...' : 'Record Payment'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 font-medium text-gray-500">#</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Service Record</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Amount Paid</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Payment Date</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={4} className="px-4 py-12 text-center text-gray-400">Loading...</td></tr>}
              {!loading && payments.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-16 text-center">
                  <CreditCard size={32} className="mx-auto text-gray-200 mb-3" />
                  <p className="text-gray-400 text-sm">No payments recorded yet</p>
                </td></tr>
              )}
              {payments.map(p => (
                <tr key={p.PaymentNumber ?? p.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 text-gray-400 font-mono text-xs">#{p.PaymentNumber ?? p.id}</td>
                  <td className="px-4 py-3 text-gray-500 font-mono text-xs">Service #{p.RecordNumber ?? p.servicePackageId}</td>
                  <td className="px-4 py-3 font-bold text-gray-900">{Number(p.AmountPaid ?? p.amountPaid).toLocaleString()} RWF</td>
                  <td className="px-4 py-3 text-gray-700">{(p.PaymentDate ?? p.paymentDate)?.slice?.(0,10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {payments.length > 0 && (
          <div className="mt-4 bg-primary-700/5 border border-primary-700/20 rounded-xl px-5 py-4 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Total Revenue</span>
            <span className="text-xl font-bold text-primary-700">{total.toLocaleString()} RWF</span>
          </div>
        )}
      </div>
    </Layout>
  );
}
