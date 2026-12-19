import { Children, isValidElement } from "react";
import Link from "next/link";
import AdBanner from "@/components/AdBanner";
import AdFitBanner from "@/components/AdFitBanner";
import SiteNav from "@/components/SiteNav";
import RelatedCards, { helpItems } from "@/components/RelatedCards";
import { helpIdsForGuide } from "@/lib/crossLinks";
import { authorship } from "@/lib/trust";
import { getGuide } from "@/data/guides";
import { getCalc } from "@/data/calculators";
import {
  CALC_URL,
  CALC_SITE_NAME,
  CALC_SPLIT,
  ROOT_URL,
  ROOT_SITE_NAME,
} from "@/lib/site";

/**
 * 섹션 제목 → 앵커 id.
 *
 * 한 페이지가 하위 주제 여럿을 다루는데 각각에 주소가 없으면, 검색엔진이 보기엔
 * 그 주제들이 따로 존재하지 않습니다. /help/medical-cost 가 '병원비 없을 때'로는
 * 뜨는데 그 안에서 다루는 '응급실 대지급 제도'로는 안 뜨는 것이 그 증상입니다
 * (2026-11 실측). 밈을 카테고리 문서로 합칠 때 쓴 '문서 + 앵커' 방식을 여기에도
 * 적용합니다 — 페이지를 쪼개는 것은 이 저장소가 이미 실패한 길입니다.
 *
 * 이모지·문장부호는 버리고 한글·영숫자만 남깁니다. 제목을 바꾸면 앵커도 바뀝니다.
 */
export function secSlug(title: string): string {
  return (
    title
      .replace(/[^0-9a-zA-Z가-힣\s]/g, " ")
      .trim()
      .replace(/\s+/g, "-")
      .toLowerCase() || "section"
  );
}

// 가이드 본문 섹션 (h2 + 프로즈)
export function Sec({
  title,
  id,
  children,
}: {
  title: string;
  /** 생략하면 제목에서 만듭니다 */
  id?: string;
  children: React.ReactNode;
}) {
  const anchor = id ?? secSlug(title);
  return (
    <section id={anchor} className="bg-card rounded-2xl p-5 scroll-mt-4">
      <h2 className="text-base font-bold mb-3 text-accent">{title}</h2>
      <div className="text-sm text-[#a0a0b0] leading-relaxed space-y-3">
        {children}
      </div>
    </section>
  );
}

