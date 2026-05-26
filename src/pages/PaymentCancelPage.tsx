import { Link } from 'react-router-dom';
import { XCircle, ShoppingCart, ArrowLeft } from 'lucide-react';

export default function PaymentCancelPage() {
  return (
    <div className="min-h-screen bg-cream-50 pt-16 flex items-center justify-center">
      <div className="max-w-md w-full mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <XCircle size={40} className="text-red-400" />
        </div>

        <h1 className="text-3xl font-serif font-bold text-charcoal-950 mb-3">Payment cancelled</h1>
        <p className="text-charcoal-500 mb-8 leading-relaxed">
          No charge was made. Your cart items are still saved — head back whenever you're ready.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/checkout" className="btn-primary">
            <ShoppingCart size={18} />
            Return to Checkout
          </Link>
          <Link to="/shop" className="btn-secondary">
            <ArrowLeft size={18} />
            Continue Shopping
          </Link>
        </div>

        <p className="text-xs text-charcoal-400 mt-8">
          Having trouble? <Link to="/faq" className="text-emerald-700 hover:underline">View our FAQ</Link> or contact us for help.
        </p>
      </div>
    </div>
  );
}
