"use client";

import { useEffect, useRef, useState } from "react";
import {
  CCTV_FAVORITES_EVENT,
  readFavorites,
  toggleFavorite,
} from "@/lib/cctvFavorites";

// 노선 페이지(/tools/cctv/[road]) 헤더의 두 버튼 (2026-12-22).
//   1) ★ 즐겨찾기 — localStorage 에 노선 slug 저장. /tools/cctv 맨 위
//      '내 즐겨찾기 노선'에 바로 뜬다(재방문).
//   2) 이 노선 교통상황 공유 — navigator.share, 없거나 실패하면 클립보드 복사
//      + 복사 완료 토스트(동행자·가족에게 전달).
//
// 즐겨찾기 여부는 서버가 알 수 없으므로 SSR·첫 클라이언트 렌더는 '추가 전' 상태로
// 같게 두고, useEffect 이후에만 localStorage 를 읽습니다(hydration mismatch 방지).

/** 클립보드 API 가 막힌 브라우저(구형 WebView·비보안 컨텍스트)용 폴백 */
function legacyCopy(text: string): boolean {
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* 아래 폴백 */
  }
  return legacyCopy(text);
}

export default function CctvRoadActions({
  slug,
  name,
  url,
}: {
  slug: string;
  name: string;
  url: string;
}) {
  const [fav, setFav] = useState(false);
  const [toast, setToast] = useState("");
  const [toastErr, setToastErr] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    const sync = () => setFav(readFavorites().includes(slug));
    sync();
    window.addEventListener(CCTV_FAVORITES_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(CCTV_FAVORITES_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [slug]);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    []
  );

  const showToast = (msg: string, err = false) => {
    setToast(msg);
    setToastErr(err);
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(""), 2600);
  };

  const handleFavorite = () => {
    setFav(toggleFavorite(slug).includes(slug));
  };

  const handleShare = async () => {
    const shareUrl =
      typeof window !== "undefined" && window.location.href
        ? window.location.href
        : url;
    const title = `${name} 실시간 교통상황 CCTV`;
    const text = `${name} 지금 날씨·노면을 실시간 CCTV로 확인하세요`;

    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch (e) {
        // 사용자가 공유 시트를 닫은 경우에는 복사로 넘어가지 않습니다
        if ((e as Error)?.name === "AbortError") return;
      }
    }

    const ok = await copyText(`${text}\n${shareUrl}`);
    if (ok) showToast("✓ 이 노선 주소가 복사됐어요 — 동행자에게 붙여넣으세요");
    else showToast("복사에 실패했어요. 주소창의 주소를 직접 복사해 주세요", true);
  };

  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleFavorite}
          aria-pressed={fav}
          aria-label={fav ? `${name} 즐겨찾기 해제` : `${name} 즐겨찾기 추가`}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors active:scale-[0.98] ${
            fav
              ? "border-accent bg-[#3d2e00]/50 text-accent"
              : "border-[#2a3a5a] bg-[#16213e] text-[#c0c8d8] hover:border-accent"
          }`}
        >
          <span aria-hidden="true">{fav ? "★" : "☆"}</span>
          {fav ? "즐겨찾기됨" : "즐겨찾기"}
        </button>
        <button
          type="button"
          onClick={() => void handleShare()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-accent/60 bg-[#16213e] px-3 py-2 text-xs font-semibold text-accent hover:border-accent transition-colors active:scale-[0.98]"
        >
          <span aria-hidden="true">🔗</span> 이 노선 교통상황 공유
        </button>
      </div>
      {fav && (
        <p className="text-[11px] text-[#606070] mt-1.5 leading-relaxed">
          전국 도로 CCTV 맨 위 &lsquo;내 즐겨찾기 노선&rsquo;에서 한 번에 다시
          열 수 있습니다.
        </p>
      )}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 bottom-5 z-50 -translate-x-1/2 max-w-[90vw] rounded-full border px-4 py-2 text-xs shadow-lg ${
            toastErr
              ? "border-[#EF4444] bg-[#16213e] text-[#EF4444]"
              : "border-accent bg-[#16213e] text-accent"
          }`}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
