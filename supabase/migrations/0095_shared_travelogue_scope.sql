-- 여행기 공유 링크가 주는 재료를 여행기가 그리는 것으로 좁힌다 (#313 5차 여행기 ③, 0094 리뷰).
--
-- 서버가 읽은 재료는 공개 페이지 HTML 에 그대로 실린다. 링크는 전달될 수 있어 받는 사람을 고를 수 없으니
-- 화면에 안 나오는 것은 보내지 않는다.
--   * 일정은 열린 날 것만 — 오늘까지(시간대 차이로 하루 여유). 아직 안 간 날의 계획 · 숙소는 없다
--   * 장소는 여행기가 쓰는 칸만(이름 · 이모지 · 분류 · 구글 장소 id). 주소 · 전화 · 영업시간 · 링크는 없다
--   * 좌표는 다녀감(다녀왔어요 · 패스)이 있는 일정만 — 두 곳 사이 이동 시간을 어림하는 데만 쓴다
--   * 다녀감 · 이동 · 별점도 보내는 일정 것만. 별점은 다녀온 곳의 장소만

create or replace function public.get_shared_travelogue(p_token text)
returns jsonb language sql stable security definer set search_path = '' as $$
  with s as (
    select sh.trip_id, current_date - t.start_date + 1 as last_day
    from public.trip_shares sh join public.trips t on t.id = sh.trip_id
    where sh.token = p_token and sh.enabled
  ),
  shown as (
    select i.*, v.mark
    from public.schedule_items i join s on s.trip_id = i.trip_id
    left join public.schedule_visits v on v.item_id = i.id
    where i.alternative_of is null and i.kind <> 'note' and i.day_index <= s.last_day
  ),
  visited as (
    select id as item_id from shown where mark = 'visited'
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
        jsonb_build_object(
          'id', i.id, 'trip_id', i.trip_id, 'day_index', i.day_index, 'position', i.position,
          'kind', i.kind, 'place_id', i.place_id, 'name', i.name, 'emoji', i.emoji,
          'start_time', i.start_time, 'status', i.status, 'alternative_of', null,
          'stay_id', i.stay_id, 'flight_id', i.flight_id,
          'description', null, 'links', '[]'::jsonb, 'photos', '[]'::jsonb,
          'place', case when p.id is null then null else jsonb_build_object(
            'id', p.id, 'name', p.name, 'google_place_id', p.google_place_id,
            'emoji', p.emoji, 'category', p.category, 'subtype', p.subtype,
            'lat', case when i.mark is null then null else p.lat end,
            'lng', case when i.mark is null then null else p.lng end,
            'description', null, 'links', '[]'::jsonb
          ) end
        ) order by i.day_index, i.position)
      from shown i left join public.places p on p.id = i.place_id
    ), '[]'::jsonb),
    'moves', coalesce((
      select jsonb_agg(to_jsonb(m)) from public.moves m
      where m.trip_id = s.trip_id
        and m.from_item_id in (select id from shown) and m.to_item_id in (select id from shown)
    ), '[]'::jsonb),
    'visits', coalesce((
      select jsonb_agg(to_jsonb(v)) from public.schedule_visits v
      where v.trip_id = s.trip_id and v.item_id in (select id from shown)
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
      select jsonb_agg(to_jsonb(r)) from public.place_ratings r
      where r.trip_id = s.trip_id and r.place_key in (
        select coalesce(nullif(p.google_place_id, ''), p.id::text)
        from shown i join public.places p on p.id = i.place_id
        where i.mark = 'visited'
      )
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
