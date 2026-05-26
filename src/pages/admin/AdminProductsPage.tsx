import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, Search, Eye, EyeOff, Star } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Product, Category } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    const [pRes, cRes] = await Promise.all([
      supabase.from('products').select('*, categories(*)').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('name'),
    ]);
    setProducts((pRes.data as Product[]) || []);
    setCategories(cRes.data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const togglePublished = async (product: Product) => {
    await supabase.from('products').update({ published: !product.published }).eq('id', product.id);
    setProducts(ps => ps.map(p => p.id === product.id ? { ...p, published: !p.published } : p));
    showToast(`"${product.title}" ${!product.published ? 'published' : 'unpublished'}`);
  };

  const toggleFeatured = async (product: Product) => {
    await supabase.from('products').update({ featured: !product.featured }).eq('id', product.id);
    setProducts(ps => ps.map(p => p.id === product.id ? { ...p, featured: !p.featured } : p));
  };

  const deleteProduct = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(id);
    await supabase.from('products').delete().eq('id', id);
    setProducts(ps => ps.filter(p => p.id !== id));
    showToast(`"${title}" deleted`);
    setDeleting(null);
  };

  const filtered = products.filter(p =>
    !search || p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-white">Products</h1>
          <p className="text-slate-400 text-sm mt-0.5">{products.length} total products</p>
        </div>
        <Link
          to="/admin/products/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-sm font-medium transition-all"
        >
          <Plus size={16} />
          Add Product
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-5 max-w-sm">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search products..."
          className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm"
        />
      </div>

      {/* Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-500">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-500">
            {search ? 'No products match your search.' : 'No products yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left text-xs font-medium text-slate-500 px-6 py-3.5">Product</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3.5">Category</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3.5">Price</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3.5">Status</th>
                  <th className="text-left text-xs font-medium text-slate-500 px-4 py-3.5">Featured</th>
                  <th className="text-right text-xs font-medium text-slate-500 px-6 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filtered.map(product => (
                  <tr key={product.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {product.cover_image_url ? (
                          <img
                            src={product.cover_image_url}
                            alt={product.title}
                            className="w-10 h-10 rounded-lg object-cover bg-slate-800 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-slate-800 flex-shrink-0" />
                        )}
                        <div>
                          <div className="text-white text-sm font-medium">{product.title}</div>
                          <div className="text-slate-500 text-xs">{product.page_count} pages</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-slate-400 text-xs">
                        {(product as Product & { categories?: Category }).categories?.name || '—'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-white text-sm font-semibold">${(product.price ?? 0).toFixed(2)}</span>
                    </td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => togglePublished(product)}
                        className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full transition-all ${
                          product.published
                            ? 'bg-emerald-900/40 text-emerald-400 hover:bg-emerald-900/60'
                            : 'bg-slate-800 text-slate-500 hover:bg-slate-700'
                        }`}
                      >
                        {product.published ? <Eye size={11} /> : <EyeOff size={11} />}
                        {product.published ? 'Published' : 'Draft'}
                      </button>
                    </td>
                    <td className="px-4 py-4">
                      <button
                        onClick={() => toggleFeatured(product)}
                        className={`p-1.5 rounded-lg transition-all ${
                          product.featured
                            ? 'text-amber-400 bg-amber-900/30 hover:bg-amber-900/50'
                            : 'text-slate-600 hover:text-slate-400 hover:bg-slate-800'
                        }`}
                      >
                        <Star size={14} fill={product.featured ? 'currentColor' : 'none'} />
                      </button>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 justify-end">
                        <button
                          onClick={() => navigate(`/admin/products/${product.id}`)}
                          className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          onClick={() => deleteProduct(product.id, product.title)}
                          disabled={deleting === product.id}
                          className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
