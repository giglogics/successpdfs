import { Link } from 'react-router-dom';
import { BookOpen, Home, ArrowRight } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-cream-50 pt-16 flex items-center justify-center">
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-cream-200 rounded-2xl mb-6">
          <BookOpen size={30} className="text-charcoal-400" />
        </div>
        <h1 className="text-6xl font-serif font-bold text-charcoal-200 mb-4">404</h1>
        <h2 className="text-2xl font-serif font-semibold text-charcoal-950 mb-3">Page not found</h2>
        <p className="text-charcoal-500 mb-8 leading-relaxed">
          The page you're looking for doesn't exist or has been moved. Let's get you back on track.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary">
            <Home size={18} />
            Go Home
          </Link>
          <Link to="/shop" className="btn-secondary">
            Browse Guides <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  );
}
