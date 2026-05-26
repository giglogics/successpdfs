import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Check, Star, GripVertical } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

type Testimonial = {
  id: string;
  name: string;
  title: string;
  avatar_url: string;
  content: string;
  rating: number;
  published: boolean;
  sort_order: number;
};

const emptyForm = { name: '', title: '', avatar_url: '', content: '', rating: 5, published: true, sort_order: 0 };

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const load = async () => {
    const { data } = await supabase.from('testimonials').select('*').order('sort_order').order('created_at');
    setItems((data as Testimonial[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => { setForm(emptyForm); setEditId(null); setShowForm(false); };

  const startEdit = (t: Testimonial) => {
    setForm({ name: t.name, title: t.title, avatar_url: t.avatar_url, content: t.content, rating: t.rating, published: t.published, sort_order: t.sort_order });
    setEditId(t.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    if (editId) {
      await supabase.from('testimonials').update(form).eq('id', editId);
      showToast('Testimonial updated');
    } else {
      await supabase.from('testimonials').insert({ ...form, sort_order: items.length + 1 });
      showToast('Testimonial added');
    }
    await load();
    resetForm();
    setSaving(false);
  };

  const deleteItem = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return;
    await supabase.from('testimonials').delete().eq('id', id);
    setItems(ts => ts.filter(t => t.id !== id));
    showToast('Testimonial deleted');
  };

  const togglePublished = async (t: Testimonial) => {
    await supabase.from('testimonials').update({ published: !t.published }).eq('id', t.id);
    setItems(ts => ts.map(item => item.id === t.id ? { ...item, published: !item.published } : item));
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-white">Testimonials</h1>
          <p className="text-slate-400 text-sm mt-0.5">{items.filter(t => t.published).length} published</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-sm font-medium transition-all"
        >
          <Plus size={16} /> Add Testimonial
        </button>
      </div>

      {showForm && (
        <div className="bg-slate-900 border border-emerald-800 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">{editId ? 'Edit Testimonial' : 'New Testimonial'}</h2>
            <button onClick={resetForm} className="text-slate-500 hover:text-white"><X size={18} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Customer Name *</label>
                <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required className="admin-input" placeholder="Jane D." />
              </div>
              <div>
                <label className="admin-label">Title / Role</label>
                <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="admin-input" placeholder="Freelance Designer" />
              </div>
            </div>
            <div>
              <label className="admin-label">Avatar URL</label>
              <input type="text" value={form.avatar_url} onChange={e => setForm(f => ({ ...f, avatar_url: e.target.value }))} className="admin-input" placeholder="https://..." />
            </div>
            <div>
              <label className="admin-label">Testimonial Content *</label>
              <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} required rows={3} className="admin-input resize-none" placeholder="What they said about your product..." />
            </div>
            <div className="flex items-center gap-6">
              <div>
                <label className="admin-label">Rating</label>
                <div className="flex gap-1 mt-1">
                  {[1, 2, 3, 4, 5].map(r => (
                    <button key={r} type="button" onClick={() => setForm(f => ({ ...f, rating: r }))}>
                      <Star size={20} className={r <= form.rating ? 'text-amber-400' : 'text-slate-700'} fill={r <= form.rating ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer mt-5">
                <div
                  onClick={() => setForm(f => ({ ...f, published: !f.published }))}
                  style={{ width: '40px', height: '22px', background: form.published ? '#047857' : '#334155' }}
                  className="relative rounded-full transition-all"
                >
                  <div className="absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all" style={{ left: form.published ? '22px' : '2px' }} />
                </div>
                <span className="text-slate-300 text-sm">Published</span>
              </label>
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-sm font-medium disabled:opacity-50 transition-all">
                <Check size={14} /> {saving ? 'Saving...' : editId ? 'Update' : 'Add'}
              </button>
              <button type="button" onClick={resetForm} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-16 text-slate-500">Loading...</div>
        ) : items.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl py-16 text-center text-slate-500">No testimonials yet.</div>
        ) : (
          items.map(t => (
            <div key={t.id} className={`bg-slate-900 border rounded-2xl p-5 flex items-start gap-4 ${t.published ? 'border-slate-800' : 'border-slate-800 opacity-60'}`}>
              <GripVertical size={16} className="text-slate-700 mt-1 flex-shrink-0 cursor-grab" />
              {t.avatar_url ? (
                <img src={t.avatar_url} alt={t.name} className="w-10 h-10 rounded-full object-cover flex-shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-white font-bold flex-shrink-0">
                  {t.name[0]}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-white font-medium text-sm">{t.name}</span>
                  {t.title && <span className="text-slate-500 text-xs">· {t.title}</span>}
                  <div className="flex gap-0.5 ml-1">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} size={11} className="text-amber-400" fill="currentColor" />
                    ))}
                  </div>
                </div>
                <p className="text-slate-400 text-sm leading-relaxed line-clamp-2">{t.content}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => togglePublished(t)}
                  className={`text-xs px-2.5 py-1 rounded-full transition-all ${t.published ? 'bg-emerald-900/40 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}
                >
                  {t.published ? 'Live' : 'Hidden'}
                </button>
                <button onClick={() => startEdit(t)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all">
                  <Pencil size={13} />
                </button>
                <button onClick={() => deleteItem(t.id)} className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
