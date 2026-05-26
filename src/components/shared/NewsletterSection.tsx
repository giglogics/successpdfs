import { useState } from 'react';
import { ArrowRight, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type Variant = 'dark' | 'light';

export default function NewsletterSection({ variant = 'dark' }: { variant?: Variant }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    const { error } = await supabase.from('newsletter_subscribers').insert({ email });
    if (error && error.code === '23505') {
      setStatus('success');
    } else if (error) {
      setStatus('error');
    } else {
      setStatus('success');
    }
    setEmail('');
  };

  const isDark = variant === 'dark';

  return (
    <section className={`py-20 ${isDark ? 'bg-stone-950' : 'bg-teal-50'}`}>
      <div className="max-w-xl mx-auto px-5 sm:px-8 text-center">
        <p className={`text-xs font-semibold uppercase tracking-widest mb-4 ${isDark ? 'text-teal-500' : 'text-teal-700'}`}>
          Newsletter
        </p>
        <h2 className={`text-3xl font-serif mb-3 ${isDark ? 'text-white' : 'text-stone-900'}`}>
          Stay sharp. Stay ahead.
        </h2>
        <p className={`text-sm leading-relaxed mb-8 ${isDark ? 'text-stone-500' : 'text-stone-500'}`}>
          New guides, actionable articles, and exclusive subscriber discounts — delivered to your inbox. No spam, ever.
        </p>

        {status === 'success' ? (
          <div className={`inline-flex items-center gap-3 py-3.5 px-6 rounded-full text-sm font-medium ${isDark ? 'bg-teal-900/40 text-teal-400 border border-teal-900' : 'bg-teal-100 text-teal-700'}`}>
            <CheckCircle size={16} />
            You're on the list — thank you!
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2 max-w-sm mx-auto">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Your email address"
              required
              className={`flex-1 px-4 py-3 rounded-full border text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 transition-all ${
                isDark
                  ? 'bg-stone-900 border-stone-800 text-white placeholder-stone-600 focus:border-teal-700'
                  : 'bg-white border-stone-200 text-stone-900 placeholder-stone-400'
              }`}
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="btn-primary flex-shrink-0 px-5 py-3"
            >
              {status === 'loading' ? '...' : <ArrowRight size={16} />}
            </button>
          </form>
        )}

        {status === 'error' && (
          <p className="text-red-400 text-xs mt-3">Something went wrong. Please try again.</p>
        )}

        <p className={`text-xs mt-5 ${isDark ? 'text-stone-700' : 'text-stone-400'}`}>
          Join 2,000+ readers. Unsubscribe at any time.
        </p>
      </div>
    </section>
  );
}
