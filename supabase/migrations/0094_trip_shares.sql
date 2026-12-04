-- 여행기 공유 링크 (#313 5차 여행기 ③).
--
-- 여행기를 앱 없이 · 로그인 없이 읽는 링크 `/t/{token}`. 공개 범위는 화면 그대로 전부(별점 · 글 · 사진 · 영상 · 일행 이름).
--   * 여행마다 켜진 링크는 하나. 끄면 그 토큰은 다시 켜지지 않고, 다시 공유하면 새 토큰을 만든다(옛 링크는 계속 막힌다)
--   * 만들기 · 끄기는 멤버 누구나. 익명(둘러보기)은 만들지 못한다 — 남이 보는 공개 페이지를 만드는 동작이다
--   * 비로그인은 토큰으로 get_shared_travelogue 만 부른다. 표는 멤버만 읽는다
--   * 사진 · 영상 파일은 켜진 링크가 있는 여행의 **다녀온 곳 기록 사진 · 영상**만 비로그인도 서명할 수 있다(shared_media).
--     메모 사진처럼 같은 버킷의 다른 파일은 열리지 않는다. 링크를 끄면 새 서명이 막힌다(이미 나간 주소는 1시간까지)

create table public.trip_shares (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references public.trips(id) on delete cascade,
  token       text not null unique default encode(extensions.gen_random_bytes(16), 'hex'),
  enabled     boolean not null default true,
  created_by  uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now()
);
-- 여행마다 켜진 링크는 하나
create unique index trip_shares_enabled_idx on public.trip_shares(trip_id) where enabled;

alter table public.trip_shares enable row level security;

-- 멤버는 상태를 본다(여행 설정 「공유」). 넣기 · 바꾸기는 아래 함수로만
create policy "trip_shares_select" on public.trip_shares
  for select to authenticated
  using (public.is_trip_member(trip_id));

-- ---------- 만들기 · 끄기 ----------

-- 켜진 링크의 토큰. 없으면 새로 만든다. 멤버만, 익명은 거부
create function public.create_trip_share(p_trip_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare v_token text;
begin
  perform public.assert_not_anonymous();
  if not public.is_trip_member(p_trip_id) then raise exception 'forbidden'; end if;
  -- 같은 여행을 동시에 공유해도 링크가 하나만 생기게
  perform pg_advisory_xact_lock(hashtextextended('trip_share' || p_trip_id::text, 0));
  select token into v_token from public.trip_shares where trip_id = p_trip_id and enabled;
  if v_token is null then
    insert into public.trip_shares (trip_id) values (p_trip_id) returning token into v_token;
  end if;
  return v_token;
end $$;

-- 켜진 링크를 끈다. 없으면 아무것도 하지 않는다. 멤버만
create function public.disable_trip_share(p_trip_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.assert_not_anonymous();
  if not public.is_trip_member(p_trip_id) then raise exception 'forbidden'; end if;
  update public.trip_shares set enabled = false where trip_id = p_trip_id and enabled;
end $$;

revoke all on function public.create_trip_share(uuid) from public;
revoke all on function public.disable_trip_share(uuid) from public;
grant execute on function public.create_trip_share(uuid) to authenticated;
grant execute on function public.disable_trip_share(uuid) to authenticated;

-- ---------- 읽기(비로그인) ----------

-- 켜진 토큰이면 여행기를 만들 재료, 아니면 null. 화면에 쓰지 않는 칸(초대 토큰 · 환율 · 일정 설명 · 링크 · 메모 사진)은 넣지 않는다.
-- 메모 일정은 빼고, 기록 글 · 사진은 다녀온 곳 것만 준다
create function public.get_shared_travelogue(p_token text)
returns jsonb language sql stable security definer set search_path = '' as $$
  with s as (
    select trip_id from public.trip_shares where token = p_token and enabled
  ),
  visited as (
    select v.item_id from public.schedule_visits v join s on s.trip_id = v.trip_id
    where v.mark = 'visited'
  )
  select jsonb_build_object(
    'trip', (
      select jsonb_build_object(
        'id', t.id, 'title', t.title, 'start_date', t.start_date, 'end_date', t.end_date,
        'day_summaries', to_jsonb(t.day_summaries),
        'country_code', (
          select c.country_code from public.trip_cities tc join public.cities c on c.id = tc.city_id
          where tc.trip_id = t.id order by tc.position limit 1
        )
      )
      from public.trips t where t.id = s.trip_id
    ),
    'items', coalesce((
      select jsonb_agg(
        to_jsonb(i) || jsonb_build_object(
          'description', null, 'links', '[]'::jsonb, 'photos', '[]'::jsonb,
          'place', case when p.id is null then null
                        else to_jsonb(p) || jsonb_build_object('description', null, 'links', '[]'::jsonb) end
        ) order by i.day_index, i.position)
      from public.schedule_items i left join public.places p on p.id = i.place_id
      where i.trip_id = s.trip_id and i.alternative_of is null and i.kind <> 'note'
    ), '[]'::jsonb),
    'moves', coalesce((
      select jsonb_agg(to_jsonb(m)) from public.moves m where m.trip_id = s.trip_id
    ), '[]'::jsonb),
    'visits', coalesce((
      select jsonb_agg(to_jsonb(v)) from public.schedule_visits v where v.trip_id = s.trip_id
    ), '[]'::jsonb),
    'notes', coalesce((
      select jsonb_agg(to_jsonb(n)) from public.visit_notes n
      where n.trip_id = s.trip_id and n.item_id in (select item_id from visited)
    ), '[]'::jsonb),
    'photos', coalesce((
      select jsonb_agg(to_jsonb(ph)) from public.visit_photos ph
      where ph.trip_id = s.trip_id and ph.item_id in (select item_id from visited)
    ), '[]'::jsonb),
    'ratings', coalesce((
      select jsonb_agg(to_jsonb(r)) from public.place_ratings r where r.trip_id = s.trip_id
    ), '[]'::jsonb),
    'members', coalesce((
      select jsonb_agg(jsonb_build_object(
        'user_id', m.user_id, 'display_name', pr.display_name, 'avatar_url', pr.avatar_url
      ) order by m.joined_at)
      from public.trip_members m join public.profiles pr on pr.id = m.user_id
      where m.trip_id = s.trip_id
    ), '[]'::jsonb)
  )
  from s;
$$;

revoke all on function public.get_shared_travelogue(text) from public;
grant execute on function public.get_shared_travelogue(text) to authenticated, anon;

-- ---------- 파일(비로그인 서명) ----------

-- 켜진 링크가 있는 여행의 다녀온 곳 기록 사진 · 썸네일 · 영상 파일인가. 저장소 정책이 부른다(사진 줄은 RLS 로 비로그인에게 안 보여서 definer)
create function public.is_shared_media(p_name text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from public.visit_photos ph
    join public.trip_shares s on s.trip_id = ph.trip_id and s.enabled
    join public.schedule_visits v on v.item_id = ph.item_id and v.mark = 'visited'
    where p_name in (ph.photo_key, ph.thumb_key, ph.video_key)
  );
$$;

revoke all on function public.is_shared_media(text) from public;
grant execute on function public.is_shared_media(text) to authenticated, anon;

create policy "visit_photos_shared_select" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'visit-photos' and public.is_shared_media(name));
create policy "visit_videos_shared_select" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'visit-videos' and public.is_shared_media(name));
