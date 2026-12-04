"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { isIndexable } from "@/lib/indexPolicy";

declare global {
  interface Window {
    adsbygoogle: unknown[];
  }
}

interface AdBannerProps {
  slot: string;
  format?: "auto" | "rectangle" | "horizontal";
  className?: string;
}

export default function AdBanner({
  slot,
  format = "auto",
  className = "",
}: AdBannerProps) {
  const adRef = useRef<HTMLModElement>(null);
  const pushed = useRef(false);
  const pathname = usePathname();

  // 색인 제외 화면(/omok, /moktak, /tools/* 등 lib/indexPolicy.ts 기준)에는
  // 광고를 걸지 않습니다. 2026-12-04 애드센스 "주의 필요"(복제된 콘텐츠 화면에
  // Google 광고 게재) 지적에 대한 조치입니다. 색인 정책이 바뀌면 함께 따라갑니다.
  const blocked = !isIndexable(pathname || "/");

  // 광고 단위 미발급 상태(플레이스홀더 슬롯) — 유효하지 않은 push로 인한
  // 콘솔 400 에러를 막기 위해 렌더링하지 않음. 실제 슬롯 ID로 교체하면 활성화.
  const isPlaceholder = !slot || slot.startsWith("X");

  const hidden = isPlaceholder || blocked;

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
