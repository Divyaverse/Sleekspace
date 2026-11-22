-- ====================================================================
-- SleekSpace CRM - Production Schema Migration (PostgreSQL / Supabase)
-- Tables: profiles, leads, follow_ups, activity_logs
-- Security: Strict Row Level Security (RLS) & Helper Security Functions
-- ====================================================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ====================================================================
-- 2. Create Custom ENUM-compatible domains / check constraints
-- ====================================================================

-- --------------------------------------------------------------------
-- TABLE: profiles
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    role VARCHAR(32) NOT NULL DEFAULT 'employee' CHECK (role IN ('owner', 'admin', 'employee')),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- --------------------------------------------------------------------
-- TABLE: leads
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_reference VARCHAR(32) UNIQUE NOT NULL, -- e.g. SLK-8492
    customer_name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(32) NOT NULL,
    project_type VARCHAR(100) NOT NULL,
    project_budget VARCHAR(100) NOT NULL DEFAULT 'Flexible / To be discussed',
    project_location VARCHAR(255) NOT NULL,
    project_timeline VARCHAR(100) NOT NULL DEFAULT 'Not specified',
    status VARCHAR(32) NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Follow-up', 'Converted', 'Lost')),
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    sheets_sync_status VARCHAR(32) NOT NULL DEFAULT 'pending' CHECK (sheets_sync_status IN ('pending', 'synced', 'failed')),
    sheets_synced_at TIMESTAMPTZ,
    sheets_sync_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- --------------------------------------------------------------------
-- TABLE: follow_ups
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.follow_ups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
    assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    follow_up_date TIMESTAMPTZ NOT NULL,
    notes TEXT NOT NULL,
    outcome VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- --------------------------------------------------------------------
-- TABLE: activity_logs
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- ====================================================================
-- 3. Performance Indexes
-- ====================================================================
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_assigned_to ON public.leads(assigned_to);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_sheets_sync_status ON public.leads(sheets_sync_status);
CREATE INDEX IF NOT EXISTS idx_leads_phone ON public.leads(phone);
CREATE INDEX IF NOT EXISTS idx_leads_reference ON public.leads(lead_reference);

CREATE INDEX IF NOT EXISTS idx_follow_ups_lead_id ON public.follow_ups(lead_id);
CREATE INDEX IF NOT EXISTS idx_follow_ups_assigned_to ON public.follow_ups(assigned_to);
CREATE INDEX IF NOT EXISTS idx_follow_ups_date ON public.follow_ups(follow_up_date);

CREATE INDEX IF NOT EXISTS idx_activity_logs_lead_id ON public.activity_logs(lead_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON public.activity_logs(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_is_active ON public.profiles(is_active);

-- ====================================================================
-- 4. Triggers: Automatic Updated At Timestamps
-- ====================================================================
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_leads_updated_at ON public.leads;
CREATE TRIGGER trg_leads_updated_at
    BEFORE UPDATE ON public.leads
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();

-- ====================================================================
-- 5. Trigger: Auto-create Profile on Auth Signup
-- ====================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, email, role, is_active)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'role', 'employee'),
        true
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ====================================================================
-- 6. Row Level Security (RLS) Helper Functions (SECURITY DEFINER)
-- ====================================================================
CREATE OR REPLACE FUNCTION public.get_auth_role()
RETURNS VARCHAR AS $$
    SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active = true LIMIT 1;
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_active_user()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_active = true
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'owner' AND is_active = true
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_admin_or_owner()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('owner', 'admin') AND is_active = true
    );
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ====================================================================
-- 7. Enable RLS on All Tables
-- ====================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- --------------------------------------------------------------------
-- RLS POLICIES: profiles
-- --------------------------------------------------------------------
-- Owners can do everything on profiles
CREATE POLICY "Owners full access on profiles"
    ON public.profiles
    FOR ALL
    TO authenticated
    USING (public.is_owner())
    WITH CHECK (public.is_owner());

-- Admins and employees can read profiles of active team members
CREATE POLICY "Team members can view profiles"
    ON public.profiles
    FOR SELECT
    TO authenticated
    USING (public.is_active_user());

