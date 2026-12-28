-- Cache stable Supabase auth context per statement in RLS policy expressions.
-- This changes only evaluation strategy; it preserves the existing authorization predicates.

DO $$
DECLARE
  p record;
  v_using text;
  v_check text;
  v_statement text;
BEGIN
  FOR p IN
    SELECT schemaname, tablename, policyname, qual, with_check
    FROM pg_policies
    WHERE schemaname = 'public'
      AND (
        (
          qual ~* 'auth\.(uid|jwt)\s*\(\s*\)'
          AND qual !~* 'select[[:space:]]*\(?[[:space:]]*auth\.(uid|jwt)[[:space:]]*\('
        )
        OR
        (
          with_check ~* 'auth\.(uid|jwt)\s*\(\s*\)'
          AND with_check !~* 'select[[:space:]]*\(?[[:space:]]*auth\.(uid|jwt)[[:space:]]*\('
        )
      )
  LOOP
    v_using := p.qual;
    v_check := p.with_check;

    IF v_using IS NOT NULL THEN
      v_using := regexp_replace(v_using, 'auth\.uid\s*\(\s*\)', '(select auth.uid())', 'gi');
      v_using := regexp_replace(v_using, 'auth\.jwt\s*\(\s*\)', '(select auth.jwt())', 'gi');
    END IF;

    IF v_check IS NOT NULL THEN
      v_check := regexp_replace(v_check, 'auth\.uid\s*\(\s*\)', '(select auth.uid())', 'gi');
      v_check := regexp_replace(v_check, 'auth\.jwt\s*\(\s*\)', '(select auth.jwt())', 'gi');
    END IF;

    v_statement := format('ALTER POLICY %I ON %I.%I', p.policyname, p.schemaname, p.tablename);
    IF v_using IS NOT NULL THEN
      v_statement := v_statement || format(' USING (%s)', v_using);
    END IF;
    IF v_check IS NOT NULL THEN
      v_statement := v_statement || format(' WITH CHECK (%s)', v_check);
    END IF;

    EXECUTE v_statement;
  END LOOP;
END
$$;
