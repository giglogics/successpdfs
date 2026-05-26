/*
  # Admin CMS Tables Migration

  ## Overview
  Adds all tables needed for the visual admin dashboard and CMS functionality.

  ## New Tables

  ### admin_users
  - Tracks which Supabase auth users have admin access
  - `id` (uuid, FK -> auth.users)
  - `email` (text)
  - `created_at` (timestamptz)

  ### testimonials
  - Customer testimonials displayed on homepage
  - `id` (uuid, PK)
  - `name` (text) - customer name
  - `title` (text) - job title / description
  - `avatar_url` (text) - profile image URL
  - `content` (text) - testimonial text
  - `rating` (int) - star rating 1-5
  - `published` (boolean)
  - `sort_order` (int) - display order
  - `created_at` (timestamptz)

  ### faqs
  - Frequently asked questions
  - `id` (uuid, PK)
  - `question` (text)
  - `answer` (text)
  - `category` (text) - grouping label
  - `sort_order` (int)
  - `published` (boolean)
  - `created_at` (timestamptz)

  ### banners
  - Site-wide promotional banners
  - `id` (uuid, PK)
  - `title` (text)
  - `message` (text)
  - `link_url` (text)
  - `link_text` (text)
  - `bg_color` (text) - tailwind color class or hex
  - `active` (boolean)
  - `starts_at` (timestamptz)
  - `ends_at` (timestamptz)
  - `created_at` (timestamptz)

  ### homepage_sections
  - Editable content blocks for the homepage
  - `id` (uuid, PK)
  - `section_key` (text, unique) - e.g. 'hero', 'cta', 'about_strip'
  - `title` (text)
  - `subtitle` (text)
  - `body` (text)
  - `image_url` (text)
  - `button_text` (text)
  - `button_url` (text)
  - `extra` (jsonb) - any additional fields
  - `updated_at` (timestamptz)

  ### newsletter_campaigns
  - Tracks sent newsletter campaigns
  - `id` (uuid, PK)
  - `subject` (text)
  - `body` (text) - HTML email body
  - `sent_at` (timestamptz)
  - `recipient_count` (int)
  - `created_at` (timestamptz)

  ## Modified Tables
  - `products` - adds `sort_order` column
  - `blog_posts` - adds `author` column and `featured_image_alt` column
  - `newsletter_subscribers` - adds `name` and `unsubscribed_at` columns

  ## Security
  - All new tables have RLS enabled
  - Public tables (testimonials, faqs, banners, homepage_sections) readable by anon
  - Admin-only tables require authenticated user in admin_users table
  - newsletter_campaigns readable/writable only by admins
*/

-- ============================================================
-- ADMIN USERS
-- ============================================================
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read admin_users"
  ON admin_users FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

-- ============================================================
-- TESTIMONIALS
-- ============================================================
CREATE TABLE IF NOT EXISTS testimonials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  title text DEFAULT '',
  avatar_url text DEFAULT '',
  content text NOT NULL DEFAULT '',
  rating int DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  published boolean DEFAULT true,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published testimonials"
  ON testimonials FOR SELECT
  TO anon, authenticated
  USING (published = true);

CREATE POLICY "Admins can insert testimonials"
  ON testimonials FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can update testimonials"
  ON testimonials FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can delete testimonials"
  ON testimonials FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

-- ============================================================
-- FAQS
-- ============================================================
CREATE TABLE IF NOT EXISTS faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL DEFAULT '',
  answer text NOT NULL DEFAULT '',
  category text DEFAULT 'General',
  sort_order int DEFAULT 0,
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published faqs"
  ON faqs FOR SELECT
  TO anon, authenticated
  USING (published = true);

CREATE POLICY "Admins can insert faqs"
  ON faqs FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can update faqs"
  ON faqs FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can delete faqs"
  ON faqs FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

-- ============================================================
-- BANNERS
-- ============================================================
CREATE TABLE IF NOT EXISTS banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text DEFAULT '',
  message text NOT NULL DEFAULT '',
  link_url text DEFAULT '',
  link_text text DEFAULT '',
  bg_color text DEFAULT '#065f46',
  text_color text DEFAULT '#ffffff',
  active boolean DEFAULT false,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE banners ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active banners"
  ON banners FOR SELECT
  TO anon, authenticated
  USING (active = true);

