import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ChevronDown } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Product, Category } from '../lib/supabase';
import ProductCard from '../components/shared/ProductCard';
import { CardSkeleton } from '../components/shared/LoadingSkeleton';

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
];

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || 'all';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');

  useEffect(() => {
    supabase.from('categories').select('*').order('name').then(({ data }) => {
      if (data) setCategories(data);
    });
  }, []);

  useEffect(() => {
    if (activeCategory !== 'all' && categories.length === 0) return;

    setLoading(true);
    let query = supabase.from('products').select('*, categories(*)').eq('published', true);

    if (activeCategory !== 'all') {
      const matchedCat = categories.find(c => c.slug === activeCategory);
      if (matchedCat) {
        query = query.eq('category_id', matchedCat.id);
      }
    }

    if (sort === 'price_asc') query = query.order('price', { ascending: true });
    else if (sort === 'price_desc') query = query.order('price', { ascending: false });
    else if (sort === 'newest') query = query.order('created_at', { ascending: false });
    else query = query.order('featured', { ascending: false }).order('created_at', { ascending: false });

    query.then(({ data }) => {
      let results = (data as Product[]) || [];
      if (search) {
        const q = search.toLowerCase();
        results = results.filter(
          p => p.title.toLowerCase().includes(q) || (p.short_description ?? '').toLowerCase().includes(q)
        );
      }
      setProducts(results);
      setLoading(false);
    });
  }, [activeCategory, sort, search, categories]);

  const setCategory = (slug: string) => {
    if (slug === 'all') setSearchParams({});
    else setSearchParams({ category: slug });
  };

  return (
    <div className="min-h-screen bg-stone-50 pt-[70px]">
      {/* Page header */}
      <div className="bg-white border-b border-stone-100">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-14">
          <p className="text-xs font-semibold text-teal-700 uppercase tracking-widest mb-3">Library</p>
          <h1 className="text-4xl font-serif text-stone-900 mb-2">All Guides &amp; Ebooks</h1>
          <p className="text-stone-500 text-sm">Actionable PDF guides to help you work smarter, earn more, and grow faster.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-8">
        {/* Filters row */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search guides..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-stone-200 rounded-full text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent transition-all"
            />
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2.5 bg-white border border-stone-200 rounded-full text-sm text-stone-700 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-transparent transition-all cursor-pointer"
            >
              {sortOptions.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8" style={{ scrollbarWidth: 'none' }}>
          {[{ slug: 'all', name: 'All Topics' }, ...categories.map(c => ({ slug: c.slug, name: c.name }))].map(cat => (
            <button
              key={cat.slug}
              onClick={() => setCategory(cat.slug)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
                activeCategory === cat.slug
                  ? 'bg-teal-800 text-white border-teal-800 shadow-sm'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300 hover:text-stone-800'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Products */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-2xl font-serif text-stone-400 mb-2">No guides found</p>
            <p className="text-stone-400 text-sm">Try a different category or clear your search.</p>
          </div>
        ) : (
          <>
            <p className="text-xs text-stone-400 mb-6 uppercase tracking-wide">
              {products.length} {products.length === 1 ? 'guide' : 'guides'}
              {activeCategory !== 'all' && ` · ${categories.find(c => c.slug === activeCategory)?.name}`}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {products.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
