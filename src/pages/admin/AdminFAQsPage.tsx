import { useEffect, useState, type FormEvent } from 'react';
import { Plus, Pencil, Trash2, X, Check, GripVertical } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

type FAQ = {
  id: string;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
  published: boolean;
};

const emptyForm = { question: '', answer: '', category: 'General', sort_order: 0, published: true };

export default function AdminFAQsPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const { showToast } = useToast();

  const load = async () => {
    const { data } = await supabase.from('faqs').select('*').order('sort_order').order('created_at');
    setFaqs((data as FAQ[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const resetForm = () => { setForm(emptyForm); setEditId(null); setShowForm(false); };

  const startEdit = (faq: FAQ) => {
    setForm({ question: faq.question, answer: faq.answer, category: faq.category, sort_order: faq.sort_order, published: faq.published });
    setEditId(faq.id);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    if (editId) {
      await supabase.from('faqs').update(form).eq('id', editId);
      showToast('FAQ updated');
    } else {
      await supabase.from('faqs').insert({ ...form, sort_order: faqs.length + 1 });
      showToast('FAQ added');
    }
    await load();
    resetForm();
    setSaving(false);
  };

  const deleteFAQ = async (id: string) => {
    if (!confirm('Delete this FAQ?')) return;
    await supabase.from('faqs').delete().eq('id', id);
    setFaqs(fs => fs.filter(f => f.id !== id));
    showToast('FAQ deleted');
  };

  const togglePublished = async (faq: FAQ) => {
    await supabase.from('faqs').update({ published: !faq.published }).eq('id', faq.id);
    setFaqs(fs => fs.map(f => f.id === faq.id ? { ...f, published: !f.published } : f));
  };

  const categories = [...new Set(faqs.map(f => f.category))];

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-white">FAQs</h1>
          <p className="text-slate-400 text-sm mt-0.5">{faqs.filter(f => f.published).length} published questions</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-sm font-medium transition-all"
        >
          <Plus size={16} /> Add FAQ
        </button>
      </div>

      {showForm && (
        <div className="bg-slate-900 border border-emerald-800 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-semibold">{editId ? 'Edit FAQ' : 'New FAQ'}</h2>
            <button onClick={resetForm} className="text-slate-500 hover:text-white"><X size={18} /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="admin-label">Question *</label>
              <input
                type="text"
                value={form.question}
                onChange={e => setForm(f => ({ ...f, question: e.target.value }))}
                required
                className="admin-input"
                placeholder="What is your question?"
              />
            </div>
            <div>
              <label className="admin-label">Answer *</label>
              <textarea
                value={form.answer}
                onChange={e => setForm(f => ({ ...f, answer: e.target.value }))}
                required
                rows={4}
                className="admin-input resize-none"
                placeholder="Detailed answer..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="admin-label">Category</label>
                <input
                  type="text"
                  value={form.category}
                  onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  className="admin-input"
                  placeholder="General"
                  list="faq-categories"
                />
                <datalist id="faq-categories">
                  {categories.map(c => <option key={c} value={c} />)}
                </datalist>
              </div>
              <div>
                <label className="admin-label">Sort Order</label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={e => setForm(f => ({ ...f, sort_order: parseInt(e.target.value) || 0 }))}
                  className="admin-input"
                />
              </div>
            </div>
            <label className="flex items-center gap-3 cursor-pointer">
              <div
                onClick={() => setForm(f => ({ ...f, published: !f.published }))}
                style={{ width: '40px', height: '22px', background: form.published ? '#047857' : '#334155' }}
                className="relative rounded-full transition-all"
              >
                <div className="absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all" style={{ left: form.published ? '22px' : '2px' }} />
              </div>
              <span className="text-slate-300 text-sm">Published</span>
            </label>
            <div className="flex gap-3">
              <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-sm font-medium disabled:opacity-50 transition-all">
                <Check size={14} /> {saving ? 'Saving...' : editId ? 'Update' : 'Add FAQ'}
              </button>
              <button type="button" onClick={resetForm} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm transition-all">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-2">
        {loading ? (
          <div className="text-center py-16 text-slate-500">Loading...</div>
        ) : faqs.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl py-16 text-center text-slate-500">No FAQs yet.</div>
        ) : (
          faqs.map(faq => (
            <div key={faq.id} className={`bg-slate-900 border rounded-2xl overflow-hidden ${faq.published ? 'border-slate-800' : 'border-slate-800 opacity-60'}`}>
              <div
                className="flex items-center gap-3 px-5 py-4 cursor-pointer hover:bg-slate-800/50 transition-colors"
                onClick={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
              >
                <GripVertical size={15} className="text-slate-700 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="text-white text-sm font-medium">{faq.question}</div>
                  <span className="text-xs bg-slate-800 text-slate-500 px-2 py-0.5 rounded-full mt-1 inline-block">{faq.category}</span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0" onClick={e => e.stopPropagation()}>
                  <button
                    onClick={() => togglePublished(faq)}
                    className={`text-xs px-2.5 py-1 rounded-full transition-all ${faq.published ? 'bg-emerald-900/40 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}
                  >
                    {faq.published ? 'Live' : 'Hidden'}
                  </button>
                  <button onClick={() => startEdit(faq)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all">
                    <Pencil size={13} />
                  </button>
                  <button onClick={() => deleteFAQ(faq.id)} className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              {expandedId === faq.id && (
                <div className="px-5 pb-4 border-t border-slate-800 pt-3">
                  <p className="text-slate-400 text-sm leading-relaxed">{faq.answer}</p>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
