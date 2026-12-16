/** 서버가 「이 여행은 없다」 고 답한 오류 코드 — 0행(.single(), RLS 로 안 보임 · 지워짐) · id 가 uuid 모양이 아님 */
const GONE_CODES = new Set(["PGRST116", "22P02"]);

/**
 * 여행 조회 오류가 「볼 수 없는 여행」 인지 — 지웠거나 나간 여행 · 남의 여행 주소.
 * 오프라인 · 서버 오류처럼 다시 하면 될 수 있는 실패는 아니라고 본다(받아 둔 여행이 오프라인에서 안내로 바뀌지 않게)
 */
export function isTripGone(error: unknown): boolean {
  if (typeof error !== "object" || error === null || !("code" in error)) return false;
  return typeof error.code === "string" && GONE_CODES.has(error.code);
}
