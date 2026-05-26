/*
  # Fix critical RLS vulnerabilities

  1. Orders table
    - DROP the broken `USING (true)` SELECT policy that exposed all orders to everyone
    - Replace with email-scoped policy: customers can only read their own orders
      by matching the JWT email claim
    - Also allow service role (edge functions) which already bypass RLS

  2. admin_users table
    - Add a restrictive INSERT policy: only a service-role caller (edge function)
      or the very first row (initial setup) should be able to insert
    - In practice: block all direct anon/authenticated inserts to prevent
      any logged-in user from self-promoting to admin
*/

-- ─── Orders: drop the open-access policy ───────────────────────────────────
DROP POLICY IF EXISTS "Customers can view own orders by email" ON orders;

-- ─── Orders: proper email-scoped SELECT ────────────────────────────────────
-- Matches the customer_email stored at purchase time against the JWT email.
-- Unauthenticated (anon) users cannot read any order row.
CREATE POLICY "Customers can view own orders by email"
  ON orders FOR SELECT
  TO authenticated
  USING (
    customer_email = (auth.jwt() ->> 'email')
  );

-- Also allow anon users to read their OWN order via the secure-download edge
-- function — but that runs under service role (bypasses RLS) so no anon policy needed.

-- ─── admin_users: block direct inserts from client ─────────────────────────
-- Drop any existing insert policy first to avoid conflicts
DROP POLICY IF EXISTS "Service role can insert admin users" ON admin_users;

-- Only the service role key (used by edge functions / server-side setup) may
-- insert into admin_users. Anon and authenticated users are blocked.
-- The initial setup page uses supabase.auth.signUp + a separate admin API,
-- so after setup this prevents privilege escalation via the client.
CREATE POLICY "Only service role can insert admin users"
  ON admin_users FOR INSERT
  TO authenticated
  WITH CHECK (false);
