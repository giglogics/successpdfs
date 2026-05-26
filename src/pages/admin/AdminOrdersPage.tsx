import { useEffect, useState } from 'react';
import { Search, Download, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Order = {
  id: string;
  customer_email: string;
  amount_paid: number;
  status: string;
  created_at: string;
  download_count: number;
  stripe_session_id: string;
  products: { title: string } | null;
};

const STATUS_COLORS: Record<string, string> = {
  paid: 'bg-emerald-900/40 text-emerald-400 border-emerald-800',
  pending: 'bg-yellow-900/40 text-yellow-400 border-yellow-800',
  failed: 'bg-red-900/40 text-red-400 border-red-800',
  refunded: 'bg-slate-700 text-slate-400 border-slate-600',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('orders')
      .select('*, products(title)')
      .order('created_at', { ascending: false });
    setOrders((data as Order[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const filtered = orders.filter(o => {
    const matchesSearch = !search ||
      o.customer_email.toLowerCase().includes(search.toLowerCase()) ||
      o.products?.title.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalRevenue = orders.filter(o => o.status === 'paid').reduce((sum, o) => sum + (o.amount_paid || 0), 0);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-white">Orders</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {orders.filter(o => o.status === 'paid').length} paid orders · ${totalRevenue.toFixed(2)} revenue
          </p>
        </div>
        <button onClick={load} className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl text-sm transition-all">
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by email or product..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
        >
          <option value="all">All statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-500">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-500">No orders found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left text-xs font-medium text-slate-500 px-6 py-3.5">Customer</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3.5">Product</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3.5">Amount</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3.5">Status</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3.5">Downloads</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-6 py-3.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(order => (
                  <tr key={order.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 text-xs font-bold flex-shrink-0">
                          {order.customer_email[0].toUpperCase()}
                        </div>
                        <span className="text-white text-sm">{order.customer_email}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-slate-300 text-sm">{order.products?.title || '—'}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-white text-sm font-semibold">${(order.amount_paid || 0).toFixed(2)}</span>
                    </td>
                    <td className="px-4 py-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full border ${STATUS_COLORS[order.status] || 'bg-slate-700 text-slate-400 border-slate-600'}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5 text-slate-400 text-sm">
                        <Download size={12} />
                        {order.download_count || 0}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-500 text-xs">
                        {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
