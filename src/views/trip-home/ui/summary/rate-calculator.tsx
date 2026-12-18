"use client";

import { ArrowUpDown, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import {
  currencyName,
  type ExchangeRates,
  formatMoney,
  type LiveRates,
  liveUnitValue,
} from "@/shared/lib/money";
import { NAV } from "@/shared/lib/nav-transition";
import { useOpenCount } from "@/shared/lib/use-dialog-state";
import { cn } from "@/shared/lib/utils";
import { buttonVariants } from "@/shared/ui/button";
import { SheetDialog } from "@/shared/ui/sheet-dialog";

import { addAmount, convertAmount, pressKey, quickAmounts } from "../../lib/calculator";
import { CurrencyChips } from "./currency-chips";
import { RateCredit } from "./rate-credit";
import { RateEditor } from "./rate-editor";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", "⌫"];

type CalcBodyProps = {
  tripId: string;
  /** 여행지 통화 · 기준 화폐 · 여행 환율 */
  local: string;
  home: string;
  rates: ExchangeRates;
  /** 「이 금액으로 비용 추가」 의 처음 날짜(0-base 날). 여행 중이 아니면 null(가계부가 정한다) */
  period: number | null;
  /** 실시간 환율 — 여행 환율과 같은 단위의 기준 화폐 금액(참고용). 모르면 null */
  live: number | null;
  /** 「바꾸기」 — 같은 창에서 여행 환율 바꾸기로 */
  onEditRate: () => void;
};

/**
 * 계산기 내용 — 위 칸(친 금액) · 아래 칸(여행 환율로 바꾼 금액), ⇅ 로 방향 바꾸기, 빠른 칩 · 키패드.
 * 「이 금액으로 비용 추가」 는 친 금액 · 통화가 채워진 비용 추가로 간다
 */
function CalcBody({ tripId, local, home, rates, period, live, onEditRate }: CalcBodyProps) {
  const [amount, setAmount] = useState("");
  const [fromLocal, setFromLocal] = useState(true);
  const from = fromLocal ? local : home;
  const to = fromLocal ? home : local;
  const value = Number(amount) || 0;
  const converted = convertAmount(value, from, to, home, rates);
  const rate = rates[local];
  const query = new URLSearchParams({ amount, currency: from });
  if (period !== null) query.set("period", String(period));
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center gap-1.5">
        {rate && (
          <span className="text-[13px] font-semibold text-ink-700">
            {rate.unit.toLocaleString("ko-KR")}
            {currencyName(local)} = {formatMoney(rate.value, home)}
          </span>
        )}
        <span className="flex h-5 items-center rounded-[5px] bg-surface-muted px-1.75 text-[11px] font-bold text-ink-500">
          여행 환율
        </span>
        {rate && (
          <button
            type="button"
            onClick={onEditRate}
            className="flex shrink-0 cursor-pointer items-center text-xs font-bold text-brand-text"
          >
            바꾸기
            <ChevronRight className="size-3.5" aria-hidden="true" />
          </button>
        )}
        {live !== null && (
          <span className="ml-auto text-xs whitespace-nowrap text-ink-400">
            지금 {formatMoney(live, home)}
          </span>
        )}
      </div>
      <div className="overflow-hidden rounded-card border border-line">
        <div className="flex items-center gap-2.5 px-4 py-3">
          <span className="w-11 text-[13px] font-bold text-ink-400">{from}</span>
          <span className="flex-1 truncate text-right text-[26px] font-extrabold text-ink-900">
            {formatMoney(value, from)}
          </span>
        </div>
        <div className="relative h-px bg-surface-muted">
          <button
            type="button"
            aria-label="바꾸는 방향 바꾸기"
            onClick={() => setFromLocal((v) => !v)}
            className="absolute -top-3.75 left-3 flex size-7.5 cursor-pointer items-center justify-center rounded-full border border-line bg-white"
          >
            <ArrowUpDown className="size-3.75 text-ink-700" aria-hidden="true" />
          </button>
        </div>
        <div className="flex items-center gap-2.5 bg-surface-sunken px-4 py-3">
          <span className="w-11 text-[13px] font-bold text-ink-400">{to}</span>
          <span className="flex-1 truncate text-right text-[26px] font-extrabold text-brand-text">
            {converted === null ? "—" : formatMoney(converted, to)}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {quickAmounts(from).map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setAmount((a) => addAmount(a, n))}
            className="flex h-8 cursor-pointer items-center rounded-full bg-surface-muted px-3 text-[13px] font-bold whitespace-nowrap text-ink-700"
          >
            +{formatMoney(n, from)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setAmount("")}
          className="flex h-8 cursor-pointer items-center rounded-full bg-surface-muted px-3 text-[13px] font-bold text-ink-700"
        >
          지우기
        </button>
      </div>
      <div className="grid grid-cols-3 gap-1">
        {KEYS.map((k) => (
          <button
            key={k}
            type="button"
            aria-label={k === "⌫" ? "한 자리 지우기" : undefined}
            onClick={() => setAmount((a) => pressKey(a, k))}
            className="flex h-12.5 cursor-pointer items-center justify-center rounded-memo text-[22px] font-semibold text-ink-900 hover:bg-surface-sunken"
          >
            {k}
          </button>
        ))}
      </div>
      {amount ? (
        <Link
          href={`/trips/${tripId}/expenses/new?${query.toString()}`}
          transitionTypes={NAV.forward}
          className={cn(buttonVariants({ size: "form" }), "w-full")}
        >
          이 금액으로 비용 추가
        </Link>
      ) : (
        <button type="button" disabled className={cn(buttonVariants({ size: "form" }), "w-full")}>
          이 금액으로 비용 추가
        </button>
      )}
      {live !== null && <RateCredit className="self-center" />}
    </div>
  );
}

