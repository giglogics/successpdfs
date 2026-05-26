import { useState } from 'react';
import { ChevronDown, Mail, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const faqs = [
  {
    category: 'Purchasing',
    items: [
      {
        q: 'What payment methods do you accept?',
        a: 'We accept all major credit and debit cards (Visa, Mastercard, American Express, Discover) via Stripe, one of the world\'s most trusted payment processors. All transactions are encrypted and secure.',
      },
      {
        q: 'Is my payment information secure?',
        a: 'Yes, absolutely. We use Stripe for all payment processing. Your card details are never stored on our servers — they go directly to Stripe\'s secure, PCI-DSS compliant infrastructure. We only see the last 4 digits of your card after the transaction.',
      },
      {
        q: 'Do you offer refunds?',
        a: 'Yes. If you\'re not satisfied within 30 days of purchase, contact us and we\'ll issue a full refund — no questions asked. We believe in the quality of our guides, and we want you to feel confident buying.',
      },
      {
        q: 'Can I purchase multiple guides at once?',
        a: 'Yes. Add as many guides as you\'d like to your cart and check out together. Each guide will have its own secure download link delivered separately.',
      },
    ],
  },
  {
    category: 'Downloads & Delivery',
    items: [
      {
        q: 'How do I get my guide after purchasing?',
        a: 'Immediately after payment is confirmed, you\'ll be directed to a success page with your secure download link. You can also access your download link from the Resend Download page using your purchase email at any time within the download window.',
      },
      {
        q: 'What format are the guides in?',
        a: 'All guides are delivered as high-quality PDF files. PDFs work on every device — Mac, Windows, iPhone, Android, and tablets. You can also print them if you prefer reading on paper.',
      },
      {
        q: 'How long is my download link valid?',
        a: 'Download links are active for 7 days from the date of purchase. If your link expires, use the Resend Download page and enter your purchase email to get a new one.',
      },
      {
        q: 'I didn\'t receive my download link. What should I do?',
        a: 'First, check your spam folder. If it\'s not there, visit our Resend Download page and enter the email address you used at checkout. If you still have trouble, contact us directly.',
      },
      {
        q: 'Can I download the guide on multiple devices?',
        a: 'Yes. Once you download the PDF, you own it and can transfer it to as many devices as you like. The download link itself can be used multiple times within the validity window.',
      },
    ],
  },
  {
    category: 'About Our Guides',
    items: [
      {
        q: 'Who writes the guides?',
        a: 'Each guide is written by a subject matter expert with direct, practical experience in the topic — not content writers, AI tools, or researchers who haven\'t applied the material themselves. Author notes are included in every guide.',
      },
      {
        q: 'Are the guides suitable for beginners?',
        a: 'Most of our guides are designed to be accessible to motivated beginners while still providing depth for intermediate readers. Each product page includes a clear description of what\'s covered so you can judge fit before purchasing.',
      },
      {
        q: 'Do you offer free previews?',
        a: 'Yes, each guide includes a preview excerpt on the product page. This gives you a feel for the writing style and content quality before you buy.',
      },
      {
        q: 'How often do you release new guides?',
        a: 'We publish new guides regularly across our core categories. Sign up for our newsletter to be the first to know about new releases and subscriber-only discounts.',
      },
    ],
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-cream-300 last:border-0">
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full text-left py-5 flex items-start justify-between gap-4 group"
      >
        <span className="font-medium text-charcoal-900 text-sm sm:text-base leading-snug group-hover:text-emerald-800 transition-colors">
          {q}
        </span>
        <ChevronDown
          size={18}
          className={`flex-shrink-0 text-charcoal-400 mt-0.5 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="pb-5 pr-8 animate-fade-in">
          <p className="text-charcoal-500 text-sm leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
}

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-cream-50 pt-16">
      <div className="bg-white border-b border-cream-300">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-serif font-semibold text-charcoal-950 mb-2">Frequently Asked Questions</h1>
          <p className="text-charcoal-500">Everything you need to know about purchasing and downloading our guides.</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-10">
          {faqs.map(section => (
            <div key={section.category}>
              <h2 className="text-sm font-semibold uppercase tracking-widest text-emerald-700 mb-1 pb-3 border-b border-emerald-100">
                {section.category}
              </h2>
              <div>
                {section.items.map(item => (
                  <FAQItem key={item.q} q={item.q} a={item.a} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Contact CTA */}
        <div className="mt-14 bg-slate-900 rounded-2xl p-8 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-slate-800 rounded-xl mb-4">
            <Mail size={20} className="text-emerald-400" />
          </div>
          <h3 className="font-serif font-semibold text-xl text-white mb-2">Still have questions?</h3>
          <p className="text-slate-400 text-sm mb-5">We typically respond within a few hours during business days.</p>
          <Link to="/resend-download" className="btn-primary inline-flex">
            Resend My Download <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
