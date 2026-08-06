import { useState, useEffect } from 'react';
import Layout from '../components/Layout.jsx';
import { getCars, createCar } from '../services/api.js';
import { Plus, X, Car } from 'lucide-react';
import toast from 'react-hot-toast';

const CAR_TYPES = ['Sedan','SUV','Hatchback','Pickup','Van','Truck','Minibus','Motorcycle'];
const CAR_SIZES = ['Small','Medium','Large','Extra Large'];

export default function Cars() {
  const [cars, setCars]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]       = useState({ plateNumber:'', carType:'Sedan', carSize:'Medium', driverName:'', phoneNumber:'' });
  const [saving, setSaving]   = useState(false);

  useEffect(() => { getCars().then(r => setCars(r.data)).finally(() => setLoading(false)); }, []);

  async function handleSubmit(e) {
    e.preventDefault(); setSaving(true);
    try {
      const { data } = await createCar(form);
      setCars(c => [data, ...c]);
      setForm({ plateNumber:'', carType:'Sedan', carSize:'Medium', driverName:'', phoneNumber:'' });
      setShowForm(false);
      toast.success('Car registered successfully');
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to register car'); }
    finally { setSaving(false); }
  }

  return (
    <Layout>
      <div className="px-8 py-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><Car size={22} className="text-primary-700" /> Cars</h1>
            <p className="text-gray-500 text-sm mt-1">{cars.length} registered</p>
          </div>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-primary-700 text-white rounded-lg font-medium text-sm hover:bg-primary-600 transition-colors shadow-sm">
            <Plus size={16} /> Register Car
          </button>
        </div>

        {/* Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 text-lg">Register New Car</h2>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Plate Number *</label>
                  <input className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700"
                    value={form.plateNumber} onChange={e => setForm(f => ({...f, plateNumber: e.target.value.toUpperCase()}))}
                    placeholder="e.g. RAB 123A" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Car Type *</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700"
                      value={form.carType} onChange={e => setForm(f => ({...f, carType: e.target.value}))}>
                      {CAR_TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Car Size *</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700"
                      value={form.carSize} onChange={e => setForm(f => ({...f, carSize: e.target.value}))}>
                      {CAR_SIZES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Driver Name *</label>
                  <input className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700"
                    value={form.driverName} onChange={e => setForm(f => ({...f, driverName: e.target.value}))} placeholder="Full name" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                  <input className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700"
                    value={form.phoneNumber} onChange={e => setForm(f => ({...f, phoneNumber: e.target.value}))} placeholder="e.g. 0788123456" required />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowForm(false)}
                    className="flex-1 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors">Cancel</button>
                  <button type="submit" disabled={saving}
                    className="flex-1 py-2 bg-primary-700 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-60">
                    {saving ? 'Saving...' : 'Register'}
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
                <th className="text-left px-4 py-3 font-medium text-gray-500">Plate Number</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Type</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Size</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Driver Name</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Phone</th>
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={5} className="px-4 py-12 text-center text-gray-400">Loading...</td></tr>}
              {!loading && cars.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-16 text-center">
                  <Car size={32} className="mx-auto text-gray-200 mb-3" />
                  <p className="text-gray-400 text-sm">No cars yet</p>
                  <button onClick={() => setShowForm(true)} className="mt-2 text-primary-700 text-sm hover:underline">Register first car</button>
                </td></tr>
              )}
              {cars.map(car => (
                <tr key={car.PlateNumber} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 font-mono font-semibold text-gray-900">{car.PlateNumber}</td>
                  <td className="px-4 py-3 text-gray-700">{car.CarType}</td>
                  <td className="px-4 py-3"><span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-cyan-50 text-cyan-700 border border-cyan-200">{car.CarSize}</span></td>
                  <td className="px-4 py-3 text-gray-700">{car.DriverName}</td>
                  <td className="px-4 py-3 text-gray-500">{car.PhoneNumber}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