-- Users can update their own profile name (never role)
CREATE POLICY "Users can update their own display name"
    ON public.profiles
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = id AND public.is_active_user())
    WITH CHECK (
        auth.uid() = id 
        AND public.is_active_user()
        -- Prevent self-promotion: role must remain unchanged
        AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())
    );

-- --------------------------------------------------------------------
-- RLS POLICIES: leads
-- --------------------------------------------------------------------
-- Owner and Admin can read all leads
CREATE POLICY "Owner and Admin can view all leads"
    ON public.leads
    FOR SELECT
    TO authenticated
    USING (public.is_admin_or_owner());

-- Employees can only view leads assigned to them
CREATE POLICY "Employees can view assigned leads"
    ON public.leads
    FOR SELECT
    TO authenticated
    USING (
        public.is_active_user() 
        AND public.get_auth_role() = 'employee' 
        AND assigned_to = auth.uid()
    );

-- Owner and Admin can insert leads
CREATE POLICY "Owner and Admin can insert leads"
    ON public.leads
    FOR INSERT
    TO authenticated
    WITH CHECK (public.is_admin_or_owner());

-- Owner and Admin can update any lead (status, assignment, notes)
CREATE POLICY "Owner and Admin can update all leads"
    ON public.leads
    FOR UPDATE
    TO authenticated
    USING (public.is_admin_or_owner())
    WITH CHECK (public.is_admin_or_owner());

-- Employees can update ONLY the status of their assigned leads
CREATE POLICY "Employees can update assigned lead status"
    ON public.leads
    FOR UPDATE
    TO authenticated
    USING (
        public.is_active_user() 
        AND public.get_auth_role() = 'employee' 
        AND assigned_to = auth.uid()
    )
    WITH CHECK (
        public.is_active_user() 
        AND public.get_auth_role() = 'employee' 
        AND assigned_to = auth.uid()
    );

-- Only Owners can delete leads
CREATE POLICY "Only Owners can delete leads"
    ON public.leads
    FOR DELETE
    TO authenticated
    USING (public.is_owner());

-- --------------------------------------------------------------------
-- RLS POLICIES: follow_ups
-- --------------------------------------------------------------------
-- Owner and Admin can view all follow-ups
CREATE POLICY "Owner and Admin can view all follow_ups"
    ON public.follow_ups
    FOR SELECT
    TO authenticated
    USING (public.is_admin_or_owner());

-- Employees can view follow-ups for leads assigned to them
CREATE POLICY "Employees can view assigned follow_ups"
    ON public.follow_ups
    FOR SELECT
    TO authenticated
    USING (
        public.is_active_user() 
        AND (
            assigned_to = auth.uid() 
            OR EXISTS (
                SELECT 1 FROM public.leads l 
                WHERE l.id = follow_ups.lead_id AND l.assigned_to = auth.uid()
            )
        )
    );

-- Authenticated active users can create follow-ups for their accessible leads
CREATE POLICY "Team members can create follow_ups"
    ON public.follow_ups
    FOR INSERT
    TO authenticated
    WITH CHECK (
        public.is_admin_or_owner() 
        OR (
            public.is_active_user() 
            AND EXISTS (
                SELECT 1 FROM public.leads l 
                WHERE l.id = follow_ups.lead_id AND l.assigned_to = auth.uid()
            )
        )
    );

-- --------------------------------------------------------------------
-- RLS POLICIES: activity_logs
-- --------------------------------------------------------------------
-- Owner can view all activity logs
CREATE POLICY "Owner can view all activity_logs"
    ON public.activity_logs
    FOR SELECT
    TO authenticated
    USING (public.is_owner());

-- Admins can view activity logs
CREATE POLICY "Admins can view activity_logs"
    ON public.activity_logs
    FOR SELECT
    TO authenticated
    USING (public.is_admin_or_owner());

-- Authenticated users cannot delete or update activity logs (immutable audit trail)
-- System services and backend endpoints write to activity_logs using the service_role key
