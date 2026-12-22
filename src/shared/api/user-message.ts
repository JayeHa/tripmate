import { onlineManager } from "@tanstack/react-query";

import { ApiError } from "./post-json";
import { isNetworkError, OfflineError } from "./sync";

/** 코드별 문구 — Postgres(42501 권한) · PostgREST(PGRST301 로그인 만료) */
const CODE_TEXT: Record<string, string> = {
  "42501": "이 여행에서 할 수 없는 일이에요",
  PGRST301: "로그인이 만료됐어요. 다시 로그인해 주세요",
};

/** 한글이 들어 있는가 — 앱이 직접 던진 오류(「이미 지워진 항공편이에요」)는 그대로 보여도 된다 */
const HANGUL = /[가-힣]/;

/** 오류의 코드 · 문장 — Error 가 아닌 PostgrestError 모양도 읽는다 */
function partsOf(error: unknown): { code?: string; message?: string } {
  if (typeof error !== "object" || error === null) return {};
  const { code, message } = error as { code?: unknown; message?: unknown };
  return {
    code: typeof code === "string" ? code : undefined,
    message: typeof message === "string" ? message : undefined,
  };
}

/**
 * 화면에 보일 오류 문구 — Supabase · Postgres 의 영어 원문을 화면에 내보내지 않는다(#180). 고르는 순서:
 * 오프라인(막은 저장 · 브라우저 오프라인) → 서버에 닿지 못함 → 우리 라우트의 `ApiError`(이미 한국어) → 아는 코드(권한 · 로그인 만료)
 * → 앱이 직접 던진 한국어 문장 → 화면이 정한 fallback. fallback 으로 떨어진 원문은 콘솔에 남긴다(원인을 찾을 수 있게).
 * 화면만의 문구(지워졌어요 · 일행이 바꿨어요)가 있으면 이것보다 먼저 고른다
 */
export function userMessage(error: unknown, fallback: string): string {
  if (error instanceof OfflineError || !onlineManager.isOnline()) return new OfflineError().message;
  if (isNetworkError(error)) return "서버에 연결하지 못했어요. 잠시 뒤 다시 해 주세요";
  if (error instanceof ApiError) return error.message;
  const { code, message } = partsOf(error);
  if (code && CODE_TEXT[code]) return CODE_TEXT[code];
  if (message && HANGUL.test(message)) return message;
  console.error(error);
  return fallback;
}

/** 오류가 있을 때만 userMessage — 없으면 null(화면이 오류 줄을 그리지 않는다) */
export function errorText(error: unknown, fallback: string): string | null {
  return error ? userMessage(error, fallback) : null;
}
