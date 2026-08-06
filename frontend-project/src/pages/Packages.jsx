import { useState, useEffect } from 'react';
import Layout from '../components/Layout.jsx';
import { getPackages, createPackage } from '../services/api.js';
import { Plus, X, Package } from 'lucide-react';
import toast from 'react-hot-toast';

const COLORS = ['bg-blue-600','bg-teal-600','bg-purple-600','bg-orange-500','bg-green-600','bg-rose-600'];

export default function Packages() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ packageName:'', packageDescription:'', packagePrice:'' });
  const [saving, setSaving] = useState(false);

  useEffect(() => { getPackages().then(r => setPackages(r.data)).finally(() => setLoading(false)); }, []);

  async function handleSubmit(e) {
    e.preventDefault(); setSaving(true);
    try {
      const { data } = await createPackage({ ...form, packagePrice: parseFloat(form.packagePrice) });
      setPackages(p => [...p, data]);
      setForm({ packageName:'', packageDescription:'', packagePrice:'' });
      setShowForm(false);
      toast.success('Package created');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to create'); }
    finally { setSaving(false); }
  }

  return (
    <Layout>
      <div className="px-8 py-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Package size={22} className="text-primary-700" /> Packages</h1>
            <p className="text-gray-500 text-sm mt-1">Washing service packages and pricing</p>
          </div>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-700 text-white rounded-lg font-medium text-sm hover:bg-primary-600 transition-colors shadow-sm">
            <Plus size={16} /> Add Package
          </button>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 text-lg">Add New Package</h2>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Package Name *</label>
                  <input className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700"
                    value={form.packageName} onChange={e => setForm(f => ({...f, packageName: e.target.value}))} placeholder="e.g. Premium Wash" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                  <textarea rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700 resize-none"
                    value={form.packageDescription} onChange={e => setForm(f => ({...f, packageDescription: e.target.value}))} placeholder="What's included" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price (RWF) *</label>
                  <input type="number" min="0" step="500" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700"
                    value={form.packagePrice} onChange={e => setForm(f => ({...f, packagePrice: e.target.value}))} placeholder="e.g. 5000" required />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 py-2 bg-primary-700 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-60">
                    {saving ? 'Saving...' : 'Create Package'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_,i) => <div key={i} className="bg-white border rounded-xl p-6 animate-pulse h-40" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {packages.map((pkg, i) => (
              <div key={pkg.PackageNumber} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 rounded-xl ${COLORS[i % COLORS.length]} flex items-center justify-center mb-4`}>
                  <Package size={20} className="text-white" />
                </div>
                <h3 className="font-semibold text-gray-900">{pkg.PackageName}</h3>
                <p className="text-gray-500 text-sm mt-1">{pkg.PackageDescription}</p>
                <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs text-gray-400 font-medium uppercase tracking-wide">Price</span>
                  <span className="font-bold text-gray-900 text-lg">{Number(pkg.PackagePrice).toLocaleString()} <span className="text-sm font-normal text-gray-400">RWF</span></span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
