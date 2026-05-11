create or replace function public.reset_expired_advisor_plans(run_at timestamptz default now())
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  affected_rows integer;
begin
  update public.advisor_profiles
  set
    subscription_plan = 'free'::public.advisor_plan_enum,
    subscription_activated_at = null,
    subscription_expires_at = null,
    plan_active = false,
    updated_at = now()
  where coalesce(subscription_plan::text, 'free') in ('silver', 'gold')
    and subscription_expires_at is not null
    and subscription_expires_at <= run_at
    and coalesce(plan_active, false) = true;

  get diagnostics affected_rows = row_count;
  return affected_rows;
end;
$$;

do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid)
    from cron.job
    where jobname = 'reset-expired-advisor-plans';

    perform cron.schedule(
      'reset-expired-advisor-plans',
      '15 * * * *',
      $cron$
      select public.reset_expired_advisor_plans(now());
      $cron$
    );
  end if;
end;
$$;
