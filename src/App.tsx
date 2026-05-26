import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import Layout from './components/layout/Layout';
import AdminLayout from './components/admin/AdminLayout';
import AdminGuard from './components/admin/AdminGuard';

// Public pages
import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductPage from './pages/ProductPage';
import CheckoutPage from './pages/CheckoutPage';
import PaymentSuccessPage from './pages/PaymentSuccessPage';
import PaymentCancelPage from './pages/PaymentCancelPage';
import DownloadPage from './pages/DownloadPage';
import BlogPage from './pages/BlogPage';
import BlogPostPage from './pages/BlogPostPage';
import AboutPage from './pages/AboutPage';
import FAQPage from './pages/FAQPage';
import ResendDownloadPage from './pages/ResendDownloadPage';
import NotFoundPage from './pages/NotFoundPage';

// Admin pages
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminProductEditPage from './pages/admin/AdminProductEditPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminBlogPage from './pages/admin/AdminBlogPage';
import AdminBlogEditPage from './pages/admin/AdminBlogEditPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminNewsletterPage from './pages/admin/AdminNewsletterPage';
import AdminHomepagePage from './pages/admin/AdminHomepagePage';
import AdminTestimonialsPage from './pages/admin/AdminTestimonialsPage';
import AdminFAQsPage from './pages/admin/AdminFAQsPage';
import AdminBannersPage from './pages/admin/AdminBannersPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminSetupPage from './pages/admin/AdminSetupPage';

export default function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <ToastProvider>
          <CartProvider>
            <Routes>
              {/* Public site */}
              <Route element={<Layout />}>
                <Route index element={<HomePage />} />
                <Route path="shop" element={<ShopPage />} />
                <Route path="product/:slug" element={<ProductPage />} />
                <Route path="checkout" element={<CheckoutPage />} />
                <Route path="payment-success" element={<PaymentSuccessPage />} />
                <Route path="payment-cancel" element={<PaymentCancelPage />} />
                <Route path="download" element={<DownloadPage />} />
                <Route path="blog" element={<BlogPage />} />
                <Route path="blog/:slug" element={<BlogPostPage />} />
                <Route path="about" element={<AboutPage />} />
                <Route path="faq" element={<FAQPage />} />
                <Route path="resend-download" element={<ResendDownloadPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Admin login (no layout) */}
              <Route path="admin/login" element={<AdminLoginPage />} />

              {/* Admin setup — protected: only existing admins can create new admins */}
              <Route
                path="admin/setup"
                element={
                  <AdminGuard>
                    <AdminSetupPage />
                  </AdminGuard>
                }
              />

              {/* Admin dashboard (protected) */}
              <Route
                path="admin"
                element={
                  <AdminGuard>
                    <AdminLayout />
                  </AdminGuard>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="products/:id" element={<AdminProductEditPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route path="blog" element={<AdminBlogPage />} />
                <Route path="blog/:id" element={<AdminBlogEditPage />} />
                <Route path="orders" element={<AdminOrdersPage />} />
                <Route path="customers" element={<AdminCustomersPage />} />
                <Route path="newsletter" element={<AdminNewsletterPage />} />
                <Route path="homepage" element={<AdminHomepagePage />} />
                <Route path="testimonials" element={<AdminTestimonialsPage />} />
                <Route path="faqs" element={<AdminFAQsPage />} />
                <Route path="banners" element={<AdminBannersPage />} />
                <Route path="analytics" element={<AdminAnalyticsPage />} />
              </Route>
            </Routes>
          </CartProvider>
        </ToastProvider>
      </AdminAuthProvider>
    </BrowserRouter>
  );
}
