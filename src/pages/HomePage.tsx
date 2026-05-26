import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Shield, Star, Zap, Briefcase, TrendingUp, Users, Megaphone, Feather, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Product, Category } from '../lib/supabase';
import ProductCard from '../components/shared/ProductCard';
import NewsletterSection from '../components/shared/NewsletterSection';
import { CardSkeleton } from '../components/shared/LoadingSkeleton';

const categoryIcons: Record<string, React.ReactNode> = {
  Productivity: <Zap size={20} className="text-teal-700" />,
  Business: <Briefcase size={20} className="text-teal-700" />,
  Finance: <TrendingUp size={20} className="text-teal-700" />,
  'Personal Growth': <Star size={20} className="text-teal-700" />,
  Marketing: <Megaphone size={20} className="text-teal-700" />,
  Leadership: <Users size={20} className="text-teal-700" />,
};

export default function HomePage() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      supabase.from('products').select('*, categories(*)').eq('featured', true).eq('published', true).limit(4),
      supabase.from('categories').select('*').order('name'),
    ]).then(([prodRes, catRes]) => {
      if (prodRes.data) setFeatured(prodRes.data as Product[]);
      if (catRes.data) setCategories(catRes.data);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      {/* ─── Hero ─── */}
      <section className="relative min-h-screen flex items-center bg-stone-50 overflow-hidden pt-[70px]">
        {/* Subtle background texture */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-40 -right-40 w-[700px] h-[700px] rounded-full bg-teal-50 opacity-60 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-stone-100 opacity-80 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 w-full py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left: Text */}
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-teal-50 border border-teal-100 rounded-full text-teal-700 text-sm font-bold mb-8 tracking-wide">
                <Feather size={13} />
                Premium Digital Guides &amp; Ebooks
              </div>

              <h1 className="text-5xl sm:text-6xl lg:text-[4rem] xl:text-[4.5rem] font-serif font-bold text-stone-900 leading-[1.08] mb-6">
                Knowledge that{' '}
                <em className="text-teal-700 not-italic">moves</em>{' '}
                you forward.
              </h1>

              <p className="text-lg text-stone-500 leading-relaxed mb-10 max-w-lg">
                Actionable PDF guides crafted for ambitious people. Buy once, download instantly, and start applying what you learn — today.
              </p>

              <div className="flex flex-col sm:flex-row items-start gap-3 mb-12">
                <Link to="/shop" className="btn-primary px-7 py-3.5 text-sm">
                  Browse All Guides
                  <ArrowRight size={16} />
                </Link>
                <Link to="/shop?category=productivity" className="btn-secondary px-7 py-3.5 text-sm">
                  Explore Bestsellers
                </Link>
              </div>

              {/* Trust signals */}
              <div className="flex flex-wrap gap-x-8 gap-y-3">
                {[
                  { icon: Shield, text: 'Secure Checkout' },
                  { icon: Download, text: 'Instant Download' },
                  { icon: CheckCircle, text: '30-Day Guarantee' },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-2 text-sm font-semibold text-stone-700">
                    <Icon size={15} className="text-teal-600 flex-shrink-0" />
                    {text}
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Visual */}
            <div className="hidden lg:flex items-center justify-center">
              <div className="relative">
                {/* Glow */}
                <div className="absolute -inset-8 rounded-3xl bg-teal-100/40 blur-3xl" />
                <div className="relative w-80 xl:w-96">
                  <img
                    src="https://images.pexels.com/photos/4050315/pexels-photo-4050315.jpeg?auto=compress&cs=tinysrgb&w=700"
                    alt="Featured guide"
                    className="w-full rounded-2xl shadow-xl"
                  />
                  {/* Floating badge */}
                  <div className="absolute -bottom-5 -left-8 bg-white rounded-2xl shadow-lg p-4 border border-stone-100 flex items-center gap-3">
                    <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Download size={16} className="text-teal-700" />
                    </div>
                    <div>
                      <p className="text-[11px] text-stone-400 leading-none mb-0.5">Ready to read</p>
                      <p className="text-sm font-semibold text-stone-800 leading-none">Download instantly</p>
                    </div>
                  </div>
                  {/* Stars badge */}
                  <div className="absolute -top-5 -right-6 bg-white rounded-2xl shadow-lg p-3.5 border border-stone-100">
                    <div className="flex gap-0.5 mb-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={11} className="text-amber-400 fill-amber-400" />
                      ))}
                    </div>
                    <p className="text-xs font-semibold text-stone-700">5,000+ readers</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Ticker / Social proof ─── */}
      <section className="bg-stone-900 py-4 border-y border-stone-800">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-2 text-stone-400 text-xs tracking-wide">
            {['5,000+ guides sold', '4.9 / 5 average rating', '40+ countries', 'Instant PDF delivery', '30-day money back'].map((text, i) => (
              <span key={i} className="flex items-center gap-3">
                {i > 0 && <span className="hidden sm:inline w-px h-3 bg-stone-700" />}
                {text}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Featured Products ─── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-12 gap-4">
            <div>
              <p className="text-xs font-semibold text-teal-700 uppercase tracking-widest mb-3">Bestsellers</p>
              <h2 className="section-heading mb-2">Most-loved guides</h2>
              <p className="section-subheading max-w-md">Trusted by thousands of readers in 40+ countries.</p>
            </div>
            <Link to="/shop" className="btn-secondary flex-shrink-0 py-2.5">
              View All <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
              : featured.map(product => (
                  <ProductCard key={product.id} product={product} featured />
                ))}
          </div>
        </div>
      </section>

      {/* ─── Categories ─── */}
      <section className="py-24 bg-stone-50">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="text-center mb-14">
            <p className="text-xs font-semibold text-teal-700 uppercase tracking-widest mb-3">Topics</p>
            <h2 className="section-heading mb-3">Browse by goal</h2>
            <p className="section-subheading max-w-sm mx-auto">
              Every guide is built around a specific outcome. Find exactly what you need.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {categories.map(cat => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="group flex flex-col items-center text-center p-5 rounded-2xl border border-stone-200 bg-white hover:bg-teal-50 hover:border-teal-200 transition-all duration-250 hover:shadow-md hover:-translate-y-0.5"
              >
                <div className="w-11 h-11 bg-stone-50 group-hover:bg-teal-100 rounded-xl flex items-center justify-center mb-3 transition-colors duration-200 shadow-xs">
                  {categoryIcons[cat.name] || <Feather size={20} className="text-teal-700" />}
                </div>
                <span className="text-sm font-semibold text-stone-800 group-hover:text-teal-800 transition-colors leading-snug">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Why us ─── */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-xs font-semibold text-teal-700 uppercase tracking-widest mb-4">Why choose us</p>
              <h2 className="section-heading mb-5">Not your average self-help shelf.</h2>
              <p className="section-subheading mb-10 max-w-md">
                Dense, distilled, and designed to be applied. No filler, no subscriptions — just real outcomes.
              </p>

              <div className="space-y-6">
                {[
                  {
                    icon: Feather,
                    title: 'Expert-authored content',
                    desc: 'Written by practitioners with real-world results. Every word earns its place.',
                  },
                  {
                    icon: Zap,
                    title: 'Instantly actionable',
                    desc: 'Structured so you can start applying it the same day you buy it. Templates included.',
                  },
                  {
                    icon: Download,
                    title: 'Own it forever',
                    desc: 'Buy once, keep forever. No subscriptions. Download to any device, read offline.',
                  },
                ].map(({ icon: Icon, title, desc }) => (
                  <div key={title} className="flex gap-4">
                    <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon size={18} className="text-teal-700" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-stone-900 mb-1 text-[0.95rem]">{title}</h3>
                      <p className="text-sm text-stone-500 leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual side */}
            <div className="relative hidden lg:block">
              <div className="absolute inset-0 bg-gradient-to-br from-teal-50 to-stone-100 rounded-3xl" />
              <div className="relative p-10">
                <img
                  src="https://images.pexels.com/photos/6963944/pexels-photo-6963944.jpeg?auto=compress&cs=tinysrgb&w=700"
                  alt="Reading guide"
                  className="w-full rounded-2xl shadow-lg"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Testimonial ─── */}
      <section className="py-24 bg-stone-900">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center">
          <div className="flex justify-center gap-1 mb-8">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={18} className="text-amber-400 fill-amber-400" />
            ))}
          </div>
          <blockquote className="text-2xl md:text-3xl font-serif italic text-white leading-relaxed mb-8">
            "The Deep Work Blueprint completely changed how I structure my days. I implemented the framework in a week and doubled my focused output."
          </blockquote>
          <div className="flex items-center justify-center gap-3">
            <div className="w-8 h-px bg-stone-600" />
            <cite className="text-stone-400 text-sm not-italic">Marcus T., Software Engineer</cite>
            <div className="w-8 h-px bg-stone-600" />
          </div>
        </div>
      </section>

      <NewsletterSection variant="dark" />
    </div>
  );
}
