-- 화면이 오류를 문장 대신 표시(hint)로 고르게 한다 (#372).
--
-- 화면은 지금까지 오류 문장(「home currency changed by someone else」 · 「currency not in trip」 ·
-- 「stay not found」)을 비교해 안내를 골랐다. 문장을 고치면 분기가 조용히 깨진다. 그래서 같은 예외에
-- hint 를 붙이고 화면은 hint 로 고른다(PostgREST 가 오류 JSON 의 hint 로 그대로 내려준다).
--   home_changed         — 화면이 알던 기준 화폐가 지금과 다르다(다른 멤버가 먼저 바꿨다)
--   currency_not_in_trip — 바꾸려는 통화가 여행 환율에 없다(다른 멤버가 지웠다)
--   owner_gone           — 결제를 넣는 숙소 · 항공편이 지워졌다(23503)
-- 문장 · 오류 코드는 그대로 둔다 — 배포 사이 옛 화면도 그대로 동작한다. 그 밖은 0038 · 0040 · 0063 · 0066 · 0056 과 같다.
-- 인자가 같아 create or replace — 권한(grant)은 그대로 남는다.

create or replace function public.change_home_currency(
  p_trip_id uuid,
  p_from text,
  p_currency text,
  p_rates jsonb,
  p_factor numeric
)
returns void
language plpgsql security invoker set search_path = public as $$
declare
  v_old text;
begin
  if p_factor is null or p_factor <= 0 then
    raise exception 'factor must be positive';
  end if;

  -- 지금 기준 화폐. 행을 잠가 읽는다 — 두 사람이 동시에 바꾸면 뒤 사람은 앞 사람이 바꾼 기준을 읽고 아래에서 거부된다.
  -- RLS 로 안 보이면 null
  select home_currency into v_old from public.trips where id = p_trip_id for update;
  if v_old is null then
    raise exception 'trip not found or not a member';
  end if;
  if v_old <> p_from then
    raise exception 'home currency changed by someone else' using hint = 'home_changed';
  end if;
  if v_old = p_currency then
    raise exception 'currency is already the home currency';
  end if;
  if p_rates ? p_currency then
    raise exception 'rates must not include the new home currency';
  end if;
  if not p_rates ? v_old then
    raise exception 'rates must include the old home currency';
  end if;

  update public.trips
  set home_currency = p_currency, exchange_rates = p_rates
  where id = p_trip_id;
  if not found then
    raise exception 'trip not found or not a member';
  end if;

  -- 새 기준 화폐로 쓴 지출은 이제 환율이 필요 없다
  update public.expenses set rate = null
  where trip_id = p_trip_id and currency = p_currency and rate is not null;

  -- 다른 외화의 지출별 환율: 옛 기준 / 1단위 → 새 기준 / 1단위. 저장 칸(소수 8자리)에서 0 이 되지 않게
  update public.expenses
  set rate = greatest(round(rate / p_factor, 8), 0.00000001)
  where trip_id = p_trip_id and currency <> p_currency and rate is not null;

  -- 송금 기록: 옛 기준 금액 → 새 기준 금액. 저장 칸(소수 2자리)에서 0 이 되지 않게(amount > 0)
  update public.settlements
  set amount = greatest(round(amount / p_factor, 2), 0.01)
  where trip_id = p_trip_id;
end $$;

create or replace function public.add_trip_currency(
  p_trip_id uuid,
  p_home text,
  p_code text,
  p_unit numeric,
  p_value numeric
)
returns void
language plpgsql security invoker set search_path = public as $$
declare
  v_home text;
begin
  if p_code !~ '^[A-Z]{3}$' then
    raise exception 'currency code must be 3 capital letters';
  end if;
  if p_unit is null or p_unit <= 0 or p_value is null or p_value <= 0 then
    raise exception 'rate must be positive';
  end if;

  select home_currency into v_home from public.trips where id = p_trip_id for update;
  if v_home is null then
    raise exception 'trip not found or not a member';
  end if;
  if v_home <> p_home then
    raise exception 'home currency changed by someone else' using hint = 'home_changed';
  end if;
  if v_home = p_code then
    raise exception 'home currency has no rate';
  end if;

  update public.trips
  set exchange_rates = jsonb_build_object(p_code, jsonb_build_object('unit', p_unit, 'value', p_value))
    || exchange_rates
  where id = p_trip_id and not exchange_rates ? p_code;
end $$;

create or replace function public.set_trip_rate(
  p_trip_id uuid,
  p_home text,
  p_code text,
  p_unit numeric,
  p_value numeric
)
returns void
language plpgsql security invoker set search_path = public as $$
declare
  v_home text;
  v_rates jsonb;
begin
  if p_unit is null or p_unit <= 0 or p_value is null or p_value <= 0 then
    raise exception 'rate must be positive';
  end if;

  select home_currency, exchange_rates into v_home, v_rates
  from public.trips where id = p_trip_id for update;
  if v_home is null then
    raise exception 'trip not found or not a member';
  end if;
  if v_home <> p_home then
    raise exception 'home currency changed by someone else' using hint = 'home_changed';
  end if;
  if not coalesce(v_rates, '{}'::jsonb) ? p_code then
    raise exception 'currency not in trip' using hint = 'currency_not_in_trip';
  end if;

  update public.trips
  set exchange_rates = jsonb_set(
    exchange_rates,
    array[p_code],
    jsonb_build_object('unit', p_unit, 'value', p_value)
  )
  where id = p_trip_id;
end $$;

create or replace function public.save_trip_rates(
  p_trip_id uuid,
  p_home text,
  p_set jsonb,
  p_remove text[]
)
returns void
language plpgsql security invoker set search_path = public as $$
declare
  v_home text;
  v_code text;
  v_rate jsonb;
  v_set jsonb := '{}'::jsonb;
begin
  if jsonb_typeof(p_set) is distinct from 'object' then
    raise exception 'rates must be an object';
  end if;

  -- 통화마다 확인하고 unit · value 두 칸만 남긴다
  for v_code, v_rate in select key, value from jsonb_each(p_set) loop
    if v_code !~ '^[A-Z]{3}$' then
      raise exception 'currency code must be 3 capital letters';
    end if;
    if jsonb_typeof(v_rate -> 'unit') is distinct from 'number'
      or jsonb_typeof(v_rate -> 'value') is distinct from 'number'
      or (v_rate ->> 'unit')::numeric <= 0
      or (v_rate ->> 'value')::numeric <= 0 then
      raise exception 'rate must be positive';
    end if;
    v_set := v_set || jsonb_build_object(
      v_code,
      jsonb_build_object('unit', (v_rate ->> 'unit')::numeric, 'value', (v_rate ->> 'value')::numeric)
    );
  end loop;

  select home_currency into v_home from public.trips where id = p_trip_id for update;
  if v_home is null then
    raise exception 'trip not found or not a member';
  end if;
  if v_home <> p_home then
    raise exception 'home currency changed by someone else' using hint = 'home_changed';
  end if;
  if v_set ? v_home then
    raise exception 'home currency has no rate';
  end if;

  update public.trips
  set exchange_rates = (exchange_rates - coalesce(p_remove, '{}'::text[])) || v_set
  where id = p_trip_id;
end $$;

create or replace function public.set_stay_expense_fields()
returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.stay_id is null then
    return new;
  end if;
  select left(p.name, 100) into new.name
  from public.stays s join public.places p on p.id = s.place_id
  where s.id = new.stay_id;
  if not found then
    raise exception 'stay not found' using errcode = '23503', hint = 'owner_gone';
  end if;
  new.category := 'lodging';
  new.schedule_item_id := null;
  return new;
end $$;

create or replace function public.set_flight_expense_fields()
returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.flight_id is null then
    return new;
  end if;
  select public.flight_expense_name(f) into new.name from public.flights f where f.id = new.flight_id;
  if not found then
    raise exception 'flight not found' using errcode = '23503', hint = 'owner_gone';
  end if;
  new.category := 'flight';
  new.schedule_item_id := null;
  return new;
end $$;
