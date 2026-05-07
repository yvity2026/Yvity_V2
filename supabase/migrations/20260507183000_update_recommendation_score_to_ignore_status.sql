create or replace function public.get_recommendation_score(p_advisor uuid)
returns int
language plpgsql
as $$
declare
  v_plan text := 'free';
  v_account_status text := 'active';
  v_effective_plan text := 'free';
  v_recommendation_count int := 0;
  v_base_pts int := 0;
begin
  select
    lower(coalesce(subscription_plan::text, 'free')),
    coalesce(account_status, 'active')
  into v_plan, v_account_status
  from public.advisor_profiles
  where advisor_id = p_advisor;

  if v_plan in ('silver', 'gold') and v_account_status = 'active' then
    v_effective_plan := v_plan;
  end if;

  if v_effective_plan = 'free' then
    return 0;
  end if;

  select count(*)
  into v_recommendation_count
  from public.advisor_recommendations
  where advisor_id = p_advisor;

  v_base_pts := least(coalesce(v_recommendation_count, 0) * 2, 14);

  if coalesce(v_recommendation_count, 0) >= 7 then
    return least(v_base_pts + 1, 15);
  end if;

  return v_base_pts;
end;
$$;

do $$
declare
  v_advisor record;
begin
  for v_advisor in
    select distinct advisor_id
    from public.advisor_profiles
    where advisor_id is not null
  loop
    perform public.recalculate_advisor_score(v_advisor.advisor_id);
  end loop;
end;
$$;
