import { Link } from 'react-router-dom';
import { ShoppingCart, FileText, Star, Check } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import type { Product } from '../../lib/supabase';

type Props = {
  product: Product;
  featured?: boolean;
};

export default function ProductCard({ product, featured }: Props) {
  const { addItem, items } = useCart();
  const { showToast } = useToast();
  const inCart = items.some(i => i.product.id === product.id);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (inCart) return;
    addItem(product);
    showToast(`"${product.title}" added to cart`);
  };

  return (
    <Link to={`/product/${product.slug}`} className="group block h-full">
      <div className="card h-full flex flex-col">
        {/* Cover image */}
        <div className={`relative overflow-hidden bg-stone-100 ${featured ? 'h-52' : 'h-44'}`}>
          <img
            src={product.cover_image_url}
            alt={product.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            loading="lazy"
          />
          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-stone-900/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Bestseller badge */}
          {product.featured && (
            <div className="absolute top-3 left-3">
              <span className="badge bg-teal-800 text-white gap-1 shadow-sm">
                <Star size={9} fill="currentColor" /> Bestseller
              </span>
            </div>
          )}

          {/* Category chip */}
          {product.categories?.name && (
            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-1 group-hover:translate-y-0">
              <span className="badge bg-white/95 text-stone-700 shadow-sm">{product.categories.name}</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-1">
          <div className="flex items-center gap-1.5 mb-3">
            <FileText size={11} className="text-stone-400 flex-shrink-0" />
            <span className="text-xs text-stone-400">{product.page_count} pages · PDF</span>
          </div>

          <h3 className="font-serif text-stone-900 text-[0.95rem] leading-snug mb-2 group-hover:text-teal-800 transition-colors duration-200 line-clamp-2">
            {product.title}
          </h3>

          <p className="text-xs text-stone-500 leading-relaxed flex-1 line-clamp-2 mb-5">
            {product.short_description}
          </p>

          <div className="flex items-center justify-between pt-3.5 border-t border-stone-100">
            <span className="font-serif text-xl font-normal text-stone-900 tracking-tight">
              ${(product.price ?? 0).toFixed(2)}
            </span>
            <button
              onClick={handleAdd}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium transition-all duration-200 ${
                inCart
                  ? 'bg-teal-50 text-teal-700 cursor-default'
                  : 'bg-teal-800 text-white hover:bg-teal-900 active:scale-[0.97]'
              }`}
            >
              {inCart ? <Check size={13} /> : <ShoppingCart size={13} />}
              {inCart ? 'In Cart' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
