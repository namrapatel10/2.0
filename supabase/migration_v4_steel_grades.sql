-- =========================================================
-- MIGRATION V4: STEEL GRADES MASTER TABLE
-- =========================================================

CREATE TABLE IF NOT EXISTS public.steel_grades (
  grade_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grade_name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.steel_grades ENABLE ROW LEVEL SECURITY;

-- Allow public access policy
CREATE POLICY "Allow public full access to steel_grades" 
ON public.steel_grades FOR ALL USING (true);

-- Insert Default Master Steel Grades
INSERT INTO public.steel_grades (grade_id, grade_name, description) VALUES
('50000000-0000-0000-0000-000000000001', 'SAE 1008', 'Low Carbon Commercial Quality Wire Rod'),
('50000000-0000-0000-0000-000000000002', 'HC 80B', 'High Carbon Steel Wire Rod'),
('50000000-0000-0000-0000-000000000003', 'CHQ 10B21', 'Cold Heading Quality Boron Steel'),
('50000000-0000-0000-0000-000000000004', 'EN 8', 'Medium Carbon Steel'),
('50000000-0000-0000-0000-000000000005', 'SAE 1018', 'Mild Steel Wire Rod')
ON CONFLICT (grade_name) DO NOTHING;