CREATE POLICY "Admins can insert banners"
  ON banners FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can update banners"
  ON banners FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can delete banners"
  ON banners FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

-- ============================================================
-- HOMEPAGE SECTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS homepage_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key text UNIQUE NOT NULL,
  title text DEFAULT '',
  subtitle text DEFAULT '',
  body text DEFAULT '',
  image_url text DEFAULT '',
  button_text text DEFAULT '',
  button_url text DEFAULT '',
  extra jsonb DEFAULT '{}',
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE homepage_sections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view homepage sections"
  ON homepage_sections FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can insert homepage sections"
  ON homepage_sections FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can update homepage sections"
  ON homepage_sections FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can delete homepage sections"
  ON homepage_sections FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

-- ============================================================
-- NEWSLETTER CAMPAIGNS
-- ============================================================
CREATE TABLE IF NOT EXISTS newsletter_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject text NOT NULL DEFAULT '',
  body text NOT NULL DEFAULT '',
  sent_at timestamptz,
  recipient_count int DEFAULT 0,
  status text DEFAULT 'draft',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE newsletter_campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can select newsletter campaigns"
  ON newsletter_campaigns FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can insert newsletter campaigns"
  ON newsletter_campaigns FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can update newsletter campaigns"
  ON newsletter_campaigns FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can delete newsletter campaigns"
  ON newsletter_campaigns FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

-- ============================================================
-- UPDATE EXISTING TABLES: ADD MISSING COLUMNS
-- ============================================================

-- products: add sort_order
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'products' AND column_name = 'sort_order') THEN
    ALTER TABLE products ADD COLUMN sort_order int DEFAULT 0;
  END IF;
END $$;

-- blog_posts: add author and featured_image_alt
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'blog_posts' AND column_name = 'author') THEN
    ALTER TABLE blog_posts ADD COLUMN author text DEFAULT 'Admin';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'blog_posts' AND column_name = 'featured') THEN
    ALTER TABLE blog_posts ADD COLUMN featured boolean DEFAULT false;
  END IF;
END $$;

-- newsletter_subscribers: add name and unsubscribed_at
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'newsletter_subscribers' AND column_name = 'name') THEN
    ALTER TABLE newsletter_subscribers ADD COLUMN name text DEFAULT '';
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'newsletter_subscribers' AND column_name = 'unsubscribed_at') THEN
    ALTER TABLE newsletter_subscribers ADD COLUMN unsubscribed_at timestamptz;
  END IF;
END $$;

-- ============================================================
-- ADMIN RLS POLICIES FOR EXISTING TABLES
-- ============================================================

-- Allow admins to read ALL products (including unpublished)
CREATE POLICY "Admins can read all products"
  ON products FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

-- Allow admins full access to categories
CREATE POLICY "Admins can insert categories"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can update categories"
  ON categories FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can delete categories"
  ON categories FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

-- Allow admins full access to blog_posts (all, including unpublished)
CREATE POLICY "Admins can read all blog posts"
  ON blog_posts FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can insert blog posts"
  ON blog_posts FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can update blog posts"
  ON blog_posts FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can delete blog posts"
  ON blog_posts FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

-- Allow admins full access to orders
CREATE POLICY "Admins can read all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

-- Allow admins full access to newsletter_subscribers
CREATE POLICY "Admins can read newsletter subscribers"
  ON newsletter_subscribers FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can update newsletter subscribers"
  ON newsletter_subscribers FOR UPDATE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

CREATE POLICY "Admins can delete newsletter subscribers"
  ON newsletter_subscribers FOR DELETE
  TO authenticated
  USING (EXISTS (SELECT 1 FROM admin_users WHERE id = auth.uid()));

