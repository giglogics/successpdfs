import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, Download, Mail, ArrowRight, BookOpen } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../context/CartContext';

export default function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const [order, setOrder] = useState<{ download_token: string; customer_email: string; products: { title: string } } | null>(null);
  const [loading, setLoading] = useState(true);
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
    if (!sessionId) { setLoading(false); return; }

    // Poll for order (webhook may take a moment)
    let attempts = 0;
    const poll = async () => {
      attempts++;
      const { data } = await supabase
        .from('orders')
        .select('download_token, customer_email, products(title)')
        .eq('stripe_session_id', sessionId)
        .eq('status', 'paid')
        .maybeSingle();

      if (data) {
        setOrder(data as typeof order);
        setLoading(false);
      } else if (attempts < 8) {
        setTimeout(poll, 2000);
      } else {
        setLoading(false);
      }
    };
    poll();
  }, [sessionId, clearCart]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-50 pt-16 flex items-center justify-center">
        <div className="text-center px-4">
          <div className="w-14 h-14 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-6" />
          <h2 className="text-xl font-serif font-semibold text-charcoal-800 mb-2">Confirming your payment…</h2>
          <p className="text-charcoal-400 text-sm">This takes just a moment.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50 pt-16 flex items-center justify-center">
      <div className="max-w-lg w-full mx-auto px-4 py-16 text-center">
        {/* Success icon */}
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-emerald-600" />
        </div>

        <h1 className="text-3xl font-serif font-bold text-charcoal-950 mb-3">Payment successful!</h1>

        {order ? (
          <>
            <p className="text-charcoal-500 mb-2">
              Thank you for purchasing <strong className="text-charcoal-800">{order.products?.title}</strong>.
            </p>
            <p className="text-charcoal-400 text-sm mb-8">
              A confirmation has been associated with <strong>{order.customer_email}</strong>.
            </p>

            <div className="bg-white rounded-2xl border border-cream-300 shadow-card p-6 mb-6 text-left">
              <h2 className="font-semibold text-charcoal-900 mb-4 flex items-center gap-2">
                <Download size={18} className="text-emerald-600" />
                Download your guide
              </h2>
              <p className="text-sm text-charcoal-500 mb-4">
                Your download link is active for 7 days. Click below to access your PDF immediately.
              </p>
              <Link
                to={`/download?token=${order.download_token}`}
                className="btn-primary w-full justify-center text-base py-3.5"
              >
                <Download size={18} />
                Download PDF Now
              </Link>
            </div>

            <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-100 rounded-xl p-4 text-left">
              <Mail size={16} className="text-emerald-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-charcoal-600">
                Lost your download link? Visit the <Link to="/resend-download" className="text-emerald-700 font-medium hover:underline">Resend Download</Link> page anytime to retrieve it using your email.
              </p>
            </div>
          </>
        ) : (
          <>
            <p className="text-charcoal-500 mb-2">Your payment was received.</p>
            <p className="text-charcoal-400 text-sm mb-8">
              Your download link is being prepared. Check your email shortly, or use the Resend Download page to retrieve it.
            </p>
            <Link to="/resend-download" className="btn-primary inline-flex">
              Get My Download Link
              <ArrowRight size={18} />
            </Link>
          </>
        )}

        <div className="mt-8 pt-6 border-t border-cream-300">
          <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-charcoal-400 hover:text-emerald-700 transition-colors">
            <BookOpen size={15} />
            Browse more guides
          </Link>
        </div>
      </div>
    </div>
  );
}
