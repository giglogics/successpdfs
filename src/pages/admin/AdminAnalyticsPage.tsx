import { useEffect, useState } from 'react';
import {
  DollarSign, ShoppingCart, Users, TrendingUp, Package, Mail,
  ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

type DayRevenue = { date: string; revenue: number; orders: number };
type ProductStat = { title: string; sales: number; revenue: number };

export default function AdminAnalyticsPage() {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'7' | '30' | '90'>('30');
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    paidOrders: 0,
    avgOrderValue: 0,
    totalCustomers: 0,
    totalSubscribers: 0,
    conversionRate: 0,
    dailyRevenue: [] as DayRevenue[],
    topProducts: [] as ProductStat[],
    revenueChange: 0,
    ordersChange: 0,
  });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const days = parseInt(period);
      const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
      const prevSince = new Date(Date.now() - days * 2 * 24 * 60 * 60 * 1000).toISOString();

      const [ordersRes, allOrdersRes, subRes] = await Promise.all([
        supabase.from('orders').select('*, products(title)').gte('created_at', since).order('created_at'),
        supabase.from('orders').select('amount_paid, status, created_at').gte('created_at', prevSince),
        supabase.from('newsletter_subscribers').select('id'),
      ]);

      const orders = ordersRes.data || [];
      const allOrders = allOrdersRes.data || [];

      const currentOrders = orders.filter(o => o.status === 'paid');
      const prevOrders = allOrders.filter(o => o.status === 'paid' && new Date(o.created_at) < new Date(since));

      const totalRevenue = currentOrders.reduce((sum, o) => sum + (o.amount_paid || 0), 0);
      const prevRevenue = prevOrders.reduce((sum, o) => sum + (o.amount_paid || 0), 0);

      // Daily revenue chart data
      const dailyMap: Record<string, DayRevenue> = {};
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        const key = d.toISOString().slice(0, 10);
        dailyMap[key] = { date: key, revenue: 0, orders: 0 };
      }
      currentOrders.forEach(o => {
        const key = o.created_at.slice(0, 10);
        if (dailyMap[key]) {
          dailyMap[key].revenue += o.amount_paid || 0;
          dailyMap[key].orders++;
        }
      });

      // Top products
      const productMap: Record<string, ProductStat> = {};
      currentOrders.forEach((o: { products: { title: string } | null; amount_paid: number }) => {
        const title = o.products?.title || 'Unknown';
        if (!productMap[title]) productMap[title] = { title, sales: 0, revenue: 0 };
        productMap[title].sales++;
        productMap[title].revenue += o.amount_paid || 0;
      });

      const uniqueCustomers = new Set(currentOrders.map(o => o.customer_email)).size;

      setStats({
        totalRevenue,
        totalOrders: orders.length,
        paidOrders: currentOrders.length,
        avgOrderValue: currentOrders.length ? totalRevenue / currentOrders.length : 0,
        totalCustomers: uniqueCustomers,
        totalSubscribers: subRes.data?.length || 0,
        conversionRate: orders.length ? (currentOrders.length / orders.length) * 100 : 0,
        dailyRevenue: Object.values(dailyMap),
        topProducts: Object.values(productMap).sort((a, b) => b.revenue - a.revenue).slice(0, 6),
        revenueChange: prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue) * 100 : 0,
        ordersChange: prevOrders.length > 0 ? ((currentOrders.length - prevOrders.length) / prevOrders.length) * 100 : 0,
      });
      setLoading(false);
    };
    load();
  }, [period]);

  const maxRevenue = Math.max(...stats.dailyRevenue.map(d => d.revenue), 1);

  const metricCards = [
    {
      label: 'Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      change: stats.revenueChange,
      icon: DollarSign,
      color: 'text-emerald-400',
      bg: 'bg-emerald-900/30',
    },
    {
      label: 'Paid Orders',
      value: stats.paidOrders,
      change: stats.ordersChange,
      icon: ShoppingCart,
      color: 'text-blue-400',
      bg: 'bg-blue-900/30',
    },
    {
      label: 'Avg. Order Value',
      value: `$${stats.avgOrderValue.toFixed(2)}`,
      change: null,
      icon: TrendingUp,
      color: 'text-amber-400',
      bg: 'bg-amber-900/30',
    },
    {
      label: 'Unique Customers',
      value: stats.totalCustomers,
      change: null,
      icon: Users,
      color: 'text-rose-400',
      bg: 'bg-rose-900/30',
    },
    {
      label: 'Total Subscribers',
      value: stats.totalSubscribers,
      change: null,
      icon: Mail,
      color: 'text-sky-400',
      bg: 'bg-sky-900/30',
    },
    {
      label: 'Conversion Rate',
      value: `${stats.conversionRate.toFixed(1)}%`,
      change: null,
      icon: Package,
      color: 'text-violet-400',
      bg: 'bg-violet-900/30',
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-white">Analytics</h1>
          <p className="text-slate-400 text-sm mt-0.5">Sales performance and insights</p>
        </div>
        <div className="flex gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1">
          {(['7', '30', '90'] as const).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-sm transition-all ${period === p ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              {p}d
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-24 bg-slate-800 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* Metric cards */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {metricCards.map(({ label, value, change, icon: Icon, color, bg }) => (
              <div key={label} className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className={`${bg} p-2 rounded-xl`}>
                    <Icon size={18} className={color} />
                  </div>
                  {change !== null && (
                    <div className={`flex items-center gap-1 text-xs ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {change >= 0 ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                      {Math.abs(change).toFixed(1)}%
                    </div>
                  )}
                </div>
                <div className="text-2xl font-bold text-white mb-1">{value}</div>
                <div className="text-slate-500 text-xs">{label}</div>
              </div>
            ))}
          </div>

          {/* Revenue chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
            <h2 className="text-white font-semibold text-sm mb-5">Revenue — Last {period} days</h2>
            <div className="flex items-end gap-1 h-36">
              {stats.dailyRevenue.map((day, i) => {
                const height = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 0;
                return (
                  <div
                    key={i}
                    className="flex-1 group relative"
                    title={`${day.date}: $${day.revenue.toFixed(2)}`}
                  >
                    <div
                      className={`w-full rounded-t-sm transition-all ${day.revenue > 0 ? 'bg-emerald-600 group-hover:bg-emerald-500' : 'bg-slate-800'}`}
                      style={{ height: `${Math.max(height, day.revenue > 0 ? 4 : 2)}%`, minHeight: '2px' }}
                    />
                    {/* Tooltip */}
                    {day.revenue > 0 && (
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block bg-slate-700 text-white text-xs px-2 py-1 rounded whitespace-nowrap z-10">
                        ${day.revenue.toFixed(2)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between mt-2 text-slate-600 text-xs">
              <span>{stats.dailyRevenue[0]?.date ? new Date(stats.dailyRevenue[0].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}</span>
              <span>{stats.dailyRevenue[stats.dailyRevenue.length - 1]?.date ? new Date(stats.dailyRevenue[stats.dailyRevenue.length - 1].date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}</span>
            </div>
          </div>

          {/* Top products */}
          {stats.topProducts.length > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-800">
                <h2 className="text-white font-semibold text-sm">Top Products by Revenue</h2>
              </div>
              <div className="p-4 space-y-3">
                {stats.topProducts.map((product, i) => {
                  const maxRev = stats.topProducts[0].revenue;
                  const pct = maxRev > 0 ? (product.revenue / maxRev) * 100 : 0;
                  return (
                    <div key={product.title} className="flex items-center gap-4">
                      <div className="w-6 text-slate-600 text-xs font-bold text-center">{i + 1}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-white text-xs font-medium truncate">{product.title}</span>
                          <span className="text-emerald-400 text-xs font-semibold ml-3">${product.revenue.toFixed(2)}</span>
                        </div>
                        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                      <div className="text-slate-500 text-xs w-12 text-right">{product.sales} {product.sales === 1 ? 'sale' : 'sales'}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
