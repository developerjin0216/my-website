"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { isIndexable } from "@/lib/indexPolicy";

// 애드센스 스크립트 로더 — 색인 대상 페이지에서만 불러옵니다.
//
// 2026-12-04 애드센스 "주의 필요": "복제된 콘텐츠가 있는 화면에 Google 게재 광고".
// 지적된 화면은 /omok, /moktak, /tools/* 처럼 indexPolicy 가 색인에서 뺀 화면입니다.
// 광고 단위(AdBanner)는 그 화면에서 렌더하지 않고(components/AdBanner.tsx), 스크립트도
// 여기서 경로를 보고 내려받지 않습니다. 색인 정책은 lib/indexPolicy.ts 한 곳만 보므로
// 앞으로 색인 대상이 바뀌어도 광고 노출 범위가 자동으로 따라갑니다.
export default function AdSenseScript() {
  const pathname = usePathname();
  if (!isIndexable(pathname || "/")) return null;

  return (
    <Script
      async
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3640943750342373"
      crossOrigin="anonymous"
      strategy="afterInteractive"
    />
  );
}
