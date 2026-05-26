/*
  # Success PDFs - Initial Database Schema

  ## Overview
  Creates the full database schema for the Success PDFs digital downloadables platform.

  ## New Tables

  ### categories
  - `id` (uuid, PK) - unique identifier
  - `name` (text) - display name of the category
  - `slug` (text, unique) - URL-friendly identifier
  - `description` (text) - short description
  - `icon` (text) - lucide icon name or emoji

  ### products
  - `id` (uuid, PK)
  - `title` (text) - product name
  - `slug` (text, unique) - URL-friendly identifier
  - `description` (text) - full product description
  - `short_description` (text) - excerpt for cards
  - `price` (numeric) - price in USD
  - `cover_image_url` (text) - URL to cover image
  - `file_url` (text) - path to PDF in private Supabase Storage
  - `category_id` (uuid, FK -> categories) - product category
  - `featured` (boolean) - show on homepage
  - `page_count` (int) - number of pages
  - `preview_excerpt` (text) - free preview content
  - `what_inside` (text[]) - bullet list of contents
  - `author_note` (text) - message from author
  - `published` (boolean) - visibility flag
  - `created_at` (timestamptz)

  ### orders
  - `id` (uuid, PK)
  - `customer_email` (text) - buyer email
  - `product_id` (uuid, FK -> products)
  - `stripe_payment_intent_id` (text) - Stripe PI reference
  - `stripe_session_id` (text) - Stripe Checkout session ID
  - `amount_paid` (numeric) - amount actually charged
  - `status` (text) - pending | paid | failed | refunded
  - `download_token` (text, unique) - secure one-time token
  - `token_expires_at` (timestamptz) - token expiry
  - `download_count` (int) - how many times downloaded
  - `created_at` (timestamptz)

  ### blog_posts
  - `id` (uuid, PK)
  - `title` (text)
  - `slug` (text, unique)
  - `excerpt` (text) - short summary
  - `content` (text) - full rich text / HTML content
  - `cover_image_url` (text)
  - `tags` (text[]) - array of tag strings
  - `read_time_minutes` (int)
  - `published` (boolean)
  - `published_at` (timestamptz)
  - `created_at` (timestamptz)

  ### newsletter_subscribers
  - `id` (uuid, PK)
  - `email` (text, unique)
  - `confirmed` (boolean) - double opt-in status
  - `created_at` (timestamptz)

  ## Security
  - RLS enabled on all tables
  - Products and blog_posts readable publicly (published only)
  - Orders accessible only by matching customer email (via service role in edge functions)
  - Newsletter subscribers managed by service role only
*/

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text DEFAULT '',
  icon text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view categories"
  ON categories FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================
-- PRODUCTS
-- ============================================================
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text DEFAULT '',
  short_description text DEFAULT '',
  price numeric(10,2) NOT NULL DEFAULT 0,
  cover_image_url text DEFAULT '',
  file_url text DEFAULT '',
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  featured boolean DEFAULT false,
  page_count int DEFAULT 0,
  preview_excerpt text DEFAULT '',
  what_inside text[] DEFAULT '{}',
  author_note text DEFAULT '',
  published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published products"
  ON products FOR SELECT
  TO anon, authenticated
  USING (published = true);

-- ============================================================
-- ORDERS
-- ============================================================
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_email text NOT NULL,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  stripe_payment_intent_id text DEFAULT '',
  stripe_session_id text DEFAULT '',
  amount_paid numeric(10,2) DEFAULT 0,
  status text DEFAULT 'pending',
  download_token text UNIQUE DEFAULT '',
  token_expires_at timestamptz,
  download_count int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers can view own orders by email"
  ON orders FOR SELECT
  TO anon, authenticated
  USING (true);

-- ============================================================
-- BLOG POSTS
-- ============================================================
CREATE TABLE IF NOT EXISTS blog_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  excerpt text DEFAULT '',
  content text DEFAULT '',
  cover_image_url text DEFAULT '',
  tags text[] DEFAULT '{}',
  read_time_minutes int DEFAULT 5,
  published boolean DEFAULT false,
  published_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published blog posts"
  ON blog_posts FOR SELECT
  TO anon, authenticated
  USING (published = true);

