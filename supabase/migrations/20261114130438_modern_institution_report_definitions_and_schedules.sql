create table if not exists public.institution_report_definitions (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 140),
  source_module text not null check (source_module in ('students','teachers','attendance','exam_results','fee_invoices','payroll','assignments','assignment_submissions')),
  template_key text,
  selected_fields jsonb not null default '[]'::jsonb check (jsonb_typeof(selected_fields)='array'),
  filters jsonb not null default '{}'::jsonb check (jsonb_typeof(filters)='object'),
  export_format text not null default 'xlsx' check (export_format in ('csv','tsv','json','xls','xlsx','doc','docx','pdf')),
  created_by uuid not null default auth.uid(),
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists institution_report_definitions_tenant_updated_idx
  on public.institution_report_definitions(institution_id,updated_at desc);

alter table public.institution_report_definitions enable row level security;
grant select,insert,update,delete on public.institution_report_definitions to authenticated;

drop policy if exists institution_report_definitions_select on public.institution_report_definitions;
create policy institution_report_definitions_select on public.institution_report_definitions
for select to authenticated
using (private.has_institution_permission(institution_id,'reports','view',null,null));

drop policy if exists institution_report_definitions_insert on public.institution_report_definitions;
create policy institution_report_definitions_insert on public.institution_report_definitions
for insert to authenticated
with check (
  created_by=auth.uid()
  and private.has_institution_permission(institution_id,'reports','create',null,null)
);

drop policy if exists institution_report_definitions_update on public.institution_report_definitions;
create policy institution_report_definitions_update on public.institution_report_definitions
for update to authenticated
using (private.has_institution_permission(institution_id,'reports','edit',null,null))
with check (
  updated_by=auth.uid()
  and private.has_institution_permission(institution_id,'reports','edit',null,null)
);

drop policy if exists institution_report_definitions_delete on public.institution_report_definitions;
create policy institution_report_definitions_delete on public.institution_report_definitions
for delete to authenticated
using (private.has_institution_permission(institution_id,'reports','delete',null,null));


create table if not exists public.institution_report_schedules (
  id uuid primary key default gen_random_uuid(),
  institution_id uuid not null references public.institutions(id) on delete cascade,
  report_definition_id uuid references public.institution_report_definitions(id) on delete set null,
  name text not null check (char_length(btrim(name)) between 1 and 140),
  report_name text not null,
  source_module text not null check (source_module in ('students','teachers','attendance','exam_results','fee_invoices','payroll','assignments','assignment_submissions')),
  cadence text not null check (cadence in ('daily','weekly','monthly','termly')),
  delivery_channel text not null default 'in_app' check (delivery_channel in ('in_app','email')),
  timezone text not null default 'Asia/Karachi',
  next_run_at timestamptz not null,
  is_enabled boolean not null default false,
  paused_reason text,
  created_by uuid not null default auth.uid(),
  updated_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists institution_report_schedules_tenant_next_idx
  on public.institution_report_schedules(institution_id,is_enabled,next_run_at);

alter table public.institution_report_schedules enable row level security;
grant select,insert,update,delete on public.institution_report_schedules to authenticated;

drop policy if exists institution_report_schedules_select on public.institution_report_schedules;
create policy institution_report_schedules_select on public.institution_report_schedules
for select to authenticated
using (private.has_institution_permission(institution_id,'reports','view',null,null));

drop policy if exists institution_report_schedules_insert on public.institution_report_schedules;
create policy institution_report_schedules_insert on public.institution_report_schedules
for insert to authenticated
with check (
  created_by=auth.uid()
  and private.has_institution_permission(institution_id,'reports','create',null,null)
);

drop policy if exists institution_report_schedules_update on public.institution_report_schedules;
create policy institution_report_schedules_update on public.institution_report_schedules
for update to authenticated
using (private.has_institution_permission(institution_id,'reports','edit',null,null))
with check (
  updated_by=auth.uid()
  and private.has_institution_permission(institution_id,'reports','edit',null,null)
);

drop policy if exists institution_report_schedules_delete on public.institution_report_schedules;
create policy institution_report_schedules_delete on public.institution_report_schedules
for delete to authenticated
using (private.has_institution_permission(institution_id,'reports','delete',null,null));
