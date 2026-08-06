import { useState, useEffect } from 'react';
import Layout from '../components/Layout.jsx';
import { getDashboardStats } from '../services/api.js';
import { Car, Package, ClipboardList, CreditCard, TrendingUp, LayoutDashboard } from 'lucide-react';

function StatCard({ title, value, icon: Icon, bg, sub }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${bg}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-gray-500 text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then(r => setStats(r.data))
      .finally(() => setLoading(false));
  }, []);

  function fmtRwf(n) { return n != null ? Number(n).toLocaleString() + ' RWF' : '0 RWF'; }

  return (
    <Layout>
      <div className="px-8 py-8 max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <LayoutDashboard size={24} className="text-primary-700" /> Dashboard
          </h1>
          <p className="text-gray-500 text-sm mt-1">Overview of SmartPark car washing operations</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(5)].map((_,i) => <div key={i} className="bg-white border rounded-xl p-6 animate-pulse h-28" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard title="Total Cars Registered"  value={stats?.totalCars ?? 0}      icon={Car}          bg="bg-blue-800" />
            <StatCard title="Services Today"          value={stats?.todayServices ?? 0}  icon={ClipboardList} bg="bg-primary-700" sub="Today's wash count" />
            <StatCard title="Total Services"          value={stats?.totalServices ?? 0}  icon={ClipboardList} bg="bg-amber-500"   sub="All time" />
            <StatCard title="Total Payments"          value={stats?.totalPayments ?? 0}  icon={CreditCard}   bg="bg-green-600" />
            <StatCard title="Total Revenue"           value={fmtRwf(stats?.totalRevenue)} icon={TrendingUp}  bg="bg-purple-600" sub="All-time earnings" />
            <StatCard title="Packages Available"      value="3"                          icon={Package}      bg="bg-teal-600" />
          </div>
        )}

        <div className="mt-8 bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
          <h2 className="font-semibold text-gray-900 mb-3">How it works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm text-gray-500">
            {[
              ['1', 'Register the car on the Cars page'],
              ['2', 'Record service on Service Records'],
              ['3', 'Collect payment on the Payments page'],
            ].map(([n, text]) => (
              <div key={n} className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-primary-700/10 text-primary-700 text-xs flex items-center justify-center font-bold shrink-0 mt-0.5">{n}</span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
