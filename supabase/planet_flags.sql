-- Space Lounge 행성 깃발 저장소. Supabase SQL Editor에서 한 번 실행합니다 (재실행해도 안전).
-- 행성당 현재 깃발 한 줄만 보관합니다.
create table if not exists public.planet_flags (
  planet_id  text primary key check (char_length(planet_id) between 1 and 32),
  text       text not null check (char_length(text) between 1 and 10),
  author_id  text not null check (char_length(author_id) between 1 and 64),
  updated_at timestamptz not null
);

-- 서버의 secret key(service_role)만 접근합니다. 정책이 없으므로 공개 키로는 읽지도 쓰지도 못합니다.
alter table public.planet_flags enable row level security;
revoke all on public.planet_flags from anon, authenticated;
grant select, insert, update on public.planet_flags to service_role;
