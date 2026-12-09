"use client";

import { useState } from "react";

import { fetchTripShareToken } from "@/entities/trip";

import { loadPdfPhotos } from "../api/pdf-assets";
import { pdfPageEstimate, pdfPlan } from "../lib/pdf-plan";
import { sharedTravelogueUrl } from "../lib/share-link";
import { useTravelogue } from "./use-travelogue";

/** 받기(글꼴 · 사진)가 차지하는 진행률 — 나머지는 파일 만들기(그동안은 멈춰 있다) */
const LOAD_SHARE = 90;

/** PDF 내보내기 상태 — 쉼 · 만드는 중(n%) · 저장됨 */
export type PdfState = { kind: "idle" } | { kind: "busy"; pct: number } | { kind: "done" };

/**
 * 여행기 PDF 내보내기 — 여행기를 읽고, 누르면 글꼴 · 사진을 받아(진행률) 파일을 만들어 기기에 저장한다.
 * react-pdf 는 이때 처음 불러온다. 영상 QR 은 켜진 공유 링크가 있을 때만(링크를 새로 만들지 않는다)
 */
export function useTraveloguePdf(tripId: string, day: number | null) {
  const t = useTravelogue(tripId);
  const [state, setState] = useState<PdfState>({ kind: "idle" });

  /** 만들어 저장하고 파일 이름을 돌려준다. 실패하면 쉼으로 돌아가 던진다 */
  async function exportPdf(): Promise<string> {
    if (!t.trip) throw new Error("travelogue not ready");
    const plan = pdfPlan(t.trip, t.days, t.members, day);
    setState({ kind: "busy", pct: 0 });
    try {
      const mod = await import("../ui/pdf/render");
      const total = mod.FONT_STEPS + plan.photoKeys.length;
      let done = 0;
      /** 하나 받았다 — 진행률을 올린다 */
      const step = () => {
        done += 1;
        setState({ kind: "busy", pct: Math.round((done / total) * LOAD_SHARE) });
      };
      const [photos, token] = await Promise.all([
        loadPdfPhotos(tripId, plan.photoKeys, step),
        fetchTripShareToken(tripId),
        mod.preparePdfFonts(step),
      ]);
      try {
        // 「만드는 중 90%」 가 그려진 뒤에 멈추게 한 박자 쉰다
        await new Promise((r) => setTimeout(r, 50));
        const origin = window.location.origin;
        const blob = await mod.renderTraveloguePdf(
          plan,
          photos.urls,
          token ? (d) => sharedTravelogueUrl(origin, token, d) : null,
        );
        saveBlob(blob, plan.fileName);
      } finally {
        photos.release();
      }
      setState({ kind: "done" });
      return plan.fileName;
    } catch (e) {
      setState({ kind: "idle" });
      throw e;
    }
  }

  return {
    /** 여행기를 다 읽었는지 — 그 전에는 누를 수 없다 */
    ready: t.ready && t.trip !== undefined,
    pages: pdfPageEstimate(t.days, day),
    state,
    exportPdf,
  };
}

/** 파일을 기기에 저장한다(내려받기) */
function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  a.click();
  // 내려받기가 시작된 뒤에 놓는다
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
