"use client";

import { useEffect, useState } from "react";

import { useTripCities, useTripHolidays } from "@/entities/city";
import type { Trip } from "@/entities/trip";
import { useLiveRates } from "@/shared/api/live-rates";
import { todayISO } from "@/shared/lib/days";
import { liveUnitValue } from "@/shared/lib/money";

import { rateCurrencies } from "../lib/calculator";
import { visibleTiles, type WidgetInfo } from "../lib/widget-prefs";
import { type WidgetSlots, widgetSlots } from "../lib/widgets";
import { useWeatherTile } from "./use-weather-tile";
import { useWidgetPrefs } from "./use-widget-prefs";

/** 현지 시각을 다시 그리는 간격 — 분이 바뀌는 것만 보이면 된다 */
const TICK_MS = 15_000;

/** 지금 시각 — 15초마다 새로 그린다. 여행 홈은 클라이언트에서만 그려서 첫 값이 서버와 어긋나지 않는다 */
function useClock(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), TICK_MS);
    return () => clearInterval(id);
  }, []);
  return now;
}

/**
 * 위젯 줄 — 여행의 첫 도시(통화 · 시간대)와 여행 환율로 정한 위젯 넷(slots)과, 「홈 위젯 편집」 설정대로 고른 타일들,
 * 계산기에 쓸 여행지 통화(처음 통화 · 환율이 있는 통화 모두 — rateCurrencies), 실시간 환율(처음 통화의 여행 환율과 같은 단위의 기준 화폐 금액 — 참고용,
 * 여행 환율이 있을 때만 받는다)과 계산기가 고른 통화로 다시 잴 실시간 환율 표,
 * 공휴일 · 날씨 타일을 보이는지(출처 표기용), 날씨 타일 아래 옷차림(타일을 숨겼으면 null), 편집 줄 설명에 쓸 여행 정보. 공휴일은 첫 도시의 나라, 날씨는 첫 도시의 좌표 기준이다.
 * 도시를 아직 모르면 위젯 없음(줄이 늦게 나타난다 — 자리를 비워 두지 않는다)
 */
export function useWidgets(tripId: string, trip: Trip) {
  const cities = useTripCities(tripId).data;
  const city = cities?.[0];
  const at = useClock();
  const prefs = useWidgetPrefs();
  const currencies = rateCurrencies(
    cities?.map((c) => c.currency) ?? [],
    trip.home_currency,
    trip.exchange_rates,
  );
  // 환율 타일 · 계산기의 처음 통화 — 첫 도시 통화, 그게 기준 화폐거나 환율이 없으면 환율이 있는 다음 통화
  const currency = currencies[0] ?? city?.currency ?? trip.home_currency;
  const rate = currencies.length > 0 ? trip.exchange_rates[currency] : null;
  const liveRates = useLiveRates(trip.home_currency, !!rate).data ?? null;
  const live = rate && liveRates ? liveUnitValue(liveRates, currency, rate.unit) : null;
  const holidays = useTripHolidays(tripId, trip);
  const { tile: weather, outfit } = useWeatherTile(city, trip, at);
  if (!city) return null;
  const slots: WidgetSlots = widgetSlots({
    currency,
    timeZone: city.timezone,
    home: trip.home_currency,
    rates: trip.exchange_rates,
    at,
    live,
    weather,
    holidays,
    start: trip.start_date,
    today: todayISO(),
  });
  const tiles = visibleTiles(slots, prefs);
  const info: WidgetInfo = {
    city: city.name,
    currency,
    home: trip.home_currency,
    rate: rate ?? null,
  };
  const showWeather = tiles.some((t) => t.key === "weather");
  return {
    slots,
    tiles,
    info,
    currency,
    currencies,
    live,
    liveRates,
    holiday: tiles.some((t) => t.key === "holiday"),
    weather: showWeather,
    outfit: showWeather ? outfit : null,
  };
}
