-- ============================================================================
-- PRAGALBH OVERSEAS ERP — COMPLETE UNIFIED SUPABASE DATABASE SCHEMA
-- Copy and run this entire script in Supabase > SQL Editor on any new project.
-- ============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 2. DROP EXISTING TABLES IF RE-INITIALIZING (SAFE CLEANUP)
-- ============================================================================
DROP TABLE IF EXISTS public.audit_logs CASCADE;
DROP TABLE IF EXISTS public.movements CASCADE;
DROP TABLE IF EXISTS public.purchases CASCADE;
DROP TABLE IF EXISTS public.steel_grades CASCADE;
DROP TABLE IF EXISTS public.companies CASCADE;

-- ============================================================================
-- 3. CREATE TABLES
-- ============================================================================

-- A. Master Companies Table
CREATE TABLE public.companies (
  company_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name VARCHAR(255) NOT NULL UNIQUE,
  company_type VARCHAR(50) NOT NULL CHECK (company_type IN ('Supplier', 'Annealing', 'Wire Draw')),
  contact_person VARCHAR(255),
  phone VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- B. Master Steel Grades Table
CREATE TABLE public.steel_grades (
  grade_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grade_name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- C. Purchases Invoices Table
CREATE TABLE public.purchases (
  purchase_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_date DATE NOT NULL DEFAULT CURRENT_DATE,
  supplier_id UUID NOT NULL REFERENCES public.companies(company_id) ON DELETE RESTRICT,
  invoice_number VARCHAR(100) NOT NULL UNIQUE,
  grade VARCHAR(100) NOT NULL,
  input_diameter NUMERIC(6, 2) NOT NULL CHECK (input_diameter > 0),
  output_diameter NUMERIC(6, 2) CHECK (output_diameter > 0),
  purchased_weight NUMERIC(12, 2) NOT NULL CHECK (purchased_weight > 0),
  cost NUMERIC(14, 2) NOT NULL DEFAULT 0,
  annealing_required BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(50) NOT NULL DEFAULT 'Open' CHECK (status IN ('Open', 'In Transit', 'Completed')),
  final_loss_kg NUMERIC(12, 2) DEFAULT 0,
  final_loss_percent NUMERIC(6, 2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- D. Material Movement Ledger Table
CREATE TABLE public.movements (
  movement_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id UUID NOT NULL REFERENCES public.purchases(purchase_id) ON DELETE CASCADE,
  from_location VARCHAR(50) NOT NULL CHECK (from_location IN ('Supplier', 'Annealing', 'Wire Draw', 'Factory')),
  to_location VARCHAR(50) NOT NULL CHECK (to_location IN ('Supplier', 'Annealing', 'Wire Draw', 'Factory')),
  company_id UUID NOT NULL REFERENCES public.companies(company_id) ON DELETE RESTRICT,
  movement_type VARCHAR(50) NOT NULL DEFAULT 'Dispatch' CHECK (movement_type IN ('Dispatch', 'Receipt', 'Processing')),
  weight NUMERIC(12, 2) NOT NULL CHECK (weight > 0),
  received_weight NUMERIC(12, 2) CHECK (received_weight >= 0),
  output_diameter NUMERIC(6, 2) CHECK (output_diameter > 0),
  loss_weight NUMERIC(12, 2) DEFAULT 0,
  loss_percent NUMERIC(6, 2) DEFAULT 0,
  movement_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status VARCHAR(50) NOT NULL DEFAULT 'Received' CHECK (status IN ('Pending', 'In Process', 'Completed', 'Dispatched', 'Received', 'In Processing')),
  remarks TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- E. Audit Logs Table
CREATE TABLE public.audit_logs (
  log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor VARCHAR(255) NOT NULL DEFAULT 'Factory Operator / Manager',
  action VARCHAR(100) NOT NULL,
  table_name VARCHAR(100) NOT NULL,
  record_id VARCHAR(255),
  old_value JSONB,
  new_value JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 4. PERFORMANCE INDEXES
-- ============================================================================
CREATE INDEX idx_purchases_supplier_id ON public.purchases(supplier_id);
CREATE INDEX idx_purchases_invoice_number ON public.purchases(invoice_number);
CREATE INDEX idx_purchases_status ON public.purchases(status);

CREATE INDEX idx_movements_purchase_id ON public.movements(purchase_id);
CREATE INDEX idx_movements_company_id ON public.movements(company_id);
CREATE INDEX idx_movements_to_location ON public.movements(to_location);
CREATE INDEX idx_movements_from_location ON public.movements(from_location);

CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- ============================================================================
-- 5. GRANT PERMISSIONS & ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Grant full access to anon and authenticated API roles
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, postgres, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, postgres, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated, postgres, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, postgres, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, postgres, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO anon, authenticated, postgres, service_role;

-- Enable RLS & Open Policies
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.steel_grades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public Access Companies" ON public.companies FOR ALL TO public USING (true) WITH CHECK (true);
CREATE POLICY "Public Access Steel Grades" ON public.steel_grades FOR ALL TO public USING (true) WITH CHECK (true);
CREATE POLICY "Public Access Purchases" ON public.purchases FOR ALL TO public USING (true) WITH CHECK (true);
CREATE POLICY "Public Access Movements" ON public.movements FOR ALL TO public USING (true) WITH CHECK (true);
CREATE POLICY "Public Access Audit Logs" ON public.audit_logs FOR ALL TO public USING (true) WITH CHECK (true);

-- ============================================================================
-- 6. INITIAL SEED DATA (DEFAULT MASTER DATA)
-- ============================================================================

-- Initial Master Companies
INSERT INTO public.companies (company_id, company_name, company_type, contact_person, phone) VALUES
('10000000-0000-0000-0000-000000000001', 'Tata Steel Long Products', 'Supplier', 'Anil Kumar', '+91 98765 43210'),
('10000000-0000-0000-0000-000000000002', 'JSW Steel Coils Division', 'Supplier', 'Suresh Patel', '+91 98234 56789'),
('10000000-0000-0000-0000-000000000003', 'Apex Thermal Annealers Pvt Ltd', 'Annealing', 'Rajesh Mehta', '+91 97123 45678'),
('10000000-0000-0000-0000-000000000004', 'Precision Heat Treatment Works', 'Annealing', 'Vikram Singh', '+91 96012 34567'),
('10000000-0000-0000-0000-000000000005', 'Metro Wire Drawing Industries', 'Wire Draw', 'Dharmesh Desai', '+91 95890 12345'),
('10000000-0000-0000-0000-000000000006', 'National Fastener Wire Processing', 'Wire Draw', 'Ramesh Shah', '+91 91234 56789')
ON CONFLICT (company_name) DO NOTHING;

-- Initial Master Steel Grades
INSERT INTO public.steel_grades (grade_id, grade_name, description) VALUES
('50000000-0000-0000-0000-000000000001', 'SAE 1008', 'Low Carbon Commercial Quality Wire Rod'),
('50000000-0000-0000-0000-000000000002', 'HC 80B', 'High Carbon Steel Wire Rod'),
('50000000-0000-0000-0000-000000000003', 'CHQ 10B21', 'Cold Heading Quality Boron Steel'),
('50000000-0000-0000-0000-000000000004', 'EN 8', 'Medium Carbon Steel'),
('50000000-0000-0000-0000-000000000005', 'SAE 1018', 'Mild Steel Wire Rod')
ON CONFLICT (grade_name) DO NOTHING;
