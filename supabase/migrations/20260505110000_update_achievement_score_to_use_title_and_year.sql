create or replace function public.get_achievement_score(p_advisor uuid)
returns int
language plpgsql
as $$
declare
  v_points int := 0;
begin
  if exists (
    select 1
    from public.advisor_achievements
    where advisor_id = p_advisor
      and upper(coalesce(title, '')) ~ '\mTOT\M'
      and coalesce(achievement_year, '') ~ '^(19|20)\d{2}$'
  ) then
    return 10;
  end if;

  with parsed as (
    select distinct
      case
        when upper(coalesce(title, '')) ~ '\mCOT\M' then 'COT'
        when upper(coalesce(title, '')) ~ '\mMDRT\M' then 'MDRT'
        else null
      end as achievement_type,
      match[1]::int as achievement_year
    from public.advisor_achievements
    cross join lateral regexp_matches(
      coalesce(achievement_year, ''),
      '^((?:19|20)\d{2})$',
      'g'
    ) as match
    where advisor_id = p_advisor
      and (
        upper(coalesce(title, '')) ~ '\mCOT\M'
        or upper(coalesce(title, '')) ~ '\mMDRT\M'
      )
  )
  select least(
    coalesce(sum(
      case
        when achievement_type = 'COT' then 6
        when achievement_type = 'MDRT' then 2
        else 0
      end
    ), 0),
    10
  )
  into v_points
  from parsed;

  return coalesce(v_points, 0);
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
