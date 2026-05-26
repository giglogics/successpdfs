import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Upload, Bold, Italic, Heading, List, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';
import DOMPurify from 'dompurify';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

type BlogForm = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image_url: string;
  tags: string;
  read_time_minutes: string;
  author: string;
  published: boolean;
  featured: boolean;
};

const empty: BlogForm = {
  title: '', slug: '', excerpt: '', content: '', cover_image_url: '',
  tags: '', read_time_minutes: '5', author: 'Admin', published: false, featured: false,
};

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function RichTextToolbar({ onCommand }: { onCommand: (cmd: string, val?: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1 px-3 py-2 border-b border-slate-700 bg-slate-800/50">
      <button type="button" onClick={() => onCommand('bold')} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-all" title="Bold"><Bold size={14} /></button>
      <button type="button" onClick={() => onCommand('italic')} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-all" title="Italic"><Italic size={14} /></button>
      <div className="w-px h-5 bg-slate-700 mx-1" />
      <button type="button" onClick={() => onCommand('h2')} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-all text-xs font-bold" title="Heading 2">H2</button>
      <button type="button" onClick={() => onCommand('h3')} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-all text-xs font-bold" title="Heading 3">H3</button>
      <div className="w-px h-5 bg-slate-700 mx-1" />
      <button type="button" onClick={() => onCommand('ul')} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-all" title="Bullet list"><List size={14} /></button>
      <div className="w-px h-5 bg-slate-700 mx-1" />
      <button type="button" onClick={() => onCommand('link')} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-all" title="Insert link"><LinkIcon size={14} /></button>
      <button type="button" onClick={() => onCommand('image')} className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-all" title="Insert image URL"><ImageIcon size={14} /></button>
    </div>
  );
}

export default function AdminBlogEditPage() {
  const { id } = useParams();
  const isNew = id === 'new';
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [form, setForm] = useState<BlogForm>(empty);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!isNew);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState<'write' | 'preview'>('write');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isNew) {
      supabase.from('blog_posts').select('*').eq('id', id).maybeSingle().then(({ data }) => {
        if (data) {
          setForm({
            title: data.title || '',
            slug: data.slug || '',
            excerpt: data.excerpt || '',
            content: data.content || '',
            cover_image_url: data.cover_image_url || '',
            tags: (data.tags || []).join(', '),
            read_time_minutes: String(data.read_time_minutes || 5),
            author: data.author || 'Admin',
            published: data.published || false,
            featured: data.featured || false,
          });
        }
        setLoading(false);
      });
    }
  }, [id, isNew]);

  const set = (field: keyof BlogForm, value: unknown) =>
    setForm(f => ({ ...f, [field]: value }));

  const handleTitleChange = (val: string) => {
    set('title', val);
    if (isNew) set('slug', slugify(val));
  };

  const handleToolbarCommand = (cmd: string) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const sel = form.content.slice(start, end);
    let insert = '';
    if (cmd === 'bold') insert = `<strong>${sel || 'Bold text'}</strong>`;
    else if (cmd === 'italic') insert = `<em>${sel || 'Italic text'}</em>`;
    else if (cmd === 'h2') insert = `<h2>${sel || 'Heading'}</h2>`;
    else if (cmd === 'h3') insert = `<h3>${sel || 'Subheading'}</h3>`;
    else if (cmd === 'ul') insert = `<ul>\n  <li>${sel || 'Item'}</li>\n</ul>`;
    else if (cmd === 'link') { const url = prompt('URL:') || '#'; insert = `<a href="${url}">${sel || 'Link text'}</a>`; }
    else if (cmd === 'image') { const url = prompt('Image URL:') || ''; insert = url ? `<img src="${url}" alt="Image" />` : ''; }
    if (!insert) return;
    const newContent = form.content.slice(0, start) + insert + form.content.slice(end);
    set('content', newContent);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const path = `blog-covers/${Date.now()}-${Math.random().toString(36).slice(2)}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from('product-files').upload(path, file);
    if (!error) {
      const { data } = supabase.storage.from('product-files').getPublicUrl(path);
      set('cover_image_url', data.publicUrl);
    } else {
      showToast('Upload failed');
    }
    setUploading(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title,
      slug: form.slug,
      excerpt: form.excerpt,
      content: form.content,
      cover_image_url: form.cover_image_url,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      read_time_minutes: parseInt(form.read_time_minutes) || 5,
      author: form.author,
      published: form.published,
      featured: form.featured,
      published_at: form.published ? new Date().toISOString() : null,
    };

    if (isNew) {
      const { error } = await supabase.from('blog_posts').insert(payload);
      if (error) { showToast('Error: ' + error.message); setSaving(false); return; }
      showToast('Post created!');
    } else {
      const { error } = await supabase.from('blog_posts').update(payload).eq('id', id);
      if (error) { showToast('Error: ' + error.message); setSaving(false); return; }
      showToast('Post updated!');
    }
    navigate('/admin/blog');
  };

  if (loading) return <div className="p-8 text-slate-400">Loading...</div>;

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate('/admin/blog')}
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-2xl font-serif font-semibold text-white">
          {isNew ? 'New Blog Post' : 'Edit Blog Post'}
        </h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main */}
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
              <div>
                <label className="admin-label">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={e => handleTitleChange(e.target.value)}
                  required
                  className="admin-input text-lg"
                  placeholder="Post title"
                />
              </div>
              <div>
                <label className="admin-label">Slug</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={e => set('slug', e.target.value)}
                  required
                  className="admin-input font-mono text-xs"
                />
              </div>
              <div>
                <label className="admin-label">Excerpt</label>
                <textarea
                  value={form.excerpt}
                  onChange={e => set('excerpt', e.target.value)}
                  rows={2}
                  className="admin-input resize-none"
                  placeholder="Brief summary shown on blog listing page"
                />
              </div>
            </div>

            {/* Rich text editor */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
              <div className="flex items-center gap-1 px-6 pt-5 mb-0 pb-0">
                <label className="admin-label mb-0 mr-4">Content</label>
                <div className="flex border border-slate-700 rounded-lg overflow-hidden text-xs">
                  <button
                    type="button"
                    onClick={() => setActiveTab('write')}
                    className={`px-3 py-1.5 transition-all ${activeTab === 'write' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
                  >
                    Write
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('preview')}
                    className={`px-3 py-1.5 transition-all ${activeTab === 'preview' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}
                  >
                    Preview
                  </button>
                </div>
              </div>
              {activeTab === 'write' ? (
                <>
                  <RichTextToolbar onCommand={handleToolbarCommand} />
                  <textarea
                    ref={textareaRef}
                    value={form.content}
                    onChange={e => set('content', e.target.value)}
                    rows={20}
                    className="w-full bg-transparent border-0 px-6 py-4 text-slate-300 text-sm font-mono focus:outline-none resize-none"
                    placeholder="<p>Start writing your post content here...</p>"
                  />
                </>
              ) : (
                <div
                  className="prose-content px-6 py-5 min-h-64 text-slate-300"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(form.content || '<p class="text-slate-600">Nothing to preview yet.</p>') }}
                />
              )}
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
                  className={`relative rounded-full transition-all cursor-pointer`}
                  style={{ width: '40px', height: '22px', background: form.published ? '#047857' : '#334155' }}
                >
                  <div className="absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all" style={{ left: form.published ? '22px' : '2px' }} />
                </div>
                <span className="text-slate-300 text-sm">Published</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => set('featured', !form.featured)}
                  style={{ width: '40px', height: '22px', background: form.featured ? '#d97706' : '#334155' }}
                  className="relative rounded-full transition-all cursor-pointer"
                >
                  <div className="absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all" style={{ left: form.featured ? '22px' : '2px' }} />
                </div>
                <span className="text-slate-300 text-sm">Featured</span>
              </label>
            </div>

            {/* Meta */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h2 className="text-white font-semibold text-sm">Post Details</h2>
              <div>
                <label className="admin-label">Author</label>
                <input type="text" value={form.author} onChange={e => set('author', e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">Read Time (minutes)</label>
                <input type="number" min="1" value={form.read_time_minutes} onChange={e => set('read_time_minutes', e.target.value)} className="admin-input" />
              </div>
              <div>
                <label className="admin-label">Tags (comma separated)</label>
                <input type="text" value={form.tags} onChange={e => set('tags', e.target.value)} className="admin-input" placeholder="Productivity, Business" />
              </div>
            </div>

            {/* Cover image */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h2 className="text-white font-semibold text-sm">Cover Image</h2>
              {form.cover_image_url && (
                <img src={form.cover_image_url} alt="Cover" className="w-full h-32 object-cover rounded-xl" />
              )}
              <input
                type="text"
                value={form.cover_image_url}
                onChange={e => set('cover_image_url', e.target.value)}
                className="admin-input text-xs"
                placeholder="Image URL"
              />
              <div>
                <input type="file" accept="image/*" id="blog-cover-upload" className="hidden" onChange={handleCoverUpload} />
                <label
                  htmlFor="blog-cover-upload"
                  className={`flex items-center justify-center gap-2 w-full py-2.5 border border-dashed border-slate-700 rounded-xl text-slate-400 text-sm cursor-pointer hover:border-slate-500 hover:text-slate-300 transition-all ${uploading ? 'opacity-50 pointer-events-none' : ''}`}
                >
                  <Upload size={14} />
                  {uploading ? 'Uploading...' : 'Upload image'}
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl text-sm font-medium transition-all"
            >
              <Save size={15} />
              {saving ? 'Saving...' : isNew ? 'Publish Post' : 'Save Changes'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