// 가이드 본문 표
export function GuideTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: string[][];
}) {
  return (
    <table className="w-full text-sm my-1">
      <thead>
        <tr className="border-b border-[#2a3a5a]">
          {headers.map((h, i) => (
            <th
              key={i}
              className={`py-2 font-semibold text-[#a0a0b0] ${
                i === 0 ? "text-left" : "text-right"
              }`}
            >
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="border-b border-[#2a3a5a]/50">
            {row.map((cell, j) => (
              <td
                key={j}
                className={`py-2 ${
                  j === 0 ? "text-left" : "text-right text-[#e8e8f0]"
                }`}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// 생활 가이드 공용 셸 (서버 컴포넌트)
// 헤더 + 본문(children) + 광고 + 관련 계산기 + 푸터, Article JSON-LD 포함
export default function GuideShell({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  const guide = getGuide(id);
  const url = `${CALC_URL}/guides/${id}`;

  // 공식 출처 — 글마다 자기 근거 기관만 씁니다(data/guides.ts 의 sources).
  //
  // 예전에는 relatedCalcs 의 CALC_SOURCES 를 합쳐서 보여줬습니다. 계산기끼리 요율 파일을
  // 공유하니 출처도 같다고 본 것인데, 글과 계산기는 다루는 제도가 다릅니다. 그래서
  // /guides/pension-reform 아래에 "고용노동부 — 퇴직금 제도"가 뜨고, 반대로 퇴직금 글에는
  // 국민연금공단이 붙었습니다. 지금은 guides.ts 의 sources 만 렌더합니다.
  const guideSources = guide.sources;
  // 이 제도가 걸린 상황의 대처법 — lib/crossLinks.ts 의 역방향 표
  const relatedHelpItems = helpItems(helpIdsForGuide(id));

  // 본문 Sec 제목으로 목차 — HelpShell 과 같은 이유입니다(하위 주제에 주소 주기).
  const sections = Children.toArray(children)
    .filter(
      (c): c is React.ReactElement<{ title: string; id?: string }> =>
        isValidElement(c) && c.type === Sec
    )
    .map((c) => ({
      title: c.props.title,
      anchor: c.props.id ?? secSlug(c.props.title),
    }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.h1 ?? guide.title,
        description: guide.description,
        url,
        datePublished: guide.date,
        mainEntityOfPage: url,
        // 저작·검증 정보(sameAs, publishingPrinciples, dateModified)는 계산기와 같이
        // lib/trust.ts 의 authorship 하나에서 가져옵니다. 2026-11-20 전까지 가이드만
        // 조직 이름만 있고 사이트 밖에서 운영자를 확인할 경로(sameAs)가 없었습니다.
        ...authorship(guide.updated),
      },
      // 화면에 보이는 FAQ 와 1:1 로 같은 내용을 구조화 데이터로도 냅니다 (계산기·도움말과 같은 원칙).
      ...(guide.faq && guide.faq.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: guide.faq.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
      {
        "@type": "BreadcrumbList",
        // 1번 항목의 이름과 주소가 서로 맞아야 합니다. 예전에는 이름이
        // (당시의) 계산기 사이트 이름인데 주소는 /calculators라 둘이 어긋나 있었습니다.
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: CALC_SPLIT ? CALC_SITE_NAME : ROOT_SITE_NAME,
            item: CALC_SPLIT ? `${CALC_URL}/calculators` : ROOT_URL,
          },
          ...(CALC_SPLIT
            ? []
            : [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: "생활 계산기 모음",
                  item: `${CALC_URL}/calculators`,
                },
              ]),
          {
            "@type": "ListItem",
            position: CALC_SPLIT ? 2 : 3,
            name: "생활 가이드",
            item: `${CALC_URL}/guides`,
          },
          {
            "@type": "ListItem",
            position: CALC_SPLIT ? 3 : 4,
            name: guide.title,
            item: url,
          },
        ],
      },
    ],
  };

  return (
    <div className="flex flex-col min-h-screen page-shell">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <SiteNav />

      <header className="bg-header px-5 py-5">
        <nav aria-label="현재 위치" className="text-xs text-[#707080]">
          <Link href="/guides" className="hover:text-accent">
            생활 가이드
          </Link>
          <span aria-hidden="true" className="mx-1.5">
            ›
          </span>
          <span className="text-[#a0a0b0]">제도 해설</span>
        </nav>
        <h1 className="text-2xl font-bold text-accent mt-2">
          <span aria-hidden="true">{guide.icon}</span> {guide.h1 ?? guide.title}
        </h1>
        <p className="text-sm text-[#a0a0b0] mt-1">{guide.description}</p>
        <p className="text-[11px] text-[#707080] mt-2">
          발행 {guide.date} · 본문 최종 수정 {guide.updated}
          {guide.rateAsOf && <> · 요율 기준 {guide.rateAsOf}</>}
        </p>
      </header>

      <main className="px-5 py-5 flex-1 space-y-4">
        {sections.length > 2 && (
          <nav aria-label="이 글의 차례" className="bg-card rounded-2xl p-5">
            <h2 className="text-sm font-bold text-accent mb-2.5">이 글의 차례</h2>
            <ul className="space-y-1.5">
              {sections.map((s) => (
                <li key={s.anchor}>
                  <a
                    href={`#${s.anchor}`}
                    className="text-sm text-[#c0c8d8] hover:text-accent leading-relaxed break-keep"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {children}
      </main>

      {/* FAQ — 글마다 다른 질문만 data/guides.ts 의 faq 에 둡니다. */}
      {guide.faq && guide.faq.length > 0 && (
        <section className="px-5 pb-4">
          <div className="bg-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-accent mb-4">자주 묻는 질문</h2>
            <div className="space-y-4">
              {guide.faq.map((f, i) => (
                <div key={f.q} id={`faq-${i + 1}`} className="scroll-mt-4">
                  <h3 className="text-sm font-bold mb-1.5">Q. {f.q}</h3>
                  <p className="text-sm text-[#a0a0b0] leading-relaxed">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="px-5 pb-4">
        <AdBanner slot="XXXXXXXXXX" format="horizontal" />
        {/* 카카오 애드핏 — 매체 심사를 위해 실제 광고 요청이 필요합니다(components/AdFitBanner.tsx). */}
        <AdFitBanner className="mt-3" />
      </div>

      {/* 공식 출처 — 법률·요율 글이라 근거 기관을 밝힙니다 (help·calculators 와 같은 블록) */}
      {guideSources.length > 0 && (
        <section className="px-5 pb-4">
          <div className="bg-card rounded-2xl p-5">
            <h2 className="text-sm font-bold mb-2 text-accent">🏛 계산 근거·공식 출처</h2>
            <ul className="space-y-1.5">
              {guideSources.map((s) => (
                <li key={s.url} className="text-xs text-[#a0a0b0] leading-relaxed break-keep">
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent underline"
                  >
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 관련 계산기 — 내부 링크 */}
      <section className="px-5 pb-4">
        <h2 className="text-base font-bold mb-3">바로 계산해보기</h2>
        <div className="grid grid-cols-2 gap-3">
          {guide.relatedCalcs.map((cid) => {
            const calc = getCalc(cid);
            return (
              <Link
                key={cid}
                href={`/calculators/${cid}`}
                className="bg-card rounded-2xl p-4 transition-transform active:scale-[0.97] hover:brightness-110"
              >
                <span aria-hidden="true" className="text-xl">
                  {calc.icon}
                </span>
                <p className="font-semibold text-sm mt-2">{calc.name}</p>
                <p className="text-xs text-[#a0a0b0] mt-1">{calc.card}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 같은 제도의 상황별 대처법 — 가이드에서 /help 로 가는 길이 없었습니다(2026-11-20). */}
      <RelatedCards
        title="이 제도가 걸린 상황이라면"
        lead="지금 벌어진 일이라면 대처 순서가 따로 있습니다."
        items={relatedHelpItems}
      />

      <div className="px-5 pb-6">
        <AdBanner slot="XXXXXXXXXX" format="horizontal" />
      </div>

      <footer className="px-5 py-4 text-center border-t border-[#2a3a5a]">
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mb-2">
          <Link
            href="/calculators"
            className="text-xs text-[#606070] hover:text-[#a0a0b0]"
          >
            계산기 모음
          </Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link
            href="/about"
            className="text-xs text-[#606070] hover:text-[#a0a0b0]"
          >
            소개
          </Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link
            href="/contact"
            className="text-xs text-[#606070] hover:text-[#a0a0b0]"
          >
            문의
          </Link>
          <span className="text-xs text-[#606070]">|</span>
          <Link
            href="/privacy"
            className="text-xs text-[#606070] hover:text-[#a0a0b0]"
          >
            개인정보처리방침
          </Link>
        </div>
        <p className="text-xs text-[#606070]">
          {guide.rateAsOf
            ? `요율은 ${guide.rateAsOf} 기준 ${guide.sources[0]?.name.split(" —")[0] ?? "공식"} 공고를 따랐습니다. 개정되면 이 글의 숫자부터 다시 맞춥니다.`
            : `근거는 ${guide.sources.map((s) => s.name.split(" —")[0]).join("·")} 안내입니다. 제도가 바뀌면 이 글도 같이 고칩니다.`}
        </p>
      </footer>
    </div>
  );
}
