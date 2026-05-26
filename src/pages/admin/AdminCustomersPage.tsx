import { useEffect, useState } from 'react';
import { Search, ShoppingCart, Mail } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Customer = {
  email: string;
  orderCount: number;
  totalSpent: number;
  lastOrder: string;
  products: string[];
};

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from('orders')
        .select('customer_email, amount_paid, status, created_at, products(title)')
        .eq('status', 'paid')
        .order('created_at', { ascending: false });

      if (!data) { setLoading(false); return; }

      const map: Record<string, Customer> = {};
      data.forEach((order: { customer_email: string; amount_paid: number; created_at: string; products: { title: string } | null }) => {
        const email = order.customer_email;
        if (!map[email]) {
          map[email] = { email, orderCount: 0, totalSpent: 0, lastOrder: order.created_at, products: [] };
        }
        map[email].orderCount++;
        map[email].totalSpent += order.amount_paid || 0;
        if (order.products?.title && !map[email].products.includes(order.products.title)) {
          map[email].products.push(order.products.title);
        }
        if (new Date(order.created_at) > new Date(map[email].lastOrder)) {
          map[email].lastOrder = order.created_at;
        }
      });

      setCustomers(Object.values(map).sort((a, b) => b.totalSpent - a.totalSpent));
      setLoading(false);
    };
    load();
  }, []);

  const filtered = customers.filter(c =>
    !search || c.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-serif font-semibold text-white">Customers</h1>
        <p className="text-slate-400 text-sm mt-0.5">{customers.length} unique buyers</p>
      </div>

      <div className="relative mb-5 max-w-sm">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by email..."
          className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm"
        />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-500">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-500">No customers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left text-xs font-medium text-slate-500 px-6 py-3.5">Customer</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3.5">Orders</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3.5">Total Spent</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3.5">Purchases</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-6 py-3.5">Last Order</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(customer => (
                  <tr key={customer.email} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {customer.email[0].toUpperCase()}
                        </div>
                        <div>
                          <div className="text-white text-sm">{customer.email}</div>
                          <a
                            href={`mailto:${customer.email}`}
                            className="flex items-center gap-1 text-emerald-500 text-xs hover:underline mt-0.5"
                          >
                            <Mail size={10} /> Send email
                          </a>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-1.5 text-slate-300 text-sm">
                        <ShoppingCart size={13} className="text-slate-500" />
                        {customer.orderCount}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-emerald-400 font-semibold text-sm">${customer.totalSpent.toFixed(2)}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1">
                        {customer.products.slice(0, 2).map(p => (
                          <span key={p} className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full max-w-32 truncate">{p}</span>
                        ))}
                        {customer.products.length > 2 && (
                          <span className="text-xs text-slate-500">+{customer.products.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-500 text-xs">
                        {new Date(customer.lastOrder).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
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
