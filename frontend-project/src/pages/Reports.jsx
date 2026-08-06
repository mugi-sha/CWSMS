import { useState } from 'react';
import Layout from '../components/Layout.jsx';
import { getDailyReport, getBill } from '../services/api.js';
import { BarChart2, Search, Printer, FileText } from 'lucide-react';

export default function Reports() {
  const [tab,      setTab]      = useState('daily');
  const [date,     setDate]     = useState(new Date().toISOString().slice(0,10));
  const [billId,   setBillId]   = useState('');
  const [rows,     setRows]     = useState([]);
  const [bill,     setBill]     = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  async function loadDaily() {
    setLoading(true); setError(''); setRows([]);
    try {
      const { data } = await getDailyReport(date);
      setRows(data);
    } catch { setError('Failed to load report'); }
    finally { setLoading(false); }
  }

  async function loadBill() {
    setLoading(true); setError(''); setBill(null);
    try {
      const { data } = await getBill(billId);
      setBill(data);
    } catch { setError('Service record not found'); }
    finally { setLoading(false); }
  }

  function handlePrint() { window.print(); }

  return (
    <Layout>
      <div className="px-8 py-8 max-w-5xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2"><BarChart2 size={22} className="text-primary-700" /> Reports</h1>
          <p className="text-gray-500 text-sm mt-1">Daily summary and individual bills</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-200">
          {[['daily', 'Daily Report'], ['bill', 'Service Bill']].map(([key, label]) => (
            <button key={key} onClick={() => { setTab(key); setRows([]); setBill(null); setError(''); }}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
                tab === key ? 'border-primary-700 text-primary-700' : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              {label}
            </button>
          ))}
        </div>

        {/* Daily Report */}
        {tab === 'daily' && (
          <div>
            <div className="flex items-end gap-3 mb-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Date</label>
                <input type="date" value={date} onChange={e => setDate(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700" />
              </div>
              <button onClick={loadDaily} disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-primary-700 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-60">
                <Search size={15} /> {loading ? 'Loading...' : 'Generate'}
              </button>
            </div>

            {error && <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">{error}</div>}

            {rows.length > 0 && (
              <>
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-gray-500">
                    <span className="font-semibold text-gray-900">{rows.length}</span> wash{rows.length !== 1 ? 'es' : ''} on {date}
                  </p>
                  <button onClick={handlePrint} className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                    <Printer size={13} /> Print
                  </button>
                </div>
                <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden print:shadow-none">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50">
                        <th className="text-left px-4 py-3 font-medium text-gray-500">Plate Number</th>
                        <th className="text-left px-4 py-3 font-medium text-gray-500">Driver</th>
                        <th className="text-left px-4 py-3 font-medium text-gray-500">Package</th>
                        <th className="text-left px-4 py-3 font-medium text-gray-500">Description</th>
                        <th className="text-right px-4 py-3 font-medium text-gray-500">Amount Paid</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, i) => (
                        <tr key={i} className="border-b border-gray-50 last:border-0 hover:bg-gray-50/50 transition-colors">
                          <td className="px-4 py-3 font-mono font-semibold text-gray-900">{r.plateNumber}</td>
                          <td className="px-4 py-3 text-gray-700">{r.driverName}</td>
                          <td className="px-4 py-3 text-gray-700">{r.packageName}</td>
                          <td className="px-4 py-3 text-gray-500 text-xs">{r.packageDescription}</td>
                          <td className="px-4 py-3 text-right font-semibold text-gray-900">{Number(r.amountPaid).toLocaleString()} RWF</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-gray-50 border-t border-gray-200">
                        <td colSpan={4} className="px-4 py-3 font-semibold text-gray-700">Total Revenue</td>
                        <td className="px-4 py-3 text-right font-bold text-primary-700 text-base">
                          {rows.reduce((s,r) => s + Number(r.amountPaid), 0).toLocaleString()} RWF
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </>
            )}

            {!loading && rows.length === 0 && !error && (
              <div className="bg-white border border-gray-200 rounded-xl py-16 text-center">
                <BarChart2 size={32} className="mx-auto text-gray-200 mb-3" />
                <p className="text-gray-400 text-sm">Select a date and click Generate to view the daily report</p>
              </div>
            )}
          </div>
        )}

        {/* Bill */}
        {tab === 'bill' && (
          <div>
            <div className="flex items-end gap-3 mb-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Service Record #</label>
                <input type="number" min="1" value={billId} onChange={e => setBillId(e.target.value)}
                  placeholder="e.g. 1"
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-700/30 focus:border-primary-700 w-36" />
              </div>
              <button onClick={loadBill} disabled={loading || !billId}
                className="flex items-center gap-2 px-4 py-2 bg-primary-700 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors disabled:opacity-60">
                <FileText size={15} /> {loading ? 'Loading...' : 'View Bill'}
              </button>
            </div>

            {error && <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm">{error}</div>}

            {bill && (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 print:shadow-none max-w-lg">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="font-bold text-lg text-gray-900">SmartPark CWSMS</h2>
                    <p className="text-gray-400 text-xs mt-0.5">Car Washing Service Bill</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Bill #</p>
                    <p className="font-bold text-gray-900">SR-{String(bill.servicePackageId).padStart(4,'0')}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm mb-6">
                  <div><p className="text-gray-400 text-xs">Service Date</p><p className="font-medium text-gray-900">{bill.serviceDate?.slice?.(0,10)}</p></div>
                  <div><p className="text-gray-400 text-xs">Plate Number</p><p className="font-mono font-semibold text-gray-900">{bill.car?.plateNumber}</p></div>
                  <div><p className="text-gray-400 text-xs">Driver Name</p><p className="font-medium text-gray-900">{bill.car?.driverName}</p></div>
                  <div><p className="text-gray-400 text-xs">Phone</p><p className="font-medium text-gray-900">{bill.car?.phoneNumber}</p></div>
                  <div><p className="text-gray-400 text-xs">Car Type</p><p className="text-gray-700">{bill.car?.carType}</p></div>
                  <div><p className="text-gray-400 text-xs">Car Size</p><p className="text-gray-700">{bill.car?.carSize}</p></div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Package</p>
                  <p className="font-semibold text-gray-900">{bill.package?.packageName}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{bill.package?.packageDescription}</p>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
                    <span className="text-sm text-gray-600">Package Price</span>
                    <span className="font-bold text-gray-900">{Number(bill.package?.packagePrice).toLocaleString()} RWF</span>
                  </div>
                </div>

                {bill.payment ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-green-600 font-medium uppercase tracking-wide">Payment Received</p>
                        <p className="text-xs text-green-600 mt-0.5">{bill.payment.paymentDate?.slice?.(0,10)}</p>
                      </div>
                      <span className="font-bold text-green-700 text-lg">{Number(bill.payment.amountPaid).toLocaleString()} RWF</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 text-center">
                    <p className="text-orange-600 text-sm font-medium">Payment Pending</p>
                  </div>
                )}

                <div className="flex justify-end mt-4">
                  <button onClick={handlePrint} className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">
                    <Printer size={13} /> Print Bill
                  </button>
                </div>
              </div>
            )}

            {!loading && !bill && !error && (
              <div className="bg-white border border-gray-200 rounded-xl py-16 text-center">
                <FileText size={32} className="mx-auto text-gray-200 mb-3" />
                <p className="text-gray-400 text-sm">Enter a service record number to view its bill</p>
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