-- ============================================================
-- SEED: HOMEPAGE SECTIONS
-- ============================================================
INSERT INTO homepage_sections (section_key, title, subtitle, body, button_text, button_url, extra) VALUES
(
  'hero',
  'Unlock Your Potential With Expert-Crafted Guides',
  'Professional PDF ebooks and digital guides to help you master productivity, build wealth, grow your business, and become your best self.',
  '',
  'Browse All Guides',
  '/shop',
  '{"secondary_button_text": "See What''s Inside", "secondary_button_url": "/shop", "badge_text": "Instant Download • PDF Format"}'
),
(
  'cta_strip',
  'Ready to Level Up?',
  'Join thousands of professionals who have already transformed their results.',
  'Get instant access to all our guides — professionally written, immediately actionable.',
  'Start Learning Today',
  '/shop',
  '{}'
),
(
  'newsletter',
  'Get Free Insights Every Week',
  'Join 12,000+ readers getting actionable tips on productivity, business, and personal growth.',
  '',
  'Subscribe Free',
  '',
  '{"input_placeholder": "Enter your email address"}'
)
ON CONFLICT (section_key) DO NOTHING;

-- ============================================================
-- SEED: TESTIMONIALS
-- ============================================================
INSERT INTO testimonials (name, title, avatar_url, content, rating, published, sort_order) VALUES
(
  'Sarah K.',
  'Freelance Designer',
  'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100',
  'The Deep Work Blueprint completely changed how I approach my work. I went from struggling to focus for 30 minutes to consistently doing 3-hour deep work sessions. My output doubled within 3 weeks.',
  5, true, 1
),
(
  'Marcus T.',
  'Startup Founder',
  'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=100',
  'Zero to Profitable gave me the validation framework I needed. I had been sitting on my business idea for 2 years. After following the guide, I had my first paying customer within 6 weeks.',
  5, true, 2
),
(
  'Priya M.',
  'Marketing Manager',
  'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=100',
  'I bought Wealth Habits during a rough financial period. The automation strategies alone were worth 10x the price. I now save 28% of my income without even thinking about it.',
  5, true, 3
),
(
  'James L.',
  'Product Manager',
  'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=100',
  'Content That Converts transformed my LinkedIn presence. I went from 200 to 4,800 followers in 90 days using the content formats and calendar in the guide. Highly recommend.',
  5, true, 4
)
ON CONFLICT DO NOTHING;

-- ============================================================
-- SEED: FAQS
-- ============================================================
INSERT INTO faqs (question, answer, category, sort_order, published) VALUES
('What format are the guides in?', 'All guides are delivered as high-quality PDF files. They are optimized for both screen reading and printing. You can read them on any device — phone, tablet, laptop, or desktop.', 'Products', 1, true),
('How do I access my purchase after buying?', 'Immediately after payment, you will receive an email with a secure download link. The link is valid for 7 days and can be used up to 3 times. If you need to re-download, use our Resend Download page.', 'Orders & Delivery', 2, true),
('Can I get a refund?', 'We offer a 30-day satisfaction guarantee. If you are not happy with your purchase for any reason, contact us within 30 days for a full refund — no questions asked.', 'Refunds', 3, true),
('Are the guides suitable for beginners?', 'Yes. All guides are written in clear, practical language and assume no prior expertise. Each one includes step-by-step frameworks and templates you can use immediately.', 'Products', 4, true),
('Can I share the guides with others?', 'Each purchase is licensed for personal use only. If you want to share a guide, we ask that you purchase individual copies. Bulk pricing is available — contact us for details.', 'Licensing', 5, true),
('What payment methods do you accept?', 'We accept all major credit and debit cards (Visa, Mastercard, American Express) as well as Apple Pay and Google Pay through our Stripe-powered checkout.', 'Payments', 6, true),
('Is my payment information secure?', 'Yes. All payments are processed through Stripe, which is PCI-DSS Level 1 certified. We never store your card details on our servers.', 'Payments', 7, true),
('Do you offer bundle deals?', 'We occasionally offer bundles and seasonal discounts. Subscribe to our newsletter to be the first to know about special offers.', 'Products', 8, true)
ON CONFLICT DO NOTHING;

-- ============================================================
-- SEED: BANNERS
-- ============================================================
INSERT INTO banners (title, message, link_url, link_text, bg_color, text_color, active) VALUES
('Launch Offer', 'New guides now available! Use code LAUNCH20 for 20% off your first order.', '/shop', 'Shop Now', '#065f46', '#ffffff', false)
ON CONFLICT DO NOTHING;
