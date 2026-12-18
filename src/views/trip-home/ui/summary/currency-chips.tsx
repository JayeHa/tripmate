import { currencyName } from "@/shared/lib/money";
import { FilterChip } from "@/shared/ui/filter-chip";

type CurrencyChipsProps = {
  /** 여행 환율이 있는 여행지 통화(rateCurrencies 순서) */
  currencies: string[];
  value: string;
  onChange: (currency: string) => void;
};

/** 계산기 맨 위 통화 칩 줄 — 여행 환율이 둘 이상일 때만 그린다. 고른 통화로 계산하고 「바꾸기」 도 그 통화의 환율을 바꾼다 */
export function CurrencyChips({ currencies, value, onChange }: CurrencyChipsProps) {
  if (currencies.length < 2) return null;
  return (
    <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1">
      {currencies.map((c) => (
        <FilterChip key={c} size="sm" selected={c === value} onClick={() => onChange(c)}>
          {currencyName(c)}
        </FilterChip>
      ))}
    </div>
  );
}
