import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, Feather } from 'lucide-react';
import { useCart } from '../../context/CartContext';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { openCart, totalItems } = useCart();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { to: '/shop', label: 'Shop' },
    { to: '/blog', label: 'Blog' },
    { to: '/about', label: 'About' },
    { to: '/faq', label: 'FAQ' },
  ];

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-white/96 backdrop-blur-md border-b border-stone-100 shadow-sm'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex items-center justify-between h-16 lg:h-[70px]">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group flex-shrink-0">
              <div className="w-8 h-8 bg-teal-800 rounded-lg flex items-center justify-center group-hover:bg-teal-900 transition-colors duration-200">
                <Feather size={15} className="text-teal-100" />
              </div>
              <span className="font-serif text-[1.3rem] font-bold text-stone-900 group-hover:text-teal-800 transition-colors duration-200">
                Success PDFs
              </span>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-0.5">
              {navLinks.map(link => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'text-teal-800 bg-teal-50'
                        : 'text-stone-500 hover:text-stone-900 hover:bg-stone-100'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            {/* Right actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={openCart}
                className="relative p-2.5 rounded-full text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-all duration-200"
                aria-label="Open cart"
              >
                <ShoppingCart size={19} />
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-[18px] h-[18px] bg-teal-700 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                    {totalItems}
                  </span>
                )}
              </button>

              <Link to="/shop" className="hidden md:inline-flex btn-primary py-2 px-5">
                Browse Guides
              </Link>

              <button
                className="md:hidden p-2.5 rounded-full text-stone-500 hover:bg-stone-100 transition-colors"
                onClick={() => setMobileOpen(v => !v)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X size={19} /> : <Menu size={19} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden animate-fade-in">
          <div
            className="absolute inset-0 bg-stone-900/30 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute top-0 left-0 right-0 bg-white pt-[70px] pb-8 px-5 shadow-xl animate-slide-up">
            <nav className="flex flex-col gap-1 mt-3">
              {navLinks.map(link => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `px-5 py-3.5 rounded-xl text-base font-medium transition-colors ${
                      isActive ? 'text-teal-800 bg-teal-50' : 'text-stone-700 hover:bg-stone-50'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="pt-3 mt-1 border-t border-stone-100">
                <Link to="/shop" className="btn-primary w-full justify-center">
                  Browse All Guides
                </Link>
              </div>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
