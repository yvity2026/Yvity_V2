alter table public.advisor_testimonials
add column if not exists reply_text text null,
add column if not exists reply_created_at timestamp with time zone null,
add column if not exists reply_updated_at timestamp with time zone null;
