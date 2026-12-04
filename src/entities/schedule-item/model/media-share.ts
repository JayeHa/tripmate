"use client";

import { createContext, useContext } from "react";

/**
 * 공유 링크(여행기)로 보는 화면인가 — 그렇다면 기록 사진 · 영상 주소를 로그인 없이 부르는 공유 라우트에서 받는다.
 * 공개 페이지가 `<MediaShareContext value>` 로 감싼다. 기본은 멤버 라우트
 */
export const MediaShareContext = createContext(false);

/** 공유 링크로 보는 화면이면 true */
export function useMediaShare(): boolean {
  return useContext(MediaShareContext);
}
