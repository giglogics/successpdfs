import { Link } from 'react-router-dom';
import { Feather, Mail, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '../../lib/supabase';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubscribe = async (e: React.FormEvent) => {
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

  return (
    <footer className="bg-stone-950 text-stone-400">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Top section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 py-16 border-b border-stone-800">
          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-5 group w-fit">
              <div className="w-8 h-8 bg-teal-700 rounded-lg flex items-center justify-center">
                <Feather size={15} className="text-teal-100" />
              </div>
              <span className="font-serif text-[1.1rem] text-white">Success PDFs</span>
            </Link>
            <p className="text-sm leading-relaxed text-stone-500 mb-6 max-w-xs">
              Premium guides and ebooks crafted to help you think clearly, work smarter, and build the life you want.
            </p>

            {/* Newsletter inline */}
            {status === 'success' ? (
              <div className="flex items-center gap-2 text-teal-400 text-sm">
                <Mail size={15} />
                <span>You're subscribed — thank you!</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2 max-w-xs">
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Your email"
                  required
                  className="flex-1 px-3.5 py-2 bg-stone-900 border border-stone-800 rounded-full text-sm text-white placeholder-stone-600 focus:outline-none focus:ring-1 focus:ring-teal-700 focus:border-teal-700 transition-all"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="p-2 bg-teal-800 hover:bg-teal-700 text-white rounded-full transition-colors flex-shrink-0"
                  aria-label="Subscribe"
                >
                  <ArrowRight size={15} />
                </button>
              </form>
            )}
            {status === 'error' && (
              <p className="text-red-400 text-xs mt-2">Something went wrong. Please try again.</p>
            )}
          </div>

          {/* Shop links */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-widest mb-5">Shop</h4>
            <ul className="space-y-3">
              {[
                { to: '/shop', label: 'All Guides' },
                { to: '/shop?category=productivity', label: 'Productivity' },
                { to: '/shop?category=business', label: 'Business' },
                { to: '/shop?category=finance', label: 'Finance' },
                { to: '/shop?category=personal-growth', label: 'Personal Growth' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-stone-500 hover:text-teal-400 transition-colors duration-200">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company links */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-widest mb-5">Company</h4>
            <ul className="space-y-3">
              {[
                { to: '/about', label: 'About Us' },
                { to: '/blog', label: 'Blog' },
                { to: '/faq', label: 'FAQ' },
                { to: '/resend-download', label: 'Resend Download' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-stone-500 hover:text-teal-400 transition-colors duration-200">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Trust signals */}
          <div>
            <h4 className="text-white text-xs font-semibold uppercase tracking-widest mb-5">Guarantee</h4>
            <ul className="space-y-3">
              {[
                'Instant PDF delivery',
                'Secure checkout',
                '30-day money back',
                'Yours forever',
              ].map(item => (
                <li key={item} className="flex items-center gap-2 text-sm text-stone-500">
                  <span className="w-1 h-1 rounded-full bg-teal-700 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-stone-600">
            &copy; {new Date().getFullYear()} Success PDFs. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link to="/faq" className="text-xs text-stone-600 hover:text-stone-400 transition-colors">Privacy Policy</Link>
            <Link to="/faq" className="text-xs text-stone-600 hover:text-stone-400 transition-colors">Terms of Service</Link>
            <Link to="/faq" className="text-xs text-stone-600 hover:text-stone-400 transition-colors">Refund Policy</Link>
            <Link to="/admin" className="text-xs text-stone-700 hover:text-stone-300 transition-colors">Admin</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
