import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Download, CheckCircle, AlertCircle, Clock, BookOpen } from 'lucide-react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

type DownloadState = 'loading' | 'valid' | 'invalid' | 'expired';

export default function DownloadPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [state, setState] = useState<DownloadState>('loading');
  const [productTitle, setProductTitle] = useState('');
  const [fileUrl, setFileUrl] = useState('');

  useEffect(() => {
    if (!token) { setState('invalid'); return; }

    fetch(`${SUPABASE_URL}/functions/v1/secure-download?token=${encodeURIComponent(token)}`, {
      headers: {
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        'Apikey': SUPABASE_ANON_KEY,
      },
    })
      .then(r => r.json())
      .then(data => {
        if (data.valid) {
          setProductTitle(data.productTitle);
          setFileUrl(data.fileUrl);
          setState('valid');
        } else if (data.error?.includes('expired')) {
          setState('expired');
        } else {
          setState('invalid');
        }
      })
      .catch(() => setState('invalid'));
  }, [token]);

  if (state === 'loading') {
    return (
      <div className="min-h-screen bg-cream-50 pt-16 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-charcoal-400">Verifying your download link…</p>
        </div>
      </div>
    );
  }

  if (state === 'expired') {
    return (
      <div className="min-h-screen bg-cream-50 pt-16 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock size={40} className="text-amber-500" />
          </div>
          <h1 className="text-2xl font-serif font-bold text-charcoal-950 mb-3">Link expired</h1>
          <p className="text-charcoal-500 mb-6">
            Download links are valid for 7 days. Use the Resend Download page to get a new link.
          </p>
          <Link to="/resend-download" className="btn-primary inline-flex">Request New Link</Link>
        </div>
      </div>
    );
  }

  if (state === 'invalid') {
    return (
      <div className="min-h-screen bg-cream-50 pt-16 flex items-center justify-center">
        <div className="max-w-md mx-auto px-4 py-16 text-center">
          <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle size={40} className="text-red-400" />
          </div>
          <h1 className="text-2xl font-serif font-bold text-charcoal-950 mb-3">Invalid download link</h1>
          <p className="text-charcoal-500 mb-6">
            This link is invalid or has already been used. If you believe this is an error, use the Resend Download page.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/resend-download" className="btn-primary inline-flex">Resend My Link</Link>
            <Link to="/shop" className="btn-secondary inline-flex">Browse Shop</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream-50 pt-16 flex items-center justify-center">
      <div className="max-w-lg w-full mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-emerald-600" />
        </div>

        <h1 className="text-3xl font-serif font-bold text-charcoal-950 mb-3">Ready to download</h1>
        <p className="text-charcoal-500 mb-8">
          <strong className="text-charcoal-800">{productTitle}</strong> is ready. Click below to download your PDF.
        </p>

        <div className="bg-white rounded-2xl border border-cream-300 shadow-card p-8 mb-6">
          {fileUrl ? (
            <a
              href={fileUrl}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full justify-center text-base py-4"
            >
              <Download size={20} />
              Download {productTitle}
            </a>
          ) : (
            <div className="text-center">
              <p className="text-charcoal-500 text-sm mb-4">
                Your purchase is confirmed. The PDF file will be available here once uploaded by the store.
              </p>
              <div className="flex items-center justify-center gap-2 text-emerald-600 font-medium text-sm">
                <CheckCircle size={16} />
                Order verified successfully
              </div>
            </div>
          )}
        </div>

        <p className="text-xs text-charcoal-400 mb-8">
          Save this page URL — you can return to download again within your access window.
        </p>

        <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-charcoal-400 hover:text-emerald-700 transition-colors">
          <BookOpen size={15} />
          Discover more guides
        </Link>
      </div>
    </div>
  );
}
