import { X, ShoppingCart, Trash2, ArrowRight, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, totalPrice } = useCart();

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 cart-overlay animate-fade-in"
          onClick={closeCart}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-[400px] bg-white z-50 flex flex-col transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        style={{ boxShadow: isOpen ? '-20px 0 60px rgba(0,0,0,0.12)' : 'none' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <ShoppingCart size={18} className="text-teal-700" />
            <h2 className="font-serif text-lg text-stone-900">Your Cart</h2>
            {items.length > 0 && (
              <span className="badge bg-teal-50 text-teal-700 border border-teal-100">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            )}
          </div>
          <button
            onClick={closeCart}
            className="p-2 rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-700 transition-colors"
            aria-label="Close cart"
          >
            <X size={18} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-5 px-6 text-center">
              <div className="w-16 h-16 bg-stone-100 rounded-2xl flex items-center justify-center">
                <Package size={26} className="text-stone-400" />
              </div>
              <div>
                <p className="font-semibold text-stone-700 mb-1">Your cart is empty</p>
                <p className="text-sm text-stone-400">Browse our collection of guides and ebooks</p>
              </div>
              <Link to="/shop" onClick={closeCart} className="btn-primary text-sm py-2.5 px-5">
                Browse All Guides
              </Link>
            </div>
          ) : (
            <ul className="px-6 divide-y divide-stone-50">
              {items.map(({ product }) => (
                <li key={product.id} className="flex gap-4 items-start py-5">
                  <div className="w-14 h-18 rounded-xl overflow-hidden flex-shrink-0 bg-stone-100 aspect-[3/4]">
                    <img
                      src={product.cover_image_url}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-stone-900 text-sm leading-snug line-clamp-2 mb-1">
                      {product.title}
                    </h3>
                    <p className="text-xs text-stone-400">{product.page_count} pages · PDF</p>
                    <p className="font-serif text-teal-800 font-normal text-base mt-2">${product.price.toFixed(2)}</p>
                  </div>
                  <button
                    onClick={() => removeItem(product.id)}
                    className="p-1.5 text-stone-300 hover:text-red-400 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0 mt-0.5"
                    aria-label="Remove item"
                  >
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-6 border-t border-stone-100">
            <div className="flex items-baseline justify-between mb-1.5">
              <span className="text-sm text-stone-500">Subtotal</span>
              <span className="font-serif text-2xl text-stone-900">${totalPrice.toFixed(2)}</span>
            </div>
            <p className="text-xs text-stone-400 mb-5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-teal-500 rounded-full inline-block flex-shrink-0" />
              Instant digital delivery after payment
            </p>
            <Link
              to="/checkout"
              onClick={closeCart}
              className="btn-primary w-full justify-center py-3.5"
            >
              Proceed to Checkout
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
