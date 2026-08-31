-- ==============================================================================
-- AYUSH SkillBridge - Phase P: External Integration Framework
-- Migration: 20260830000023_external_integrations.sql
-- ==============================================================================

-- 1. Create integration_providers table
CREATE TABLE IF NOT EXISTS public.integration_providers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  provider_type TEXT NOT NULL CHECK (
    provider_type IN ('learning_platform', 'certification_provider', 'institutional_database')
  ),
  status TEXT NOT NULL CHECK (status IN ('active', 'inactive', 'deprecated')) DEFAULT 'active',
  base_url TEXT NOT NULL,
  description TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Create integration_connections table
CREATE TABLE IF NOT EXISTS public.integration_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL REFERENCES public.integration_providers(id) ON DELETE CASCADE,
  owner_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  institution_id UUID REFERENCES public.institutions(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (
    status IN ('connected', 'disconnected', 'error', 'syncing')
  ) DEFAULT 'connected',
  external_account_reference TEXT,
  last_sync_at TIMESTAMPTZ,
  last_successful_sync_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Create integration_sync_runs table
CREATE TABLE IF NOT EXISTS public.integration_sync_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id UUID NOT NULL REFERENCES public.integration_connections(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (
    status IN ('running', 'success', 'partial_failure', 'failed')
  ) DEFAULT 'running',
  records_processed INTEGER NOT NULL DEFAULT 0,
  records_created INTEGER NOT NULL DEFAULT 0,
  records_updated INTEGER NOT NULL DEFAULT 0,
  records_unchanged INTEGER NOT NULL DEFAULT 0,
  records_failed INTEGER NOT NULL DEFAULT 0,
  error_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Create integration_external_records table
CREATE TABLE IF NOT EXISTS public.integration_external_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  connection_id UUID NOT NULL REFERENCES public.integration_connections(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL CHECK (
    entity_type IN ('course', 'enrollment', 'certificate', 'student_profile', 'department')
  ),
  external_record_id TEXT NOT NULL,
  local_record_id UUID,
  payload_hash TEXT NOT NULL,
  sync_status TEXT NOT NULL CHECK (
    sync_status IN ('synced', 'conflict', 'failed', 'pending_verification')
  ) DEFAULT 'synced',
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(connection_id, entity_type, external_record_id)
);

-- 5. Create Indexes
CREATE INDEX IF NOT EXISTS idx_integration_conn_owner ON public.integration_connections(owner_profile_id);
CREATE INDEX IF NOT EXISTS idx_integration_conn_inst ON public.integration_connections(institution_id);
CREATE INDEX IF NOT EXISTS idx_integration_sync_conn ON public.integration_sync_runs(connection_id);
CREATE INDEX IF NOT EXISTS idx_integration_ext_conn ON public.integration_external_records(connection_id);
CREATE INDEX IF NOT EXISTS idx_integration_ext_type_id ON public.integration_external_records(entity_type, external_record_id);

-- 6. Enable Row Level Security (RLS)
ALTER TABLE public.integration_providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integration_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integration_sync_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integration_external_records ENABLE ROW LEVEL SECURITY;

-- 7. RLS Policies
DROP POLICY IF EXISTS "integration_providers_select_all" ON public.integration_providers;
CREATE POLICY "integration_providers_select_all" ON public.integration_providers
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "integration_connections_select" ON public.integration_connections;
CREATE POLICY "integration_connections_select" ON public.integration_connections
  FOR SELECT
  USING (
    owner_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
  );

DROP POLICY IF EXISTS "integration_connections_modify" ON public.integration_connections;
CREATE POLICY "integration_connections_modify" ON public.integration_connections
  FOR ALL
  USING (
    owner_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    owner_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
    EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
  );

DROP POLICY IF EXISTS "integration_sync_runs_select" ON public.integration_sync_runs;
CREATE POLICY "integration_sync_runs_select" ON public.integration_sync_runs
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.integration_connections c
      WHERE c.id = connection_id AND (
        c.owner_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
      )
    )
  );

DROP POLICY IF EXISTS "integration_sync_runs_modify" ON public.integration_sync_runs;
CREATE POLICY "integration_sync_runs_modify" ON public.integration_sync_runs
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.integration_connections c
      WHERE c.id = connection_id AND (
        c.owner_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
      )
    )
  );

DROP POLICY IF EXISTS "integration_ext_records_select" ON public.integration_external_records;
CREATE POLICY "integration_ext_records_select" ON public.integration_external_records
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.integration_connections c
      WHERE c.id = connection_id AND (
        c.owner_profile_id IN (SELECT id FROM public.profiles WHERE auth_user_id = auth.uid()) OR
        EXISTS (SELECT 1 FROM public.profiles WHERE auth_user_id = auth.uid() AND role = 'admin')
      )
    )
  );

-- 8. Grant permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.integration_providers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.integration_connections TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.integration_sync_runs TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.integration_external_records TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.integration_providers TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.integration_connections TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.integration_sync_runs TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.integration_external_records TO service_role;
