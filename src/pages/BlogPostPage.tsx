import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Tag, ArrowLeft, ChevronRight, BookOpen } from 'lucide-react';
import DOMPurify from 'dompurify';
import { supabase } from '../lib/supabase';
import type { BlogPost } from '../lib/supabase';
import NewsletterSection from '../components/shared/NewsletterSection';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [related, setRelated] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!slug) return;
    supabase
      .from('blog_posts')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) { navigate('/blog'); return; }
        setPost(data as BlogPost);

        // Related posts (same tags)
        const tags = (data as BlogPost).tags || [];
        if (tags.length > 0) {
          supabase
            .from('blog_posts')
            .select('*')
            .eq('published', true)
            .neq('id', (data as BlogPost).id)
            .contains('tags', [tags[0]])
            .limit(2)
            .then(({ data: rel }) => {
              if (rel) setRelated(rel as BlogPost[]);
            });
        }
        setLoading(false);
      });
  }, [slug, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-50 pt-16 flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (!post) return null;

  return (
    <div className="min-h-screen bg-cream-50 pt-16">
      {/* Hero image */}
      <div className="relative h-72 md:h-96 overflow-hidden bg-charcoal-200">
        <img src={post.cover_image_url} alt={post.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/60 to-transparent" />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-charcoal-400 py-5">
          <Link to="/" className="hover:text-charcoal-700 transition-colors">Home</Link>
          <ChevronRight size={14} />
          <Link to="/blog" className="hover:text-charcoal-700 transition-colors">Blog</Link>
          <ChevronRight size={14} />
          <span className="text-charcoal-600 line-clamp-1">{post.title}</span>
        </nav>

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {post.tags?.map(tag => (
            <span key={tag} className="badge bg-emerald-50 text-emerald-700 border border-emerald-100 gap-1">
              <Tag size={10} />{tag}
            </span>
          ))}
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-charcoal-950 leading-tight mb-5">
          {post.title}
        </h1>

        {/* Meta */}
        <div className="flex items-center gap-5 text-sm text-charcoal-400 pb-8 border-b border-cream-300 mb-8">
          <span className="flex items-center gap-1.5"><Calendar size={14} />{formatDate(post.published_at)}</span>
          <span className="flex items-center gap-1.5"><Clock size={14} />{post.read_time_minutes} min read</span>
        </div>

        {/* Content */}
        <div
          className="prose-content mb-12"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.content) }}
        />

        {/* Back link */}
        <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-charcoal-400 hover:text-emerald-700 transition-colors mb-12">
          <ArrowLeft size={14} />
          Back to all articles
        </Link>

        {/* Related posts */}
        {related.length > 0 && (
          <section className="border-t border-cream-300 pt-12 mb-12">
            <h2 className="text-xl font-serif font-semibold text-charcoal-950 mb-6">Related articles</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {related.map(r => (
                <Link key={r.id} to={`/blog/${r.slug}`} className="group flex gap-4 items-start">
                  <div className="w-20 h-16 rounded-lg overflow-hidden bg-cream-200 flex-shrink-0">
                    <img src={r.cover_image_url} alt={r.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <div>
                    <h3 className="font-medium text-charcoal-900 text-sm leading-snug group-hover:text-emerald-700 transition-colors line-clamp-2">{r.title}</h3>
                    <p className="text-xs text-charcoal-400 mt-1 flex items-center gap-1"><Clock size={10} />{r.read_time_minutes} min</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* CTA to shop */}
        <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-6 mb-12 flex items-start gap-4">
          <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <BookOpen size={18} className="text-emerald-700" />
          </div>
          <div>
            <h3 className="font-semibold text-charcoal-900 mb-1">Want to go deeper?</h3>
            <p className="text-sm text-charcoal-500 mb-3">Explore our full collection of premium PDF guides on this topic and more.</p>
            <Link to="/shop" className="btn-primary text-sm py-2.5">Browse All Guides</Link>
          </div>
        </div>
      </div>

      <NewsletterSection variant="dark" />
    </div>
  );
}
