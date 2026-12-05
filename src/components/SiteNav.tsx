"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// 사이트 공통 상단 이동 막대.
//
// 이 사이트는 축이 셋입니다 — 급할 때 보는 대처법(/help), 숫자로 확인하는
// 계산기(/calculators), 배경 제도를 읽는 가이드(/guides). 그런데 각 화면은
// 자기 섹션 안에서만 오갔습니다. 계산기에서는 "← 생활 계산기 모음" 하나,
// 도움말에서는 "← 상황별 대처법 전체" 하나뿐이라 다른 축으로 넘어가려면
// 홈까지 되돌아가야 했습니다(2026-12 정돈).
//
// URL 구조는 그대로 두고, 어느 화면에서든 같은 자리에 같은 네 칸을 놓습니다.
// 현재 섹션은 밑줄로 표시합니다. 경로가 바뀔 때만 다시 그리면 되므로
// 클라이언트 컴포넌트로 두되, 링크 자체는 서버 HTML에도 그대로 나갑니다.
const ITEMS = [
  { href: "/", label: "홈", match: (p: string) => p === "/" },
  { href: "/help", label: "급할 때", match: (p: string) => p.startsWith("/help") },
  {
    href: "/calculators",
    label: "계산기",
    match: (p: string) => p.startsWith("/calculators"),
  },
  { href: "/guides", label: "가이드", match: (p: string) => p.startsWith("/guides") },
];

export default function SiteNav() {
  const pathname = usePathname() || "/";

  return (
    <nav
      aria-label="주요 메뉴"
      className="sticky top-0 z-30 bg-[#12121f]/95 backdrop-blur border-b border-[#2a3a5a]"
    >
      <div className="flex items-stretch">
        <Link
          href="/"
          className="shrink-0 flex items-center pl-4 pr-2 text-sm font-bold text-accent tracking-tight"
        >
          8282114
        </Link>
        <ul className="flex flex-1 items-stretch justify-end pr-1">
          {ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <li key={item.href} className="flex items-stretch">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center px-3 text-[13px] border-b-2 transition-colors ${
                    active
                      ? "text-accent border-accent font-semibold"
                      : "text-[#a0a0b0] border-transparent hover:text-[#e8e8f0]"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
