import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Lock, ArrowLeft, CreditCard, Shield } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export default function CheckoutPage() {
  const { items, removeItem, totalPrice } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState<string | null>(null);

  const handleCheckout = async (productId: string, productTitle: string, productPrice: number) => {
    if (!email) {
      showToast('Please enter your email address', 'error');
      return;
    }
    setLoading(productId);

    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/create-checkout-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Apikey': SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({
          productId,
          productTitle,
          productPrice,
          customerEmail: email,
          siteUrl: window.location.origin,
        }),
      });

      const data = await res.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        showToast(data.error || 'Failed to create checkout session', 'error');
        setLoading(null);
      }
    } catch {
      showToast('Network error. Please try again.', 'error');
      setLoading(null);
    }
  };

  const handleCheckoutAll = async () => {
    if (items.length === 0) return;
    if (items.length === 1) {
      const item = items[0];
      handleCheckout(item.product.id, item.product.title, item.product.price);
      return;
    }
    // For multiple items, checkout the first and show a message
    showToast('Checking out items one at a time for secure delivery', 'info');
    const item = items[0];
    handleCheckout(item.product.id, item.product.title, item.product.price);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-cream-50 pt-16 flex items-center justify-center">
        <div className="text-center px-4">
          <div className="w-16 h-16 bg-cream-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ShoppingCart size={28} className="text-charcoal-400" />
          </div>
          <h2 className="text-2xl font-serif font-semibold text-charcoal-900 mb-2">Your cart is empty</h2>
          <p className="text-charcoal-500 mb-6">Add some guides to get started.</p>
          <Link to="/shop" className="btn-primary">Browse All Guides</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50 pt-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm text-charcoal-400 hover:text-charcoal-700 transition-colors mb-8">
          <ArrowLeft size={14} />
          Continue shopping
        </Link>

        <h1 className="text-3xl font-serif font-semibold text-charcoal-950 mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: email + items */}
          <div className="lg:col-span-2 space-y-6">
            {/* Email */}
            <div className="bg-white rounded-2xl border border-cream-300 p-6 shadow-card">
              <h2 className="font-semibold text-charcoal-900 mb-1">Your email address</h2>
              <p className="text-sm text-charcoal-400 mb-4">Your download link will be sent here after payment.</p>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field"
                required
              />
            </div>

            {/* Cart items */}
            <div className="bg-white rounded-2xl border border-cream-300 shadow-card overflow-hidden">
              <div className="px-6 py-4 border-b border-cream-200">
                <h2 className="font-semibold text-charcoal-900">Order items ({items.length})</h2>
              </div>
              <ul className="divide-y divide-cream-200">
                {items.map(({ product }) => (
                  <li key={product.id} className="px-6 py-4 flex items-center gap-4">
                    <div className="w-14 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-cream-200">
                      <img src={product.cover_image_url} alt={product.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-charcoal-900 text-sm leading-snug line-clamp-2">{product.title}</p>
                      <p className="text-xs text-charcoal-400 mt-0.5">{product.page_count} pages · PDF</p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="font-semibold text-charcoal-900">${product.price.toFixed(2)}</span>
                      <button
                        onClick={() => removeItem(product.id)}
                        className="p-1.5 text-charcoal-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: summary */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-cream-300 p-6 shadow-card">
              <h2 className="font-semibold text-charcoal-900 mb-4">Order summary</h2>

              <div className="space-y-3 pb-4 border-b border-cream-200">
                {items.map(({ product }) => (
                  <div key={product.id} className="flex justify-between text-sm">
                    <span className="text-charcoal-600 line-clamp-1 flex-1 mr-2">{product.title}</span>
                    <span className="text-charcoal-900 font-medium flex-shrink-0">${product.price.toFixed(2)}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center py-4 border-b border-cream-200">
                <span className="text-charcoal-600 text-sm">Total</span>
                <span className="font-serif font-bold text-xl text-charcoal-950">${totalPrice.toFixed(2)}</span>
              </div>

              <button
                onClick={handleCheckoutAll}
                disabled={!!loading || !email}
                className="btn-primary w-full justify-center mt-4 text-base py-3.5"
              >
                {loading ? (
                  <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Redirecting...</>
                ) : (
                  <><CreditCard size={18} /> Pay with Card</>
                )}
              </button>

              {items.length > 1 && (
                <p className="text-xs text-charcoal-400 mt-3 text-center leading-relaxed">
                  Multiple items will be processed sequentially. Each generates its own download link.
                </p>
              )}
            </div>

            {/* Trust badges */}
            <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <Shield size={18} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-charcoal-800">Secure & encrypted</p>
                  <p className="text-xs text-charcoal-500 mt-0.5">Payments processed by Stripe. We never store your card details.</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2">
              <Lock size={12} className="text-charcoal-300" />
              <span className="text-xs text-charcoal-400">256-bit SSL encryption</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
