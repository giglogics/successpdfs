import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Upload, X, Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Category } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

type ProductForm = {
  title: string;
  slug: string;
  short_description: string;
  description: string;
  price: string;
  cover_image_url: string;
  file_url: string;
  category_id: string;
  featured: boolean;
  published: boolean;
  page_count: string;
  preview_excerpt: string;
  what_inside: string[];
  author_note: string;
};

const empty: ProductForm = {
  title: '', slug: '', short_description: '', description: '',
  price: '', cover_image_url: '', file_url: '', category_id: '',
  featured: false, published: true, page_count: '', preview_excerpt: '',
  what_inside: [''], author_note: '',
};

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export default function AdminProductEditPage() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState<ProductForm>(empty);
  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!isNew);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);

  useEffect(() => {
    supabase.from('categories').select('*').order('name').then(({ data }) => {
      setCategories(data || []);
    });
    if (!isNew) {
      supabase.from('products').select('*').eq('id', id).maybeSingle().then(({ data }) => {
        if (data) {
          setForm({
            title: data.title || '',
            slug: data.slug || '',
            short_description: data.short_description || '',
            description: data.description || '',
            price: String(data.price || ''),
            cover_image_url: data.cover_image_url || '',
            file_url: data.file_url || '',
            category_id: data.category_id || '',
            featured: data.featured || false,
            published: data.published ?? true,
            page_count: String(data.page_count || ''),
            preview_excerpt: data.preview_excerpt || '',
            what_inside: data.what_inside?.length ? data.what_inside : [''],
            author_note: data.author_note || '',
          });
        }
        setLoading(false);
      });
    }
  }, [id, isNew]);

  const set = (field: keyof ProductForm, value: unknown) =>
    setForm(f => ({ ...f, [field]: value }));

  const handleTitleChange = (val: string) => {
    set('title', val);
    if (isNew) set('slug', slugify(val));
  };

  const uploadFile = async (file: File, folder: string): Promise<string | null> => {
    const ext = file.name.split('.').pop();
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from('product-files').upload(path, file);
    if (error) { showToast('Upload failed: ' + error.message); return null; }
    const { data } = supabase.storage.from('product-files').getPublicUrl(path);
    return data.publicUrl;
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    const url = await uploadFile(file, 'covers');
    if (url) set('cover_image_url', url);
    setUploadingCover(false);
  };

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPdf(true);
    const url = await uploadFile(file, 'pdfs');
    if (url) set('file_url', url);
    setUploadingPdf(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title,
      slug: form.slug,
      short_description: form.short_description,
      description: form.description,
      price: parseFloat(form.price) || 0,
      cover_image_url: form.cover_image_url,
      file_url: form.file_url,
      category_id: form.category_id || null,
      featured: form.featured,
      published: form.published,
      page_count: parseInt(form.page_count) || 0,
      preview_excerpt: form.preview_excerpt,
      what_inside: form.what_inside.filter(Boolean),
      author_note: form.author_note,
    };

    if (isNew) {
      const { error } = await supabase.from('products').insert(payload);
      if (error) { showToast('Error: ' + error.message); setSaving(false); return; }
      showToast('Product created!');
    } else {
      const { error } = await supabase.from('products').update(payload).eq('id', id);
      if (error) { showToast('Error: ' + error.message); setSaving(false); return; }
      showToast('Product updated!');
    }
    navigate('/admin/products');
  };

  if (loading) return <div className="p-8 text-slate-400">Loading...</div>;

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate('/admin/products')}
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-2xl font-serif font-semibold text-white">
            {isNew ? 'New Product' : 'Edit Product'}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-5">
            {/* Basic info */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <h2 className="text-white font-semibold text-sm">Basic Information</h2>

              <div>
                <label className="admin-label">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => handleTitleChange(e.target.value)}
                  required
                  className="admin-input"
                  placeholder="Product title"
                />
              </div>

              <div>
                <label className="admin-label">Slug (URL)</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={e => set('slug', e.target.value)}
                  required
                  className="admin-input font-mono text-xs"
                  placeholder="product-slug"
                />
              </div>

              <div>
                <label className="admin-label">Short Description</label>
                <input
                  type="text"
                  value={form.short_description}
                  onChange={e => set('short_description', e.target.value)}
                  className="admin-input"
                  placeholder="Brief description for cards"
                />
              </div>

              <div>
                <label className="admin-label">Full Description</label>
                <textarea
                  value={form.description}
                  onChange={e => set('description', e.target.value)}
                  rows={5}
                  className="admin-input resize-none"
                  placeholder="Full product description..."
                />
              </div>

              <div>
                <label className="admin-label">Author Note</label>
                <textarea
                  value={form.author_note}
                  onChange={e => set('author_note', e.target.value)}
                  rows={3}
                  className="admin-input resize-none"
                  placeholder="Personal note from the author"
                />
              </div>

              <div>
                <label className="admin-label">Preview Excerpt</label>
                <textarea
                  value={form.preview_excerpt}
                  onChange={e => set('preview_excerpt', e.target.value)}
                  rows={3}
                  className="admin-input resize-none"
                  placeholder="Free preview content shown on product page"
                />
              </div>
            </div>

            {/* What's Inside */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <h2 className="text-white font-semibold text-sm mb-4">What's Inside (bullet points)</h2>
              <div className="space-y-2">
                {form.what_inside.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item}
                      onChange={e => {
                        const arr = [...form.what_inside];
                        arr[idx] = e.target.value;
                        set('what_inside', arr);
                      }}
                      className="admin-input flex-1"
                      placeholder={`Bullet point ${idx + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() => set('what_inside', form.what_inside.filter((_, i) => i !== idx))}
                      className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => set('what_inside', [...form.what_inside, ''])}
                  className="flex items-center gap-2 text-emerald-400 text-sm hover:text-emerald-300 mt-2"
                >
                  <Plus size={14} /> Add bullet point
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Status */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h2 className="text-white font-semibold text-sm">Status</h2>
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => set('published', !form.published)}
                  className={`relative w-10 h-5.5 rounded-full transition-all ${form.published ? 'bg-emerald-600' : 'bg-slate-700'}`}
                  style={{ height: '22px' }}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${form.published ? 'left-5.5' : 'left-0.5'}`} style={{ left: form.published ? '22px' : '2px' }} />
                </div>
                <span className="text-slate-300 text-sm">Published</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => set('featured', !form.featured)}
                  className={`relative w-10 rounded-full transition-all ${form.featured ? 'bg-amber-500' : 'bg-slate-700'}`}
                  style={{ height: '22px' }}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all`} style={{ left: form.featured ? '22px' : '2px' }} />
                </div>
                <span className="text-slate-300 text-sm">Featured (homepage)</span>
              </label>
            </div>

            {/* Pricing */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h2 className="text-white font-semibold text-sm">Pricing & Details</h2>
              <div>
                <label className="admin-label">Price (USD) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={e => set('price', e.target.value)}
                  required
                  className="admin-input"
                  placeholder="19.99"
                />
              </div>
              <div>
                <label className="admin-label">Page Count</label>
                <input
                  type="number"
                  min="0"
                  value={form.page_count}
                  onChange={e => set('page_count', e.target.value)}
                  className="admin-input"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="admin-label">Category</label>
                <select
                  value={form.category_id}
                  onChange={e => set('category_id', e.target.value)}
                  className="admin-input"
                >
                  <option value="">No category</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Cover image */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h2 className="text-white font-semibold text-sm">Cover Image</h2>
              {form.cover_image_url && (
                <img
                  src={form.cover_image_url}
                  alt="Cover"
                  className="w-full h-32 object-cover rounded-xl"
                />
              )}
              <div>
                <label className="admin-label">Image URL</label>
                <input
                  type="text"
                  value={form.cover_image_url}
                  onChange={e => set('cover_image_url', e.target.value)}
                  className="admin-input text-xs"
                  placeholder="https://..."
                />
              </div>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  id="cover-upload"
                  className="hidden"
                  onChange={handleCoverUpload}
                />
                <label
                  htmlFor="cover-upload"
                  className={`flex items-center justify-center gap-2 w-full py-2.5 border border-dashed border-slate-700 rounded-xl text-slate-400 text-sm cursor-pointer hover:border-slate-500 hover:text-slate-300 transition-all ${uploadingCover ? 'opacity-50 pointer-events-none' : ''}`}
                >
                  <Upload size={14} />
                  {uploadingCover ? 'Uploading...' : 'Upload image'}
                </label>
              </div>
            </div>

            {/* PDF File */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h2 className="text-white font-semibold text-sm">PDF File</h2>
              {form.file_url && (
                <div className="text-emerald-400 text-xs bg-emerald-900/20 rounded-lg px-3 py-2 break-all">
                  File set
                </div>
              )}
              <div>
                <label className="admin-label">File URL / Path</label>
                <input
                  type="text"
                  value={form.file_url}
                  onChange={e => set('file_url', e.target.value)}
                  className="admin-input text-xs"
                  placeholder="https://... or storage path"
                />
              </div>
              <div className="relative">
                <input
                  type="file"
                  accept=".pdf"
                  id="pdf-upload"
                  className="hidden"
                  onChange={handlePdfUpload}
                />
                <label
                  htmlFor="pdf-upload"
                  className={`flex items-center justify-center gap-2 w-full py-2.5 border border-dashed border-slate-700 rounded-xl text-slate-400 text-sm cursor-pointer hover:border-slate-500 hover:text-slate-300 transition-all ${uploadingPdf ? 'opacity-50 pointer-events-none' : ''}`}
                >
                  <Upload size={14} />
                  {uploadingPdf ? 'Uploading...' : 'Upload PDF'}
                </label>
              </div>
            </div>

            {/* Save button */}
            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl text-sm font-medium transition-all"
            >
              <Save size={15} />
              {saving ? 'Saving...' : isNew ? 'Create Product' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
