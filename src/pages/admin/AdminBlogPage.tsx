import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, Eye, EyeOff, Search } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  published: boolean;
  published_at: string;
  created_at: string;
  tags: string[];
  read_time_minutes: number;
  author: string;
};

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('blog_posts')
      .select('id, title, slug, excerpt, published, published_at, created_at, tags, read_time_minutes, author')
      .order('created_at', { ascending: false });
    setPosts((data as BlogPost[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const togglePublished = async (post: BlogPost) => {
    const newVal = !post.published;
    await supabase.from('blog_posts').update({
      published: newVal,
      published_at: newVal ? new Date().toISOString() : null,
    }).eq('id', post.id);
    setPosts(ps => ps.map(p => p.id === post.id ? { ...p, published: newVal } : p));
    showToast(`"${post.title}" ${newVal ? 'published' : 'unpublished'}`);
  };

  const deletePost = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"?`)) return;
    setDeleting(id);
    await supabase.from('blog_posts').delete().eq('id', id);
    setPosts(ps => ps.filter(p => p.id !== id));
    showToast(`"${title}" deleted`);
    setDeleting(null);
  };

  const filtered = posts.filter(p =>
    !search || p.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-white">Blog Posts</h1>
          <p className="text-slate-400 text-sm mt-0.5">{posts.length} posts</p>
        </div>
        <Link
          to="/admin/blog/new"
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-sm font-medium transition-all"
        >
          <Plus size={16} />
          New Post
        </Link>
      </div>

      <div className="relative mb-5 max-w-sm">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search posts..."
          className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm"
        />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-500">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-slate-500">No posts found.</div>
        ) : (
          <div className="divide-y divide-slate-800">
            {filtered.map(post => (
              <div key={post.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-800/50 transition-colors">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white font-medium text-sm">{post.title}</span>
                    {post.published && (
                      <span className="text-xs bg-emerald-900/40 text-emerald-400 px-2 py-0.5 rounded-full">Live</span>
                    )}
                  </div>
                  <div className="text-slate-500 text-xs line-clamp-1">{post.excerpt}</div>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-slate-600 text-xs">{post.read_time_minutes} min read</span>
                    {post.tags?.slice(0, 3).map(tag => (
                      <span key={tag} className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">{tag}</span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => togglePublished(post)}
                    className={`p-2 rounded-lg transition-all ${
                      post.published
                        ? 'text-emerald-400 hover:bg-slate-700'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700'
                    }`}
                    title={post.published ? 'Unpublish' : 'Publish'}
                  >
                    {post.published ? <Eye size={14} /> : <EyeOff size={14} />}
                  </button>
                  <button
                    onClick={() => navigate(`/admin/blog/${post.id}`)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    onClick={() => deletePost(post.id, post.title)}
                    disabled={deleting === post.id}
                    className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all disabled:opacity-50"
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
