"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import {
  checklistCountFor,
  type ChecklistTargetRef,
  useChecklistIndex,
} from "@/entities/checklist";
import { fetchPaymentReceiptKeys, removeReceiptFiles, useExpenses } from "@/entities/expense";
import { useAlternatives } from "@/entities/schedule-item";
import { deleteStay, linkedCardCount, useInvalidateStays } from "@/entities/stay";
import { useVouchers, voucherCountFor } from "@/entities/voucher";
import { errorText } from "@/shared/api/user-message";

import { stayCardRefs } from "../lib/stay-delete";

type StayDeleteOptions = {
  tripId: string;
  stayId: string;
  items: readonly {
    id: string;
    stay_id: string | null;
    alternative_of: string | null;
    day_index: number;
  }[];
  /** 지웠다 — 폼은 부른 쪽이 닫는다. removed = 함께 지운 연결 카드 수 */
  onDeleted: (removed: number) => void;
};

/**
 * 숙소를 지운다. 결제 비용과 그 영수증 줄은 DB 가 함께 지우지만(cascade) 저장소의 파일은 모르므로,
 * 지우기 전에 영수증 키를 읽어 두고 지운 뒤 파일을 지운다(일반 비용 삭제와 같은 순서)
 */
async function deleteStayWithReceipts(
  tripId: string,
  stayId: string,
  deleteCards: boolean,
): Promise<number> {
  const keys = await fetchPaymentReceiptKeys({ kind: "stay", id: stayId });
  const removed = await deleteStay(stayId, deleteCards);
  await removeReceiptFiles(tripId, keys);
  return removed;
}

/**
 * 「숙소 삭제」 — 연결 카드가 있으면 「연결된 일정 카드 N개도 지울까요?」(남기기 / 지우기), 없으면 「숙소를 삭제할까요?」.
 * 남기면 카드는 일반 장소 카드가 된다. 결제가 있으면 확인창에 가계부 기록도 함께 지워진다고 알린다.
 * 체크리스트는 숙소에 연결한 항목(`checklist.stay`)과, 숙소에는 없고 연결 카드에만 직접 붙은 항목(`checklist.cards` —
 * 「지우기」 일 때만 풀린다. 「숙소로 등록」 한 카드에 등록 전에 붙인 것)을 따로 센다. 완료 포함.
 * 카드를 지우면 그 대체 장소도 함께 지워지므로(cascade) 대체 장소에 붙은 항목도 카드 쪽에 넣는다. 바우처도 같은 기준으로 센다
 */
export function useStayDelete({ tripId, stayId, items, onDeleted }: StayDeleteOptions) {
  const [open, setOpen] = useState(false);
  const { data: expenses } = useExpenses(tripId);
  const invalidate = useInvalidateStays(tripId);
  const index = useChecklistIndex(tripId);
  const stayRef: ChecklistTargetRef = { kind: "stay", id: stayId };
  const { data: alternatives = [] } = useAlternatives(tripId);
  const cardRefs = stayCardRefs(items, alternatives, stayId);
  const stayCount = checklistCountFor(index, [stayRef]);
  const { data: vouchers = [] } = useVouchers(tripId);
  const stayVouchers = voucherCountFor(vouchers, [stayRef]);
  const remove = useMutation({
    mutationFn: (deleteCards: boolean) => deleteStayWithReceipts(tripId, stayId, deleteCards),
    onSuccess: invalidate,
  });
  return {
    open,
    count: linkedCardCount(items, stayId),
    paid: expenses?.some((e) => e.stay_id === stayId) ?? false,
    checklist: {
      stay: stayCount,
      cards: checklistCountFor(index, [stayRef, ...cardRefs]) - stayCount,
    },
    // 바우처는 대상이 하나라 숙소 · 카드가 겹치지 않는다
    vouchers: { stay: stayVouchers, cards: voucherCountFor(vouchers, cardRefs) },
    request: () => setOpen(true),
    cancel: () => setOpen(false),
    /** deleteCards — 「지우기」 true · 「남기기」 false */
    confirm: (deleteCards: boolean) => {
      setOpen(false);
      remove.mutate(deleteCards, { onSuccess: onDeleted });
    },
    deleting: remove.isPending,
    error: errorText(remove.error, "지우지 못했어요. 다시 시도해 주세요"),
  };
}

export type StayDeleteState = ReturnType<typeof useStayDelete>;
