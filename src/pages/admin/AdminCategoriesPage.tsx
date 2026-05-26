import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import type { Category } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const ICONS = ['Zap', 'Briefcase', 'TrendingUp', 'Star', 'Megaphone', 'Users', 'BookOpen', 'Heart', 'Globe', 'Code', 'Camera', 'Music'];

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', slug: '', description: '', icon: 'Star' });
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const load = async () => {
    const { data } = await supabase.from('categories').select('*').order('name');
    setCategories(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setForm({ name: '', slug: '', description: '', icon: 'Star' });
    setEditId(null);
    setShowForm(false);
  };

  const startEdit = (cat: Category) => {
    setForm({ name: cat.name, slug: cat.slug, description: cat.description || '', icon: cat.icon || 'Star' });
    setEditId(cat.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { name: form.name, slug: form.slug, description: form.description, icon: form.icon };
    if (editId) {
      await supabase.from('categories').update(payload).eq('id', editId);
      showToast('Category updated');
    } else {
      await supabase.from('categories').insert(payload);
      showToast('Category created');
    }
    await load();
    resetForm();
    setSaving(false);
  };

  const deleteCategory = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? Products in this category will become uncategorized.`)) return;
    await supabase.from('categories').delete().eq('id', id);
    setCategories(cs => cs.filter(c => c.id !== id));
    showToast(`"${name}" deleted`);
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-white">Categories</h1>
          <p className="text-slate-400 text-sm mt-0.5">{categories.length} categories</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-sm font-medium transition-all"
        >
          <Plus size={16} />
          Add Category
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-slate-900 border border-emerald-800 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">{editId ? 'Edit Category' : 'New Category'}</h2>
            <button onClick={resetForm} className="text-slate-500 hover:text-white">
              <X size={18} />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="admin-label">Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={e => { setForm(f => ({ ...f, name: e.target.value, slug: editId ? f.slug : slugify(e.target.value) })); }}
                required
                className="admin-input"
                placeholder="Category name"
              />
            </div>
            <div>
              <label className="admin-label">Slug</label>
              <input
                type="text"
                value={form.slug}
                onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                required
                className="admin-input font-mono text-xs"
                placeholder="category-slug"
              />
            </div>
            <div>
              <label className="admin-label">Description</label>
              <input
                type="text"
                value={form.description}
                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                className="admin-input"
                placeholder="Short description"
              />
            </div>
            <div>
              <label className="admin-label">Icon (Lucide name)</label>
              <select
                value={form.icon}
                onChange={e => setForm(f => ({ ...f, icon: e.target.value }))}
                className="admin-input"
              >
                {ICONS.map(icon => (
                  <option key={icon} value={icon}>{icon}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2 flex gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-sm font-medium disabled:opacity-50 transition-all"
              >
                <Check size={14} />
                {saving ? 'Saving...' : editId ? 'Update' : 'Create'}
              </button>
              <button type="button" onClick={resetForm} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* List */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-500">Loading...</div>
        ) : categories.length === 0 ? (
          <div className="py-16 text-center text-slate-500">No categories yet.</div>
        ) : (
          <div className="divide-y divide-slate-800">
            {categories.map(cat => (
              <div key={cat.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-800/50 transition-colors">
                <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-emerald-400 text-xs font-bold flex-shrink-0">
                  {cat.icon?.[0] || cat.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-white font-medium text-sm">{cat.name}</div>
                  <div className="text-slate-500 text-xs">/{cat.slug}</div>
                  {cat.description && <div className="text-slate-400 text-xs mt-0.5 truncate">{cat.description}</div>}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => startEdit(cat)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => deleteCategory(cat.id, cat.name)}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
