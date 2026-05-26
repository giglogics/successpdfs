import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package, ShoppingCart, Mail, FileText, TrendingUp, DollarSign,
  Users, Eye, ArrowUpRight, Clock
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Stats = {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalSubscribers: number;
  recentOrders: Array<{
    id: string;
    customer_email: string;
    amount_paid: number;
    status: string;
    created_at: string;
    products: { title: string } | null;
  }>;
  topProducts: Array<{ title: string; count: number; revenue: number }>;
};

const STATUS_COLORS: Record<string, string> = {
  paid: 'bg-emerald-900/40 text-emerald-400',
  pending: 'bg-yellow-900/40 text-yellow-400',
  failed: 'bg-red-900/40 text-red-400',
  refunded: 'bg-slate-700 text-slate-400',
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [ordersRes, productsRes, subscribersRes] = await Promise.all([
        supabase.from('orders').select('*, products(title)').order('created_at', { ascending: false }),
        supabase.from('products').select('id').eq('published', true),
        supabase.from('newsletter_subscribers').select('id'),
      ]);

      const orders = ordersRes.data || [];
      const paidOrders = orders.filter(o => o.status === 'paid');
      const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.amount_paid || 0), 0);

      // Top products by order count
      const productMap: Record<string, { title: string; count: number; revenue: number }> = {};
      paidOrders.forEach(o => {
        const title = o.products?.title || 'Unknown';
        if (!productMap[title]) productMap[title] = { title, count: 0, revenue: 0 };
        productMap[title].count++;
        productMap[title].revenue += o.amount_paid || 0;
      });
      const topProducts = Object.values(productMap).sort((a, b) => b.count - a.count).slice(0, 5);

      setStats({
        totalRevenue,
        totalOrders: orders.length,
        totalProducts: productsRes.data?.length || 0,
        totalSubscribers: subscribersRes.data?.length || 0,
        recentOrders: orders.slice(0, 8) as Stats['recentOrders'],
        topProducts,
      });
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-slate-800 rounded-xl w-64" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-28 bg-slate-800 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Revenue',
      value: `$${(stats?.totalRevenue ?? 0).toFixed(2)}`,
      icon: DollarSign,
      color: 'text-emerald-400',
      bg: 'bg-emerald-900/30',
      link: '/admin/orders',
    },
    {
      label: 'Total Orders',
      value: stats?.totalOrders ?? 0,
      icon: ShoppingCart,
      color: 'text-blue-400',
      bg: 'bg-blue-900/30',
      link: '/admin/orders',
    },
    {
      label: 'Published Products',
      value: stats?.totalProducts ?? 0,
      icon: Package,
      color: 'text-amber-400',
      bg: 'bg-amber-900/30',
      link: '/admin/products',
    },
    {
      label: 'Newsletter Subscribers',
      value: stats?.totalSubscribers ?? 0,
      icon: Mail,
      color: 'text-rose-400',
      bg: 'bg-rose-900/30',
      link: '/admin/newsletter',
    },
  ];

  const quickLinks = [
    { label: 'Add Product', to: '/admin/products/new', icon: Package },
    { label: 'New Blog Post', to: '/admin/blog/new', icon: FileText },
    { label: 'View Orders', to: '/admin/orders', icon: ShoppingCart },
    { label: 'Send Newsletter', to: '/admin/newsletter', icon: Mail },
    { label: 'Edit Homepage', to: '/admin/homepage', icon: Eye },
    { label: 'View Analytics', to: '/admin/analytics', icon: TrendingUp },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-serif font-semibold text-white mb-1">Dashboard</h1>
        <p className="text-slate-400 text-sm">Welcome back. Here's what's happening today.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {statCards.map(({ label, value, icon: Icon, color, bg, link }) => (
          <Link
            key={label}
            to={link}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-all group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`${bg} p-2.5 rounded-xl`}>
                <Icon size={20} className={color} />
              </div>
              <ArrowUpRight size={16} className="text-slate-600 group-hover:text-slate-400 transition-colors" />
            </div>
            <div className="text-2xl font-bold text-white mb-1">{value}</div>
            <div className="text-slate-500 text-xs font-medium">{label}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
            <h2 className="text-white font-semibold text-sm flex items-center gap-2">
              <Clock size={15} className="text-slate-500" />
              Recent Orders
            </h2>
            <Link to="/admin/orders" className="text-emerald-400 text-xs hover:underline flex items-center gap-1">
              View all <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-slate-800">
            {stats?.recentOrders.length === 0 ? (
              <div className="py-10 text-center text-slate-500 text-sm">No orders yet.</div>
            ) : (
              stats?.recentOrders.map(order => (
                <div key={order.id} className="px-6 py-3.5 flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 text-xs font-bold flex-shrink-0">
                    {order.customer_email[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-xs font-medium truncate">{order.customer_email}</div>
                    <div className="text-slate-500 text-xs truncate">{order.products?.title || '—'}</div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-white text-sm font-semibold">${(order.amount_paid || 0).toFixed(2)}</div>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[order.status] || 'bg-slate-700 text-slate-400'}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* Quick actions */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-800">
              <h2 className="text-white font-semibold text-sm">Quick Actions</h2>
            </div>
            <div className="p-3 space-y-1">
              {quickLinks.map(({ label, to, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all text-sm group"
                >
                  <Icon size={15} className="text-slate-600 group-hover:text-emerald-400 transition-colors" />
                  {label}
                  <ArrowUpRight size={13} className="ml-auto text-slate-700 group-hover:text-slate-500" />
                </Link>
              ))}
            </div>
          </div>

          {/* Top products */}
          {(stats?.topProducts?.length ?? 0) > 0 && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800">
                <h2 className="text-white font-semibold text-sm flex items-center gap-2">
                  <Users size={14} className="text-slate-500" />
                  Top Products
                </h2>
              </div>
              <div className="p-4 space-y-3">
                {stats?.topProducts.map((p, i) => (
                  <div key={p.title} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-lg bg-slate-800 flex items-center justify-center text-slate-500 text-xs font-bold">
                      {i + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-white text-xs font-medium truncate">{p.title}</div>
                      <div className="text-slate-500 text-xs">{p.count} {p.count === 1 ? 'sale' : 'sales'}</div>
                    </div>
                    <div className="text-emerald-400 text-xs font-semibold">${p.revenue.toFixed(2)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
