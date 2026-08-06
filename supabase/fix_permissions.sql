-- ============================================================================
-- FIX SUPABASE 42501 PERMISSION DENIED ERROR (RUN IN SUPABASE SQL EDITOR)
-- ============================================================================

-- 1. Grant table, sequence & function permissions to anon & authenticated roles
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, postgres, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, postgres, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, postgres, service_role;

-- Default future privileges for new tables created later
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, postgres, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, postgres, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, postgres, service_role;

-- 2. Enable Row Level Security & Create Open Access Policies for all ERP tables
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.steel_grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public Access Companies" ON public.companies;
DROP POLICY IF EXISTS "Public Access Steel Grades" ON public.steel_grades;
DROP POLICY IF EXISTS "Public Access Purchases" ON public.purchases;
DROP POLICY IF EXISTS "Public Access Movements" ON public.movements;
DROP POLICY IF EXISTS "Public Access Audit Logs" ON public.audit_logs;

CREATE POLICY "Public Access Companies" ON public.companies FOR ALL TO public USING (true) WITH CHECK (true);
CREATE POLICY "Public Access Steel Grades" ON public.steel_grades FOR ALL TO public USING (true) WITH CHECK (true);
CREATE POLICY "Public Access Purchases" ON public.purchases FOR ALL TO public USING (true) WITH CHECK (true);
CREATE POLICY "Public Access Movements" ON public.movements FOR ALL TO public USING (true) WITH CHECK (true);
CREATE POLICY "Public Access Audit Logs" ON public.audit_logs FOR ALL TO public USING (true) WITH CHECK (true);
