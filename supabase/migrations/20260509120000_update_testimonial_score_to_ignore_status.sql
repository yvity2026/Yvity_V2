create or replace function public.get_testimonial_score(p_advisor uuid)
returns int
language plpgsql
as $$
declare
  v_plan text := 'free';
  v_account_status text := 'active';
  v_effective_plan text := 'free';
  v_text_count int := 0;
  v_audio_count int := 0;
  v_video_count int := 0;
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

  select
    count(*) filter (where testimonial_type = 'text'),
    count(*) filter (where testimonial_type = 'audio'),
    count(*) filter (where testimonial_type = 'video')
  into v_text_count, v_audio_count, v_video_count
  from public.advisor_testimonials
  where advisor_id = p_advisor;

  return
    least(coalesce(v_text_count, 0), 2) +
    case
      when v_effective_plan in ('silver', 'gold')
        then least(coalesce(v_audio_count, 0) * 2, 4)
      else 0
    end +
    case
      when v_effective_plan = 'gold'
        then least(coalesce(v_video_count, 0) * 3, 9)
      else 0
    end;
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
