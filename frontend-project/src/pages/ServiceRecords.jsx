import { useState, useEffect } from 'react';
import Layout from '../components/Layout.jsx';
import { getServiceRecords, createServiceRecord, updateServiceRecord, deleteServiceRecord, getCars, getPackages } from '../services/api.js';
import { Plus, X, Pencil, Trash2, ClipboardList, CheckCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ServiceRecords() {
  const [records,  setRecords]  = useState([]);
  const [cars,     setCars]     = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form,  setForm]   = useState({ serviceDate: today(), carPlateNumber:'', packageId:'' });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function today() { return new Date().toISOString().slice(0,10); }

  useEffect(() => {
    Promise.all([getServiceRecords(), getCars(), getPackages()])
      .then(([r, c, p]) => { setRecords(r.data); setCars(c.data); setPackages(p.data); })
      .finally(() => setLoading(false));
  }, []);

  function openCreate() { setForm({ serviceDate: today(), carPlateNumber:'', packageId:'' }); setShowForm(true); }
  function openEdit(r)  {
    setEditItem(r);
    setForm({ serviceDate: r.ServiceDate?.slice?.(0,10) ?? today(), carPlateNumber: r.PlateNumber, packageId: String(r.PackageNumber) });
  }

  async function handleCreate(e) {
    e.preventDefault(); setSaving(true);
    try {
      const { data } = await createServiceRecord({ serviceDate: form.serviceDate, carPlateNumber: form.carPlateNumber, packageId: parseInt(form.packageId) });
      setRecords(r => [data,...r]);
      setShowForm(false);
      toast.success('Service record created');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  }

  async function handleUpdate(e) {
    e.preventDefault(); setSaving(true);
    try {
      const { data } = await updateServiceRecord(editItem.id, { serviceDate: form.serviceDate, carPlateNumber: form.carPlateNumber, packageId: parseInt(form.packageId) });
      setRecords(r => r.map(x => x.id === editItem.id ? data : x));
      setEditItem(null);
      toast.success('Record updated');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await deleteServiceRecord(deleteId);
      setRecords(r => r.filter(x => x.id !== deleteId));
      setDeleteId(null);
      toast.success('Record deleted');
    } catch { toast.error('Failed to delete'); }
    finally { setDeleting(false); }
  }

  const FormFields = ({ onSubmit, isPending, label, onClose }) => (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Service Date *</label>
        <input type="date" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700"
          value={form.serviceDate} onChange={e => setForm(f => ({...f, serviceDate: e.target.value}))} required />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Car Plate Number *</label>
        <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700"
          value={form.carPlateNumber} onChange={e => setForm(f => ({...f, carPlateNumber: e.target.value}))} required>
          <option value="">Select a car</option>
          {cars.map(c => <option key={c.PlateNumber} value={c.PlateNumber}>{c.PlateNumber} — {c.DriverName}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Package *</label>
        <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700"
          value={form.packageId} onChange={e => setForm(f => ({...f, packageId: e.target.value}))} required>
          <option value="">Select a package</option>
          {packages.map(p => <option key={p.PackageNumber} value={p.PackageNumber}>{p.PackageName} — {Number(p.PackagePrice).toLocaleString()} RWF</option>)}
        </select>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
        <button type="submit" disabled={isPending} className="flex-1 py-2 bg-primary-700 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-60">
          {isPending ? 'Saving...' : label}
        </button>
      </div>
    </form>
  );

  return (
    <Layout>
      <div className="px-8 py-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><ClipboardList size={22} className="text-primary-700" /> Service Records</h1>
            <p className="text-gray-500 text-sm mt-1">Create, view, edit and delete service records</p>
          </div>
          <button onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-700 text-white rounded-lg font-medium text-sm hover:bg-primary-600 transition-colors shadow-sm">
            <Plus size={16} /> New Record
          </button>
        </div>

        {/* Create modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 text-lg">New Service Record</h2>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <FormFields onSubmit={handleCreate} isPending={saving} label="Create Record" onClose={() => setShowForm(false)} />
            </div>
          </div>
        )}

        {/* Edit modal */}
        {editItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 text-lg">Edit Record #{editItem.id}</h2>
                <button onClick={() => setEditItem(null)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <FormFields onSubmit={handleUpdate} isPending={saving} label="Save Changes" onClose={() => setEditItem(null)} />
            </div>
          </div>
        )}

        {/* Delete confirm */}
        {deleteId != null && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm mx-4 p-6 text-center">
              <Trash2 size={32} className="mx-auto text-red-500 mb-3" />
              <h2 className="font-semibold text-gray-900 text-lg mb-1">Delete Record?</h2>
              <p className="text-gray-500 text-sm mb-6">This will permanently delete service record #{deleteId}.</p>
              <div className="flex gap-3">
                <button onClick={() => setDeleteId(null)} className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
                <button onClick={handleDelete} disabled={deleting}
                  className="flex-1 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-500 disabled:opacity-60">
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 font-medium text-gray-500">#</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Plate</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Driver</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Package</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Price</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Payment</th>
                <th className="text-right px-4 py-3 font-medium text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={8} className="px-4 py-12 text-center text-gray-400">Loading...</td></tr>}
              {!loading && records.length === 0 && (
                <tr><td colSpan={8} className="px-4 py-16 text-center">
                  <ClipboardList size={32} className="mx-auto text-gray-200 mb-3" />
                  <p className="text-gray-400 text-sm">No service records yet</p>
                </td></tr>
              )}
              {records.map(r => (
                <tr key={r.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 text-gray-400 font-mono text-xs">#{r.id}</td>
                  <td className="px-4 py-3 text-gray-700">{r.serviceDate?.slice?.(0,10) ?? r.ServiceDate}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-gray-900">{r.carPlateNumber ?? r.PlateNumber}</td>
                  <td className="px-4 py-3 text-gray-700">{r.car?.driverName ?? r.car?.DriverName ?? '-'}</td>
                  <td className="px-4 py-3 text-gray-700">{r.package?.packageName ?? r.package?.PackageName ?? '-'}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">
                    {r.package ? `${Number(r.package.packagePrice ?? r.package.PackagePrice).toLocaleString()} RWF` : '-'}
                  </td>
                  <td className="px-4 py-3">
                    {r.payment
                      ? <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200"><CheckCircle size={11} /> Paid</span>
                      : <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-orange-50 text-orange-700 border border-orange-200"><Clock size={11} /> Pending</span>
                    }
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEdit(r)} className="p-1.5 text-gray-400 hover:text-primary-700 hover:bg-primary-50 rounded-lg transition-colors"><Pencil size={14} /></button>
                      <button onClick={() => setDeleteId(r.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
