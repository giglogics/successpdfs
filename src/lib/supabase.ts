import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  created_at: string;
};

export type Product = {
  id: string;
  title: string;
  slug: string;
  description: string;
  short_description: string;
  price: number;
  cover_image_url: string;
  file_url: string;
  category_id: string | null;
  featured: boolean;
  page_count: number;
  preview_excerpt: string;
  what_inside: string[];
  author_note: string;
  published: boolean;
  created_at: string;
  categories?: Category;
};

export type Order = {
  id: string;
  customer_email: string;
  product_id: string;
  stripe_payment_intent_id: string;
  stripe_session_id: string;
  amount_paid: number;
  status: string;
  download_token: string;
  token_expires_at: string;
  download_count: number;
  created_at: string;
};

export type BlogPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image_url: string;
  tags: string[];
  read_time_minutes: number;
  published: boolean;
  published_at: string;
  created_at: string;
};
