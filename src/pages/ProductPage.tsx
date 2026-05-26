import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, ArrowLeft, FileText, Check, Shield, Download, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Product } from '../lib/supabase';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/shared/ProductCard';

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem, items, openCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const inCart = product ? items.some(i => i.product.id === product.id) : false;

  useEffect(() => {
    if (!slug) return;
    supabase
      .from('products')
      .select('*, categories(*)')
      .eq('slug', slug)
      .eq('published', true)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) { navigate('/shop'); return; }
        setProduct(data as Product);
        // Fetch related
        supabase
          .from('products')
          .select('*, categories(*)')
          .eq('published', true)
          .eq('category_id', data.category_id)
          .neq('id', data.id)
          .limit(3)
          .then(({ data: rel }) => {
            if (rel) setRelated(rel as Product[]);
          });
        setLoading(false);
      });
  }, [slug, navigate]);

  const handleAddToCart = () => {
    if (!product) return;
    if (inCart) { openCart(); return; }
    addItem(product);
    showToast(`"${product.title}" added to cart`);
  };

  const handleBuyNow = () => {
    if (!product) return;
    if (!inCart) addItem(product);
    navigate('/checkout');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-50 pt-16 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
          <p className="text-charcoal-400 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen bg-cream-50 pt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-charcoal-400 mb-8">
          <Link to="/" className="hover:text-charcoal-700 transition-colors">Home</Link>
          <ChevronRight size={14} />
          <Link to="/shop" className="hover:text-charcoal-700 transition-colors">Shop</Link>
          <ChevronRight size={14} />
          <span className="text-charcoal-700 line-clamp-1">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-20 mb-16">
          {/* Cover image */}
          <div className="relative">
            <div className="sticky top-24">
              <div className="relative rounded-2xl overflow-hidden shadow-modal bg-cream-200">
                <img
                  src={product.cover_image_url}
                  alt={product.title}
                  className="w-full aspect-[4/3] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between">
                  <div className="flex items-center gap-2 bg-white/90 rounded-lg px-3 py-1.5">
                    <FileText size={14} className="text-emerald-700" />
                    <span className="text-xs font-semibold text-charcoal-800">{product.page_count} pages</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/90 rounded-lg px-3 py-1.5">
                    <Download size={14} className="text-emerald-700" />
                    <span className="text-xs font-semibold text-charcoal-800">PDF format</span>
                  </div>
                </div>
              </div>

              {/* Trust badges */}
              <div className="mt-4 grid grid-cols-3 gap-3">
                {[
                  { icon: Shield, text: 'Secure payment' },
                  { icon: Download, text: 'Instant delivery' },
                  { icon: Check, text: 'Money-back guarantee' },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex flex-col items-center gap-1.5 p-3 bg-white rounded-xl border border-cream-300 text-center">
                    <Icon size={16} className="text-emerald-600" />
                    <span className="text-xs text-charcoal-500 leading-tight">{text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Details */}
          <div>
            {product.categories && (
              <Link
                to={`/shop?category=${product.categories.slug}`}
                className="badge bg-emerald-50 text-emerald-700 border border-emerald-200 mb-4 inline-block hover:bg-emerald-100 transition-colors"
              >
                {product.categories.name}
              </Link>
            )}

            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-charcoal-950 mb-4 leading-tight">
              {product.title}
            </h1>

            <p className="text-charcoal-500 text-base leading-relaxed mb-6">{product.description}</p>

            {/* What's inside */}
            {product.what_inside && product.what_inside.length > 0 && (
              <div className="mb-6 p-5 bg-emerald-50 border border-emerald-100 rounded-xl">
                <h3 className="font-semibold text-charcoal-900 mb-3 text-sm uppercase tracking-wide">What's inside</h3>
                <ul className="space-y-2">
                  {product.what_inside.map((item, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-charcoal-700">
                      <Check size={14} className="text-emerald-600 flex-shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Author note */}
            {product.author_note && (
              <div className="mb-6 p-5 bg-cream-100 border border-cream-300 rounded-xl">
                <p className="text-sm text-charcoal-600 italic leading-relaxed">"{product.author_note}"</p>
                <p className="text-xs text-charcoal-400 mt-2 font-medium">— The Author</p>
              </div>
            )}

            {/* Price & CTA */}
            <div className="p-6 bg-white rounded-2xl border border-cream-300 shadow-card">
              <div className="flex items-baseline gap-3 mb-1">
                <span className="text-4xl font-serif font-bold text-charcoal-950">${product.price.toFixed(2)}</span>
                <span className="text-sm text-charcoal-400">one-time purchase</span>
              </div>
              <p className="text-xs text-charcoal-400 mb-5">Instant PDF download. Own it forever.</p>

              <div className="flex flex-col gap-3">
                <button
                  onClick={handleBuyNow}
                  className="btn-primary w-full text-base py-3.5 justify-center"
                >
                  Buy Now — ${product.price.toFixed(2)}
                  <ArrowLeft size={18} className="rotate-180" />
                </button>
                <button
                  onClick={handleAddToCart}
                  className="btn-secondary w-full text-base py-3.5 justify-center"
                >
                  <ShoppingCart size={18} />
                  {inCart ? 'View Cart' : 'Add to Cart'}
                </button>
              </div>
            </div>

            <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm text-charcoal-400 hover:text-charcoal-700 transition-colors mt-5">
              <ArrowLeft size={14} />
              Back to all guides
            </Link>
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <section>
            <h2 className="text-2xl font-serif font-semibold text-charcoal-950 mb-6">You might also like</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
