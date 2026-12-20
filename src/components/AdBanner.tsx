"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { isAdPage } from "@/lib/indexPolicy";

declare global {
  interface Window {
    adsbygoogle: unknown[];
  }
}

/** 광고 단위 슬롯 ID — Vercel 환경변수 NEXT_PUBLIC_ADSENSE_SLOT 으로 넣습니다.
 *  비어 있으면 광고 단위를 렌더하지 않습니다. 예전에는 페이지마다 플레이스홀더
 *  ("XXXXXXXXXX")를 넘겨 RSC 페이로드에 더미 슬롯이 남았습니다(2026-12-21 감사).
 *  실제 슬롯이 발급되면 코드를 고치지 않고 환경변수만 넣으면 됩니다. */
const DEFAULT_SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT ?? "";

interface AdBannerProps {
  slot?: string;
  format?: "auto" | "rectangle" | "horizontal";
  className?: string;
}

export default function AdBanner({
  slot = DEFAULT_SLOT,
  format = "auto",
  className = "",
}: AdBannerProps) {
  const adRef = useRef<HTMLModElement>(null);
  const pushed = useRef(false);
  const pathname = usePathname();

  // 광고를 걸 수 있는 화면(색인 대상 + 실제 내용)에만 겁니다.
  // 색인 제외 화면(/omok, /moktak, /tools/*), 법적 고지 화면, 404 화면에는 걸지 않습니다.
  const blocked = !isAdPage(pathname || "/");

  // 광고 단위 슬롯 ID가 아직 없으면 렌더링하지 않습니다(유효하지 않은 push로 인한
  // 콘솔 400 에러 방지 + 빈 <ins> 가 HTML 에 나가지 않게).
  const hidden = !slot || blocked;

  useEffect(() => {
    if (pushed.current || hidden) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushed.current = true;
    } catch {
      // ad blocker or load failure
    }
  }, [hidden]);

  if (hidden) return null;

  return (
    <div className={`flex justify-center overflow-hidden ${className}`}>
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client="ca-pub-3640943750342373"
        data-ad-slot={slot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </div>
  );
}
