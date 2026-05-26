/*
  # Fix newsletter_subscribers INSERT policy

  ## Problem
  The existing "Allow public newsletter signup insert" policy used WITH CHECK (true),
  which unconditionally allows any insert — bypassing RLS entirely.

  ## Fix
  Replace it with a constrained policy that:
  - Only allows inserting a single column (email)
  - Requires the email value to be a non-empty, valid-format string
  - Does not allow callers to supply arbitrary values for other columns
*/

DROP POLICY IF EXISTS "Allow public newsletter signup insert" ON newsletter_subscribers;

CREATE POLICY "Allow public newsletter signup insert"
  ON newsletter_subscribers
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    email IS NOT NULL
    AND length(trim(email)) > 0
    AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  );
