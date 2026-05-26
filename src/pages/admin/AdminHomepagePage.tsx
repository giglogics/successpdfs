import { useEffect, useState, type FormEvent } from 'react';
import { Save, RefreshCw, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

type Section = {
  id: string;
  section_key: string;
  title: string;
  subtitle: string;
  body: string;
  image_url: string;
  button_text: string;
  button_url: string;
  extra: Record<string, string>;
};

const SECTION_LABELS: Record<string, { label: string; description: string }> = {
  hero: { label: 'Hero Section', description: 'Main banner at the top of the homepage' },
  cta_strip: { label: 'CTA Strip', description: 'Call-to-action banner below featured products' },
  newsletter: { label: 'Newsletter Section', description: 'Email signup section' },
};

export default function AdminHomepagePage() {
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('homepage_sections').select('*').order('section_key');
    setSections((data as Section[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const updateSection = (id: string, field: keyof Section, value: string) => {
    setSections(ss => ss.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const updateExtra = (id: string, key: string, value: string) => {
    setSections(ss => ss.map(s => s.id === id ? { ...s, extra: { ...s.extra, [key]: value } } : s));
  };

  const saveSection = async (section: Section) => {
    setSaving(section.id);
    const { error } = await supabase
      .from('homepage_sections')
      .update({
        title: section.title,
        subtitle: section.subtitle,
        body: section.body,
        image_url: section.image_url,
        button_text: section.button_text,
        button_url: section.button_url,
        extra: section.extra,
        updated_at: new Date().toISOString(),
      })
      .eq('id', section.id);
    if (error) { showToast('Error: ' + error.message); }
    else {
      setSaved(section.id);
      setTimeout(() => setSaved(null), 2000);
      showToast('Section saved!');
    }
    setSaving(null);
  };

  if (loading) return <div className="p-8 text-slate-400">Loading...</div>;

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-white">Homepage Editor</h1>
          <p className="text-slate-400 text-sm mt-0.5">Edit the content of each homepage section</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl text-sm transition-all">
          <RefreshCw size={14} />
          Reload
        </button>
      </div>

      <div className="space-y-6">
        {sections.map(section => {
          const meta = SECTION_LABELS[section.section_key] || { label: section.section_key, description: '' };
          return (
            <div key={section.id} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
                <div>
                  <h2 className="text-white font-semibold text-sm">{meta.label}</h2>
                  {meta.description && <p className="text-slate-500 text-xs mt-0.5">{meta.description}</p>}
                </div>
                <span className="text-xs text-slate-600 font-mono bg-slate-800 px-2 py-1 rounded-lg">{section.section_key}</span>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="admin-label">Title</label>
                    <input
                      type="text"
                      value={section.title}
                      onChange={e => updateSection(section.id, 'title', e.target.value)}
                      className="admin-input"
                      placeholder="Section title"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Subtitle</label>
                    <input
                      type="text"
                      value={section.subtitle}
                      onChange={e => updateSection(section.id, 'subtitle', e.target.value)}
                      className="admin-input"
                      placeholder="Subtitle / tagline"
                    />
                  </div>
                </div>

                {section.body !== undefined && section.section_key !== 'hero' && (
                  <div>
                    <label className="admin-label">Body Text</label>
                    <textarea
                      value={section.body}
                      onChange={e => updateSection(section.id, 'body', e.target.value)}
                      rows={3}
                      className="admin-input resize-none"
                      placeholder="Body content"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="admin-label">Button Text</label>
                    <input
                      type="text"
                      value={section.button_text}
                      onChange={e => updateSection(section.id, 'button_text', e.target.value)}
                      className="admin-input"
                      placeholder="Button label"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Button URL</label>
                    <input
                      type="text"
                      value={section.button_url}
                      onChange={e => updateSection(section.id, 'button_url', e.target.value)}
                      className="admin-input"
                      placeholder="/shop"
                    />
                  </div>
                </div>

                {section.image_url !== undefined && (
                  <div>
                    <label className="admin-label">Image URL</label>
                    <input
                      type="text"
                      value={section.image_url}
                      onChange={e => updateSection(section.id, 'image_url', e.target.value)}
                      className="admin-input"
                      placeholder="https://..."
                    />
                  </div>
                )}

                {/* Extra fields */}
                {Object.keys(section.extra || {}).length > 0 && (
                  <div className="border-t border-slate-800 pt-4">
                    <label className="admin-label mb-3 block">Additional Fields</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {Object.entries(section.extra).map(([key, val]) => (
                        <div key={key}>
                          <label className="block text-xs text-slate-600 mb-1 font-mono">{key}</label>
                          <input
                            type="text"
                            value={val}
                            onChange={e => updateExtra(section.id, key, e.target.value)}
                            className="admin-input text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => saveSection(section)}
                    disabled={saving === section.id}
                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl text-sm font-medium transition-all"
                  >
                    {saved === section.id ? (
                      <><CheckCircle size={14} /> Saved!</>
                    ) : (
                      <><Save size={14} /> {saving === section.id ? 'Saving...' : 'Save Section'}</>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
