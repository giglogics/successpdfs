import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Check, ToggleLeft, ToggleRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

type Banner = {
  id: string;
  title: string;
  message: string;
  link_url: string;
  link_text: string;
  bg_color: string;
  text_color: string;
  active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  created_at: string;
};

const emptyForm = {
  title: '',
  message: '',
  link_url: '',
  link_text: '',
  bg_color: '#065f46',
  text_color: '#ffffff',
  active: false,
  starts_at: '',
  ends_at: '',
};

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const load = async () => {
    const { data } = await supabase.from('banners').select('*').order('created_at', { ascending: false });
    setBanners((data as Banner[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => { setForm(emptyForm); setEditId(null); setShowForm(false); };

  const startEdit = (b: Banner) => {
    setForm({
      title: b.title || '',
      message: b.message,
      link_url: b.link_url || '',
      link_text: b.link_text || '',
      bg_color: b.bg_color || '#065f46',
      text_color: b.text_color || '#ffffff',
      active: b.active,
      starts_at: b.starts_at ? b.starts_at.slice(0, 16) : '',
      ends_at: b.ends_at ? b.ends_at.slice(0, 16) : '',
    });
    setEditId(b.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      starts_at: form.starts_at || null,
      ends_at: form.ends_at || null,
    };
    if (editId) {
      await supabase.from('banners').update(payload).eq('id', editId);
      showToast('Banner updated');
    } else {
      await supabase.from('banners').insert(payload);
      showToast('Banner created');
    }
    await load();
    resetForm();
    setSaving(false);
  };

  const deleteBanner = async (id: string) => {
    if (!confirm('Delete this banner?')) return;
    await supabase.from('banners').delete().eq('id', id);
    setBanners(bs => bs.filter(b => b.id !== id));
    showToast('Banner deleted');
  };

  const toggleActive = async (b: Banner) => {
    await supabase.from('banners').update({ active: !b.active }).eq('id', b.id);
    setBanners(bs => bs.map(item => item.id === b.id ? { ...item, active: !item.active } : item));
    showToast(b.active ? 'Banner deactivated' : 'Banner activated');
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-white">Banners</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {banners.filter(b => b.active).length} active {banners.filter(b => b.active).length === 1 ? 'banner' : 'banners'}
          </p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-sm font-medium transition-all"
        >
          <Plus size={16} /> New Banner
        </button>
      </div>

      {showForm && (
        <div className="bg-slate-900 border border-emerald-800 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">{editId ? 'Edit Banner' : 'New Banner'}</h2>
            <button onClick={resetForm} className="text-slate-500 hover:text-white"><X size={18} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Preview */}
            <div
              className="rounded-xl px-5 py-3 text-center text-sm font-medium"
              style={{ backgroundColor: form.bg_color, color: form.text_color }}
            >
              {form.message || 'Banner preview'}{form.link_text && <span className="ml-2 underline">{form.link_text}</span>}
            </div>

            <div>
              <label className="admin-label">Internal Title</label>
              <input type="text" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="admin-input" placeholder="e.g. Holiday sale banner" />
            </div>
            <div>
              <label className="admin-label">Banner Message *</label>
              <input type="text" value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} required className="admin-input" placeholder="Free shipping on orders over $50!" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Link Text</label>
                <input type="text" value={form.link_text} onChange={e => setForm(f => ({ ...f, link_text: e.target.value }))} className="admin-input" placeholder="Shop Now" />
              </div>
              <div>
                <label className="admin-label">Link URL</label>
                <input type="text" value={form.link_url} onChange={e => setForm(f => ({ ...f, link_url: e.target.value }))} className="admin-input" placeholder="/shop" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Background Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={form.bg_color} onChange={e => setForm(f => ({ ...f, bg_color: e.target.value }))} className="w-10 h-10 rounded-lg border border-slate-700 cursor-pointer bg-transparent" />
                  <input type="text" value={form.bg_color} onChange={e => setForm(f => ({ ...f, bg_color: e.target.value }))} className="admin-input flex-1 font-mono text-xs" />
                </div>
              </div>
              <div>
                <label className="admin-label">Text Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={form.text_color} onChange={e => setForm(f => ({ ...f, text_color: e.target.value }))} className="w-10 h-10 rounded-lg border border-slate-700 cursor-pointer bg-transparent" />
                  <input type="text" value={form.text_color} onChange={e => setForm(f => ({ ...f, text_color: e.target.value }))} className="admin-input flex-1 font-mono text-xs" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Start Date (optional)</label>
                <input type="datetime-local" value={form.starts_at} onChange={e => setForm(f => ({ ...f, starts_at: e.target.value }))} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">End Date (optional)</label>
                <input type="datetime-local" value={form.ends_at} onChange={e => setForm(f => ({ ...f, ends_at: e.target.value }))} className="admin-input" />
              </div>
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <div
                onClick={() => setForm(f => ({ ...f, active: !f.active }))}
                style={{ width: '40px', height: '22px', background: form.active ? '#047857' : '#334155' }}
                className="relative rounded-full transition-all"
              >
                <div className="absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all" style={{ left: form.active ? '22px' : '2px' }} />
              </div>
              <span className="text-slate-300 text-sm">Active (show on site)</span>
            </label>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-sm font-medium disabled:opacity-50 transition-all">
                <Check size={14} /> {saving ? 'Saving...' : editId ? 'Update' : 'Create'}
              </button>
              <button type="button" onClick={resetForm} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-16 text-slate-500">Loading...</div>
        ) : banners.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl py-16 text-center text-slate-500">No banners yet.</div>
        ) : (
          banners.map(banner => (
            <div key={banner.id} className={`bg-slate-900 border rounded-2xl overflow-hidden ${banner.active ? 'border-emerald-900' : 'border-slate-800'}`}>
              {/* Preview */}
              <div
                className="px-5 py-2.5 text-sm font-medium text-center"
                style={{ backgroundColor: banner.bg_color, color: banner.text_color }}
              >
                {banner.message}
                {banner.link_text && <span className="ml-2 underline">{banner.link_text}</span>}
              </div>
              <div className="flex items-center gap-4 px-5 py-4">
                <div className="flex-1 min-w-0">
                  {banner.title && <div className="text-white text-sm font-medium">{banner.title}</div>}
                  <div className="flex items-center gap-3 mt-1">
                    {banner.starts_at && <span className="text-slate-500 text-xs">From: {new Date(banner.starts_at).toLocaleDateString()}</span>}
                    {banner.ends_at && <span className="text-slate-500 text-xs">Until: {new Date(banner.ends_at).toLocaleDateString()}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => toggleActive(banner)} className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition-all ${banner.active ? 'bg-emerald-900/40 text-emerald-400 hover:bg-emerald-900/60' : 'bg-slate-800 text-slate-500 hover:bg-slate-700'}`}>
                    {banner.active ? <ToggleRight size={14} /> : <ToggleLeft size={14} />}
                    {banner.active ? 'Active' : 'Inactive'}
                  </button>
                  <button onClick={() => startEdit(banner)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all">
                    <Pencil size={13} />
                  </button>
                  <button onClick={() => deleteBanner(banner.id)} className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