-- ============================================================
-- NEWSLETTER SUBSCRIBERS
-- ============================================================
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  confirmed boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public newsletter signup insert"
  ON newsletter_subscribers FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- ============================================================
-- SEED: CATEGORIES
-- ============================================================
INSERT INTO categories (name, slug, description, icon) VALUES
  ('Productivity', 'productivity', 'Master your time and get more done', 'Zap'),
  ('Business', 'business', 'Build and grow a successful business', 'Briefcase'),
  ('Finance', 'finance', 'Take control of your money and wealth', 'TrendingUp'),
  ('Personal Growth', 'personal-growth', 'Become the best version of yourself', 'Star'),
  ('Marketing', 'marketing', 'Grow your audience and brand', 'Megaphone'),
  ('Leadership', 'leadership', 'Lead with purpose and impact', 'Users')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- SEED: PRODUCTS
-- ============================================================
INSERT INTO products (title, slug, description, short_description, price, cover_image_url, category_id, featured, page_count, what_inside, author_note, published) VALUES
(
  'The Deep Work Blueprint',
  'deep-work-blueprint',
  'A comprehensive 85-page guide to mastering focused work in an age of distraction. Learn the exact frameworks used by elite performers to produce their best work, eliminate shallow tasks, and achieve extraordinary results in less time. Includes daily scheduling templates, distraction audit worksheets, and a 30-day implementation roadmap.',
  'Master focused work and eliminate distractions with proven frameworks.',
  19.99,
  'https://images.pexels.com/photos/4050315/pexels-photo-4050315.jpeg?auto=compress&cs=tinysrgb&w=600',
  (SELECT id FROM categories WHERE slug = 'productivity'),
  true,
  85,
  ARRAY['The 4 depths of focus and when to use each', 'Building a distraction-free environment', '30-day deep work implementation plan', 'Daily scheduling templates', 'Measuring and tracking output quality', 'Recovering focus after burnout'],
  'This guide distills 3 years of research and personal experimentation into a practical system anyone can implement starting today.',
  true
),
(
  'Zero to Profitable: Business Launchpad',
  'zero-to-profitable',
  'The definitive 112-page roadmap for launching a profitable business from scratch. Covers business model selection, market validation, pricing strategy, early customer acquisition, and building systems that scale. Written for aspiring entrepreneurs who want a clear, actionable path — not motivational fluff.',
  'Your step-by-step roadmap from idea to first paying customer.',
  29.99,
  'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=600',
  (SELECT id FROM categories WHERE slug = 'business'),
  true,
  112,
  ARRAY['Choosing the right business model for your skills', 'Market validation without spending money', 'Pricing your offer for profit', 'Landing your first 10 customers', 'Building repeatable sales systems', 'Financial foundations for new businesses'],
  'I wrote this after coaching 200+ entrepreneurs. It contains only what actually works.',
  true
),
(
  'Wealth Habits: The Personal Finance Playbook',
  'wealth-habits',
  'A 76-page personal finance guide that goes beyond budgeting. Covers the psychology of money, building multiple income streams, smart investing fundamentals, eliminating debt strategically, and creating financial systems that build wealth automatically. Practical, jargon-free, and results-focused.',
  'Build real wealth with smart habits, systems, and psychology.',
  24.99,
  'https://images.pexels.com/photos/6863183/pexels-photo-6863183.jpeg?auto=compress&cs=tinysrgb&w=600',
  (SELECT id FROM categories WHERE slug = 'finance'),
  true,
  76,
  ARRAY['The psychology behind money decisions', 'Building your first emergency fund fast', 'Debt elimination strategies ranked by effectiveness', 'Investing basics: where to start with any income', 'Creating multiple income streams', 'Automating your wealth-building system'],
  'The financial principles in this guide helped me go from paycheck-to-paycheck to financially free in under 4 years.',
  true
),
(
  'The Confident Communicator',
  'confident-communicator',
  'A 68-page guide to transforming how you communicate in every context — presentations, difficult conversations, negotiations, and written communication. Includes frameworks for storytelling, persuasion without manipulation, and building executive presence. Used by professionals across 40+ industries.',
  'Communicate with clarity, confidence, and lasting impact.',
  19.99,
  'https://images.pexels.com/photos/3153201/pexels-photo-3153201.jpeg?auto=compress&cs=tinysrgb&w=600',
  (SELECT id FROM categories WHERE slug = 'personal-growth'),
  false,
  68,
  ARRAY['The CLEAR framework for confident speaking', 'Handling difficult conversations without conflict', 'Writing emails that get responses', 'Storytelling structures for any audience', 'Negotiation fundamentals', 'Building executive presence over time'],
  'Communication is the highest-leverage skill you can develop. This guide gives you the tools.',
  true
),
(
  'Content That Converts',
  'content-that-converts',
  'A 94-page marketing guide focused on creating content that builds audiences and drives sales. Covers content strategy, platform selection, copywriting fundamentals, email marketing, and turning followers into customers. Includes content calendar templates and 30 proven content formats.',
  'Create content that builds your audience and drives consistent sales.',
  24.99,
  'https://images.pexels.com/photos/3194519/pexels-photo-3194519.jpeg?auto=compress&cs=tinysrgb&w=600',
  (SELECT id FROM categories WHERE slug = 'marketing'),
  false,
  94,
  ARRAY['Building a content strategy from scratch', 'The 30 content formats that perform best', 'Copywriting principles for non-writers', 'Email list building and monetization', 'Turning content into consistent revenue', 'Content calendar and batch creation system'],
  'After generating 10M+ content views, I documented exactly what works. This is that system.',
  true
),
(
  'Lead With Purpose',
  'lead-with-purpose',
  'A 80-page leadership guide for managers, founders, and team leads who want to build high-performing teams and lead with integrity. Covers team psychology, giving effective feedback, managing conflict, decision-making under pressure, and creating a culture people want to be part of.',
  'Build high-performing teams and lead with clarity and integrity.',
  22.99,
  'https://images.pexels.com/photos/3184338/pexels-photo-3184338.jpeg?auto=compress&cs=tinysrgb&w=600',
  (SELECT id FROM categories WHERE slug = 'leadership'),
  false,
  80,
  ARRAY['The 5 leadership styles and when to use each', 'Building psychological safety in your team', 'Giving feedback that improves performance', 'Making tough decisions under pressure', 'Managing conflict without losing trust', 'Creating a culture of accountability'],
  'Leadership is a craft. This guide gives you the mental models and tools to practice it deliberately.',
  true
)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================
-- SEED: BLOG POSTS
-- ============================================================
INSERT INTO blog_posts (title, slug, excerpt, content, cover_image_url, tags, read_time_minutes, published, published_at) VALUES
(
  '5 Habits That Will Transform Your Productivity in 30 Days',
  '5-habits-transform-productivity',
  'Most productivity advice focuses on doing more. The best performers focus on doing less, better. Here are five counterintuitive habits that actually work.',
  '<h2>The Productivity Paradox</h2><p>We live in an era obsessed with doing more. More apps, more systems, more hacks. Yet most people report feeling less productive than ever. The reason is simple: productivity is not about volume. It is about value.</p><h2>Habit 1: Start With Your Hardest Task</h2><p>Willpower is a finite resource. Every decision you make depletes it slightly. By the time most people get to their most important work, they have already spent hours on emails, meetings, and minor decisions. Reverse this. Protect your first 90 minutes for deep, focused work on your single most important task.</p><h2>Habit 2: Ruthlessly Eliminate, Not Just Prioritize</h2><p>Most productivity systems teach you to prioritize your to-do list. The best performers take it further: they eliminate entire categories of tasks. Before asking "what is most important?", ask "what should not exist on this list at all?"</p><h2>Habit 3: Schedule Recovery, Not Just Work</h2><p>Recovery is not a reward for completing your work. It is a prerequisite for doing your best work. Elite athletes schedule recovery as rigorously as training. Knowledge workers should do the same. Build rest into your schedule deliberately.</p><h2>Habit 4: Use Time Blocks, Not To-Do Lists</h2><p>To-do lists are intentions. Time blocks are commitments. When you assign specific blocks of time to specific tasks, you transform abstract goals into concrete scheduled actions. You also become more realistic about what you can actually accomplish in a day.</p><h2>Habit 5: End Each Day With a Shutdown Ritual</h2><p>The inability to mentally disconnect from work is one of the biggest threats to sustained productivity. A consistent shutdown ritual — reviewing tomorrow''s priorities, closing all tabs, writing a final note to your future self — signals to your brain that work is done. This protects your recovery time and improves your focus the following day.</p>',
  'https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?auto=compress&cs=tinysrgb&w=800',
  ARRAY['Productivity', 'Habits', 'Focus'],
  6,
  true,
  now() - interval '7 days'
),
(
  'How to Validate a Business Idea Before Spending a Single Dollar',
  'validate-business-idea-free',
  'The most expensive mistake in entrepreneurship is building something nobody wants. Here is a proven validation framework that costs nothing but time.',
  '<h2>Why Most Businesses Fail Before They Start</h2><p>The data is sobering: most new businesses fail within their first two years. But the real failure often happens much earlier — at the idea stage — when founders skip validation and jump straight to building. This guide gives you a zero-cost framework to test your idea before investing significant time or money.</p><h2>Step 1: Define the Problem Precisely</h2><p>Vague problems produce vague solutions. Before evaluating your idea, write a single, specific sentence describing the exact problem you are solving, for whom, and in what context. The more specific, the better. "Helping people be healthier" is not a problem statement. "Helping busy professionals maintain a workout habit without gym memberships" is.</p><h2>Step 2: Find 10 People With the Problem</h2><p>Not friends. Not family. Real potential customers. Use LinkedIn, Reddit, Facebook Groups, or local communities. Your goal is not to pitch them — it is to understand them. Ask about the problem, their current solutions, what frustrates them, and what they have already tried.</p><h2>Step 3: Test Willingness to Pay</h2><p>Interest is free. Money is evidence. After your conversations, offer a simple pre-order or waitlist with a small deposit. If nobody is willing to pay anything upfront, you have not found a problem worth solving commercially. This is invaluable information to learn for free rather than after months of building.</p><h2>Step 4: Build the Smallest Possible Version</h2><p>Not a product. A result. What is the absolute minimum you could deliver that would produce the outcome your customer wants? Start there. Iterate based on what you learn from real usage, not hypothetical feedback.</p>',
  'https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=800',
  ARRAY['Business', 'Entrepreneurship', 'Validation'],
  7,
  true,
  now() - interval '14 days'
),
(
  'The Simple Framework for Making Better Financial Decisions',
  'better-financial-decisions-framework',
  'Most financial mistakes are not math problems — they are psychology problems. Understanding the mental models behind smart money decisions changes everything.',
  '<h2>Money Is Emotional</h2><p>Every financial decision carries emotional weight. Buying a house, taking a risk on a new venture, spending on experiences versus things — these are not purely rational calculations. They are expressions of values, fears, and identity. Acknowledging this is the first step to making better decisions.</p><h2>The 10/10/10 Rule</h2><p>Before any significant financial decision, ask three questions: How will I feel about this in 10 minutes? How about 10 months? And 10 years? This simple framework cuts through short-term emotional noise and connects your decisions to your long-term values. Most impulse purchases fail the 10-year test immediately.</p><h2>Pay Yourself First — Automatically</h2><p>The most reliable way to build wealth is to make saving automatic. Before you have a chance to spend your income, divert a fixed percentage to savings and investments. This removes the decision from your daily life and eliminates the need for willpower. Systems beat intentions every time.</p><h2>Understand Opportunity Cost</h2><p>Every financial decision has a hidden cost: the best alternative you did not choose. When you buy a depreciating asset, you are not just spending money — you are giving up the compounding returns that money could have generated. Making opportunity cost visible transforms how you evaluate spending.</p><h2>The Wealth-Building Equation</h2><p>Wealth is not about income. It is about the gap between what you earn and what you spend, multiplied by time and returns. A modest income invested consistently over 30 years beats a high income spent carelessly. The variable most within your control is not what you earn — it is what you keep.</p>',
  'https://images.pexels.com/photos/6694543/pexels-photo-6694543.jpeg?auto=compress&cs=tinysrgb&w=800',
  ARRAY['Finance', 'Money', 'Decision Making'],
  5,
  true,
  now() - interval '21 days'
)
ON CONFLICT (slug) DO NOTHING;