type CalcSheetProps = Omit<CalcBodyProps, "onEditRate" | "live"> & {
  /** 여행 환율이 있는 여행지 통화 — 둘 이상이면 맨 위에 칩 줄 */
  currencies: string[];
  /** 실시간 환율 표(기준 화폐 기준) — 고른 통화의 「지금」 을 잰다. 모르면 null */
  liveRates: LiveRates | null;
  onLockChange: (locked: boolean) => void;
};

/**
 * 창 안 — 계산기와 「여행 환율 바꾸기」 를 오간다. 바꾸는 동안 계산기는 숨겨 두기만 해서 친 금액이 남는다.
 * 통화 칩을 바꾸면 친 금액 · 방향은 두고 그 통화로 다시 잰다
 */
function CalcSheet({ onLockChange, currencies, liveRates, ...body }: CalcSheetProps) {
  const [editing, setEditing] = useState(false);
  const [local, setLocal] = useState(body.local);
  const rate = body.rates[local];
  const live = rate && liveRates ? liveUnitValue(liveRates, local, rate.unit) : null;
  return (
    <>
      <div className={cn("flex flex-col gap-3.5", editing && "hidden")}>
        <CurrencyChips currencies={currencies} value={local} onChange={setLocal} />
        <CalcBody {...body} local={local} live={live} onEditRate={() => setEditing(true)} />
      </div>
      {editing && rate && (
        <RateEditor
          tripId={body.tripId}
          local={local}
          home={body.home}
          rate={rate}
          live={live}
          onDone={() => setEditing(false)}
          onLockChange={onLockChange}
        />
      )}
    </>
  );
}

type RateCalculatorProps = Omit<CalcSheetProps, "onLockChange"> & {
  open: boolean;
  onClose: () => void;
};

/**
 * 환율 계산기 — 모바일은 바텀시트, PC 는 가운데 창. 열 때마다 빈 금액 · 처음 통화 → 기준 화폐로, 계산기 화면부터 시작한다.
 * 여행 환율을 저장하는 동안은 창이 닫히지 않는다
 */
export function RateCalculator({ open, onClose, ...body }: RateCalculatorProps) {
  const openCount = useOpenCount(open);
  const [locked, setLocked] = useState(false);
  return (
    <SheetDialog open={open} onClose={onClose} title="환율 계산" locked={locked}>
      <CalcSheet key={openCount} {...body} onLockChange={setLocked} />
    </SheetDialog>
  );
}
