import { useState } from 'react';
import { Mail, Search, Download, AlertCircle, CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Order } from '../lib/supabase';

type OrderWithProduct = Order & { products: { title: string } };

export default function ResendDownloadPage() {
  const [email, setEmail] = useState('');
  const [orders, setOrders] = useState<OrderWithProduct[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'found' | 'not-found'>('idle');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');

    const { data } = await supabase
      .from('orders')
      .select('*, products(title)')
      .eq('customer_email', email.toLowerCase().trim())
      .eq('status', 'paid')
      .order('created_at', { ascending: false });

    if (data && data.length > 0) {
      setOrders(data as OrderWithProduct[]);
      setStatus('found');
    } else {
      setOrders([]);
      setStatus('not-found');
    }
  };

  const isExpired = (expiresAt: string) => new Date(expiresAt) < new Date();

  return (
    <div className="min-h-screen bg-cream-50 pt-16">
      <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-100 rounded-2xl mb-5">
            <Mail size={26} className="text-emerald-700" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-charcoal-950 mb-3">Resend My Download</h1>
          <p className="text-charcoal-500 leading-relaxed">
            Enter the email address you used at checkout to retrieve your download links.
          </p>
        </div>

        {/* Search form */}
        <form onSubmit={handleSearch} className="bg-white rounded-2xl border border-cream-300 shadow-card p-6 mb-6">
          <label className="block text-sm font-medium text-charcoal-700 mb-2">Purchase email address</label>
          <div className="flex gap-3">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="input-field flex-1"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="btn-primary flex-shrink-0 px-4"
              aria-label="Search"
            >
              {status === 'loading' ? (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Search size={18} />
              )}
            </button>
          </div>
        </form>

        {/* Results */}
        {status === 'not-found' && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-100 rounded-xl p-4">
            <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-800 text-sm">No orders found</p>
              <p className="text-red-600 text-sm mt-0.5">
                No purchases were found for <strong>{email}</strong>. Make sure you're using the exact email from checkout.
              </p>
            </div>
          </div>
        )}

        {status === 'found' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-emerald-700 font-medium mb-2">
              <CheckCircle size={16} />
              Found {orders.length} {orders.length === 1 ? 'purchase' : 'purchases'} for {email}
            </div>

            {orders.map(order => {
              const expired = isExpired(order.token_expires_at);
              return (
                <div key={order.id} className="bg-white rounded-xl border border-cream-300 shadow-card p-5">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h3 className="font-medium text-charcoal-900 text-sm">{order.products?.title}</h3>
                      <p className="text-xs text-charcoal-400 mt-0.5">
                        Purchased {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <span className={`badge flex-shrink-0 ${expired ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                      {expired ? 'Link expired' : 'Active'}
                    </span>
                  </div>

                  {expired ? (
                    <p className="text-xs text-charcoal-400">
                      This download link has expired (links are valid for 7 days). Contact us to request a renewal.
                    </p>
                  ) : (
                    <Link
                      to={`/download?token=${order.download_token}`}
                      className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-900 transition-colors"
                    >
                      <Download size={15} />
                      Download PDF
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-8 text-center">
          <p className="text-sm text-charcoal-400">
            Have a question? <Link to="/faq" className="text-emerald-700 hover:underline font-medium">View our FAQ</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
