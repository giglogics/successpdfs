import { Link } from 'react-router-dom';
import { BookOpen, Target, Zap, Shield, ArrowRight } from 'lucide-react';
import NewsletterSection from '../components/shared/NewsletterSection';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-cream-50 pt-16">
      {/* Hero */}
      <section className="bg-white border-b border-cream-300">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-100 rounded-2xl mb-6">
            <BookOpen size={26} className="text-emerald-700" />
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-charcoal-950 mb-5 leading-tight">
            We believe good information<br />
            <span className="text-emerald-700 italic">changes lives.</span>
          </h1>
          <p className="text-xl text-charcoal-500 leading-relaxed max-w-2xl mx-auto">
            Success PDFs was built for people who are serious about growth — but tired of paying for courses that never end and books padded to 300 pages to feel worth the cover price.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-serif font-semibold text-charcoal-950 mb-6">Our story</h2>
          <div className="prose-content">
            <p>
              Success PDFs started with a simple frustration: the best ideas in business, finance, and personal development are scattered across thousands of books, courses, podcasts, and articles — most of which are 80% padding and 20% substance.
            </p>
            <p>
              We set out to do something different. Every guide we publish is written by a practitioner who has lived the material. No ghostwriting, no AI filler, no rehashed Wikipedia summaries dressed up with nice typography.
            </p>
            <p>
              Each PDF is dense on purpose. We respect your time. If something could be said in two sentences, we don't expand it to a paragraph to hit a word count. The result is a collection of guides that feel more like distilled frameworks than books — and that you can actually apply the same day you read them.
            </p>
            <p>
              We serve readers in 40+ countries, from first-time entrepreneurs to senior executives, from students building their first budgets to experienced investors refining their strategies. What they share is a belief that clear thinking and practical knowledge are among the most valuable assets a person can possess.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-serif font-semibold text-charcoal-950 text-center mb-12">What we stand for</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              {
                icon: Target,
                title: 'Outcome-focused, always',
                desc: 'Every guide is built around a specific, measurable outcome — not a vague topic. If you finish a guide and don\'t know what to do next, we failed.',
              },
              {
                icon: Zap,
                title: 'Density over length',
                desc: 'We measure quality by insight per page, not page count. A 70-page guide that changes how you think is worth more than a 400-page book that restates the same point.',
              },
              {
                icon: Shield,
                title: 'Honest and transparent',
                desc: 'We don\'t promise transformations overnight. We promise clear frameworks, honest tradeoffs, and practical tools — the rest is up to you.',
              },
              {
                icon: BookOpen,
                title: 'Built for doers',
                desc: 'Our readers are people who take action. Every guide assumes you want to implement, not just understand. Templates, frameworks, and checklists are always included.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex gap-5">
                <div className="w-11 h-11 bg-emerald-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon size={20} className="text-emerald-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-charcoal-950 mb-1.5">{title}</h3>
                  <p className="text-sm text-charcoal-500 leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-cream-100">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-serif font-semibold text-charcoal-950 mb-4">Ready to start?</h2>
          <p className="text-charcoal-500 mb-8">Browse our full collection of guides across productivity, business, finance, and more.</p>
          <Link to="/shop" className="btn-primary text-base px-8 py-4 inline-flex">
            Browse All Guides <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <NewsletterSection variant="dark" />
    </div>
  );
}
