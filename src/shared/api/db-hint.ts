/**
 * DB 함수가 오류에 붙인 표시(`raise exception … using hint = '…'`) — 없으면 undefined.
 * 화면은 오류 문장 대신 이것으로 안내를 고른다. 문장은 고칠 수 있지만 표시는 약속이다(#372).
 * 지금 쓰는 표시와 붙이는 함수는 `docs/policies/data-model.md` 「DB 함수」 에 있다
 */
export function dbHint(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const { hint } = error as { hint?: unknown };
  return typeof hint === "string" && hint ? hint : undefined;
}
