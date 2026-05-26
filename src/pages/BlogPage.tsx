import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Tag, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { BlogPost } from '../lib/supabase';
import { BlogCardSkeleton } from '../components/shared/LoadingSkeleton';
import NewsletterSection from '../components/shared/NewsletterSection';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from('blog_posts')
      .select('*')
      .eq('published', true)
      .order('published_at', { ascending: false })
      .then(({ data }) => {
        if (data) setPosts(data);
        setLoading(false);
      });
  }, []);

  const allTags = Array.from(new Set(posts.flatMap(p => p.tags || [])));
  const filtered = activeTag ? posts.filter(p => p.tags?.includes(activeTag)) : posts;
  const [featured, ...rest] = filtered;

  return (
    <div className="min-h-screen bg-cream-50 pt-16">
      {/* Header */}
      <div className="bg-white border-b border-cream-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-serif font-semibold text-charcoal-950 mb-2">The Success PDFs Blog</h1>
          <p className="text-charcoal-500">Actionable insights on productivity, business, finance, and personal growth.</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Tag filter */}
        {allTags.length > 0 && (
          <div className="flex gap-2 overflow-x-auto pb-2 mb-10">
            <button
              onClick={() => setActiveTag(null)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${
                !activeTag
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white text-charcoal-600 border-charcoal-200 hover:border-charcoal-400'
              }`}
            >
              All Topics
            </button>
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag === activeTag ? null : tag)}
                className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${
                  activeTag === tag
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-charcoal-600 border-charcoal-200 hover:border-charcoal-400'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => <BlogCardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-center text-charcoal-400 py-20 text-lg font-serif">No posts found.</p>
        ) : (
          <>
            {/* Featured post */}
            {featured && !activeTag && (
              <Link to={`/blog/${featured.slug}`} className="group block mb-12">
                <div className="card md:flex overflow-hidden">
                  <div className="md:w-1/2 h-64 md:h-auto overflow-hidden bg-cream-200">
                    <img
                      src={featured.cover_image_url}
                      alt={featured.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="md:w-1/2 p-8 flex flex-col justify-center">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="badge bg-emerald-100 text-emerald-700">Featured</span>
                      {featured.tags?.[0] && (
                        <span className="text-xs text-charcoal-400 flex items-center gap-1">
                          <Tag size={11} /> {featured.tags[0]}
                        </span>
                      )}
                    </div>
                    <h2 className="text-2xl font-serif font-bold text-charcoal-950 mb-3 group-hover:text-emerald-800 transition-colors leading-snug">
                      {featured.title}
                    </h2>
                    <p className="text-charcoal-500 text-sm leading-relaxed mb-5 line-clamp-3">{featured.excerpt}</p>
                    <div className="flex items-center gap-4 text-xs text-charcoal-400">
                      <span className="flex items-center gap-1.5"><Calendar size={12} />{formatDate(featured.published_at)}</span>
                      <span className="flex items-center gap-1.5"><Clock size={12} />{featured.read_time_minutes} min read</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-4 text-emerald-700 text-sm font-medium group-hover:gap-2.5 transition-all">
                      Read article <ArrowRight size={14} />
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {/* Rest of posts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {(activeTag ? filtered : rest).map(post => (
                <Link key={post.id} to={`/blog/${post.slug}`} className="group block">
                  <div className="card h-full flex flex-col">
                    <div className="h-48 overflow-hidden bg-cream-200">
                      <img
                        src={post.cover_image_url}
                        alt={post.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {post.tags?.slice(0, 2).map(tag => (
                          <span key={tag} className="badge bg-cream-200 text-charcoal-600 text-xs">{tag}</span>
                        ))}
                      </div>
                      <h3 className="font-serif font-bold text-charcoal-950 text-lg leading-snug mb-3 group-hover:text-emerald-800 transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-charcoal-500 text-sm leading-relaxed flex-1 line-clamp-3 mb-4">{post.excerpt}</p>
                      <div className="flex items-center justify-between text-xs text-charcoal-400 pt-3 border-t border-cream-200">
                        <span className="flex items-center gap-1.5"><Calendar size={11} />{formatDate(post.published_at)}</span>
                        <span className="flex items-center gap-1.5"><Clock size={11} />{post.read_time_minutes} min</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>

      <NewsletterSection variant="light" />
    </div>
  );
}
