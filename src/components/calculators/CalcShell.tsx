import Link from "next/link";
import AdBanner from "@/components/AdBanner";
import AdFitBanner from "@/components/AdFitBanner";
import CoupangGoldbox from "@/components/CoupangGoldbox";
import SiteNav from "@/components/SiteNav";
import WorkedExamples from "@/components/calculators/WorkedExamples";
import RelatedCards, { helpItems } from "@/components/RelatedCards";
import { helpIdsForCalc } from "@/lib/crossLinks";
import { getCalc } from "@/data/calculators";
import {
  CALC_URL,
  ROOT_URL,
  SPLIT,
  ROOT_SITE_NAME,
  CALC_SITE_NAME,
} from "@/lib/site";
import { guides } from "@/data/guides";
import { authorship, calcReviewedDate, CALC_SOURCES } from "@/lib/trust";

// 계산기 페이지 공용 셸 (서버 컴포넌트)
// 헤더 + 계산기 본문(children) + 광고 + SEO 텍스트 + 예시 표 + FAQ + 관련 계산기 + 푸터
// 설명·표·FAQ가 모두 서버 렌더링되어 크롤러가 읽을 수 있고 애드센스 콘텐츠 정책을 충족합니다.
export default function CalcShell({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  const calc = getCalc(id);
  const url = `${CALC_URL}/calculators/${id}`;
  const reviewed = calcReviewedDate(id);
  const sources = CALC_SOURCES[id] ?? [];
  const relatedGuides = guides.filter((g) => g.relatedCalcs.includes(id));
  // 이 계산기가 나오는 상황의 대처법 — lib/crossLinks.ts 의 역방향 표
  const relatedHelpItems = helpItems(helpIdsForCalc(id));

  // 도메인 분리 시: 계산기 허브가 사이트 홈 역할 (2단계 경로)
  const breadcrumb = SPLIT
    ? [
        {
          "@type": "ListItem",
          position: 1,
          name: CALC_SITE_NAME,
          item: `${CALC_URL}/calculators`,
        },
        { "@type": "ListItem", position: 2, name: calc.name, item: url },
      ]
    : [
        // 루트를 가리키므로 이름도 사이트 이름이어야 합니다 (섹션 이름 아님)
        { "@type": "ListItem", position: 1, name: ROOT_SITE_NAME, item: ROOT_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: "생활 계산기 모음",
          item: `${CALC_URL}/calculators`,
        },
        { "@type": "ListItem", position: 3, name: calc.name, item: url },
      ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: calc.name,
        url,
        description: calc.metaDescription,
        applicationCategory: "UtilityApplication",
        operatingSystem: "All",
        browserRequirements: "Requires JavaScript",
        offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
        // 저작·발행 주체와 최종 점검일 — 근거 없는 계산기로 보이지 않게
        ...authorship(reviewed),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: breadcrumb,
      },
      // 화면에 보이는 FAQ 와 1:1 로 같은 내용을 구조화 데이터로도 냅니다
      // (도움말 페이지와 같은 원칙, 2026-11-20). 계산기 21개 중 20개가
      // 화면에는 FAQ 를 갖고 있는데 기계가 읽을 수 있는 형태로는 내지 않고 있었습니다.
      ...(calc.faq.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: calc.faq.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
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
          <Link href="/calculators" className="hover:text-accent">
            생활 계산기
          </Link>
          <span aria-hidden="true" className="mx-1.5">
            ›
          </span>
          <span className="text-[#a0a0b0]">{calc.group}</span>
        </nav>
        <h1 className="text-2xl font-bold text-accent mt-2">
          <span aria-hidden="true">{calc.icon}</span> {calc.h1 ?? calc.name}
        </h1>
        <p className="text-sm text-[#a0a0b0] mt-1">{calc.card}</p>
        <p className="text-[11px] text-[#707080] mt-2">
          최종 점검 {reviewed} · 공식 고시 요율 기준
        </p>
      </header>

      <main className="px-5 py-5">{children}</main>

      {/* 하우투 3단 — 문제 상황 → 단계별 계산 방법 → 주의사항 (2026-12-19).
          계산기마다 상황·숫자가 달라 howTo 가 있는 페이지만 그립니다. */}
      {calc.howTo && (
        <>
          <section className="px-5 pb-4">
            <div className="bg-card rounded-2xl p-5">
              <h2 className="text-base font-bold mb-3 text-accent">
                {calc.howTo.problemTitle}
              </h2>
              {calc.howTo.problem.map((p, i) => (
                <p
                  key={i}
                  className="text-sm text-[#a0a0b0] leading-relaxed mb-3 last:mb-0"
                >
                  {p}
                </p>
              ))}
            </div>
          </section>

          <section className="px-5 pb-4">
            <div className="bg-card rounded-2xl p-5">
              <h2 className="text-base font-bold mb-3 text-accent">
                {calc.howTo.stepsTitle}
              </h2>
              <ol className="space-y-4">
                {calc.howTo.steps.map((s, i) => (
                  <li key={i}>
                    <h3 className="text-sm font-bold mb-1.5">{s.title}</h3>
                    <p className="text-sm text-[#a0a0b0] leading-relaxed">
                      {s.body}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="px-5 pb-4">
            <div className="bg-card rounded-2xl p-5">
              <h2 className="text-base font-bold mb-3 text-accent">
                {calc.howTo.cautionTitle}
              </h2>
              <ul className="text-sm text-[#a0a0b0] leading-relaxed space-y-2">
                {calc.howTo.cautions.map((c, i) => (
                  <li key={i}>• {c}</li>
                ))}
              </ul>
            </div>
          </section>
        </>
      )}

      {/* SEO 콘텐츠 — 서버 렌더링, 크롤러가 읽을 수 있음 */}
      <section className="px-5 pb-4">
        <div className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold mb-3 text-accent">
            {calc.seo.heading}
          </h2>
          {calc.seo.paragraphs.map((p, i) => (
            <p
              key={i}
              className="text-sm text-[#a0a0b0] leading-relaxed mb-3 last:mb-0"
            >
              {p}
            </p>
          ))}
          <ul className="text-xs text-[#a0a0b0] leading-relaxed space-y-1.5 mt-4">
            {calc.seo.bullets.map((b, i) => (
              <li key={i}>• {b}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* 조건만 바꾼 계산 예시 — 결과 숫자를 어떻게 읽는지 남기는 자리 */}
      <WorkedExamples id={id} />

      {/* 계산 예시 표 — 서버 렌더링 */}
      {calc.table && (
        <section className="px-5 pb-4">
          <div className="bg-card rounded-2xl p-5">
            <h2 className="text-base font-bold mb-3 text-accent">
              {calc.table.title}
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#2a3a5a]">
                  {calc.table.headers.map((h, i) => (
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
                {calc.table.rows.map((row, i) => (
                  <tr key={i} className="border-b border-[#2a3a5a]/50">
                    {row.map((cell, j) => (
                      <td
                        key={j}
                        className={`py-2 ${
                          j === 0 ? "text-left text-[#a0a0b0]" : "text-right"
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {calc.table.note && (
              <p className="text-xs text-[#606070] mt-3 leading-relaxed">
                {calc.table.note}
              </p>
            )}
          </div>
        </section>
      )}

      {/* 두 번째 비교 표 — 조건을 바꾼 답. 이 표가 있는 계산기는 페이지 구성이
          다른 계산기와 달라집니다(2026-12-15). */}
      {calc.compareTable && (
        <section className="px-5 pb-4">
          <div className="bg-card rounded-2xl p-5">
            <h2 className="text-base font-bold mb-3 text-accent">
              {calc.compareTable.title}
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#2a3a5a]">
                  {calc.compareTable.headers.map((h, i) => (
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
                {calc.compareTable.rows.map((row, i) => (
                  <tr key={i} className="border-b border-[#2a3a5a]/50">
                    {row.map((cell, j) => (
                      <td
                        key={j}
                        className={`py-2 ${
                          j === 0 ? "text-left text-[#a0a0b0]" : "text-right tabular-nums"
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {calc.compareTable.note && (
              <p className="text-xs text-[#606070] mt-3 leading-relaxed">
                {calc.compareTable.note}
              </p>
            )}
          </div>
        </section>
      )}

      {/* FAQ — 서버 렌더링 */}
      <section className="px-5 pb-4">
        <div className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold mb-4 text-accent">
            자주 묻는 질문
          </h2>
          <div className="space-y-4">
            {calc.faq.map((f, i) => (
              <div key={i} id={`faq-${i + 1}`} className="scroll-mt-4">
                <h3 className="text-sm font-bold mb-1.5">Q. {f.q}</h3>
                <p className="text-sm text-[#a0a0b0] leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 티스토리 상세 가이드 — 같은 주제를 더 길게 다룬 운영 블로그 글(2027-01-02).
          계산기 → 티스토리 방향 링크입니다. data/calculators.ts 의 tistory 는
          전부 라이브 HTTP 200 을 확인한 글만 담습니다. */}
      {calc.tistory && calc.tistory.length > 0 && (
        <section className="px-5 pb-4">
          <div className="bg-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-accent mb-2">
              📝 티스토리 상세 가이드
            </h2>
            <ul className="space-y-1.5">
              {calc.tistory.map((t) => (
                <li key={t.url}>
                  <a
                    href={t.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-[#c0c8d8] hover:text-accent underline underline-offset-2 leading-relaxed break-keep"
                  >
                    {t.label} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* 광고·제휴는 설명·예시·FAQ를 다 읽은 뒤에 — 본문보다 광고가 먼저
          보이는 첫인상을 피합니다(애드센스 심사 대비). 쿠팡 캐러셀 iframe은
          Akamai 차단 시 에러 박스가 그대로 보여 네이티브 링크 카드를 씁니다. */}
      <div className="px-5 pb-4">
        <CoupangGoldbox className="mb-3" placement="calculator" />
        <AdBanner format="horizontal" />
        {/* 카카오 애드핏 — 매체 심사를 위해 실제 광고 요청이 필요합니다(components/AdFitBanner.tsx). */}
        <AdFitBanner className="mt-3" />
      </div>

      {/* 관련 계산기 — 내부 링크 */}
      {calc.related.length > 0 && (
        <section className="px-5 pb-4">
          <h2 className="text-base font-bold mb-3">관련 계산기</h2>
          <div className="grid grid-cols-2 gap-3">
            {calc.related.map((rid) => {
              const rel = getCalc(rid);
              return (
                <Link
                  key={rid}
                  href={`/calculators/${rid}`}
                  className="bg-card rounded-2xl p-4 transition-transform active:scale-[0.97] hover:brightness-110"
                >
                  <span aria-hidden="true" className="text-xl">
                    {rel.icon}
                  </span>
                  <p className="font-semibold text-sm mt-2">{rel.name}</p>
                  <p className="text-xs text-[#a0a0b0] mt-1">{rel.card}</p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 관련 가이드 — 지금까지 가이드→계산기 한 방향만 걸려 있어서
          계산기 20개에서 /guides로 나가는 링크가 하나도 없었습니다.
          짝은 guides.relatedCalcs를 뒤집어 찾으므로 따로 관리할 목록이 없습니다. */}
      {relatedGuides.length > 0 && (
        <section className="px-5 pb-4">
          <h2 className="text-base font-bold mb-3">제도가 궁금하다면</h2>
          <div className="space-y-2.5">
            {relatedGuides.map((g) => (
              <Link
                key={g.id}
                href={`/guides/${g.id}`}
                className="block bg-card rounded-2xl p-4 transition-transform active:scale-[0.98] hover:brightness-110"
              >
                <p className="font-semibold text-sm">
                  <span aria-hidden="true">{g.icon}</span> {g.title}
                </p>
                <p className="text-xs text-[#a0a0b0] mt-1.5 leading-relaxed line-clamp-2">
                  {g.description}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 관련 대처법 — 계산기에서 /help 로 가는 길이 없었습니다(2026-11-20).
          돈이 걸린 계산기를 쓰는 사람은 대개 그 상황을 이미 겪고 있습니다. */}
      <RelatedCards
        title="이 계산기가 나오는 상황"
        lead={`${calc.name}를 찾는 사람이 대개 그 상황을 이미 겪고 있습니다 — 지금 해야 할 일부터 보세요.`}
        items={relatedHelpItems}
      />

      {/* 공식 출처 — 계산 근거를 밝히는 신뢰 신호 (help 페이지와 같은 원칙) */}
      {sources.length > 0 && (
        <section className="px-5 pb-4">
          <div className="bg-card rounded-2xl p-5">
            <h2 className="text-sm font-bold mb-2 text-accent">🏛 계산 근거·공식 출처</h2>
            <ul className="space-y-1.5">
              {sources.map((s) => (
                <li key={s.url} className="text-xs text-[#a0a0b0] leading-relaxed">
                  ·{" "}
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener nofollow"
                    className="hover:text-accent underline underline-offset-2"
                  >
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-[11px] text-[#606070] leading-relaxed mt-3">
              {reviewed}에 {sources[0].name.split(" —")[0]}에서 확인한 값을 씁니다.
              {calc.name}는 조건을 단순화한 참고용이라, 실제 고지서·급여명세서와 숫자가
              다르면 그쪽을 기준으로 판단하고 위 기관 안내를 함께 보세요.
            </p>
          </div>
        </section>
      )}

      <div className="px-5 pb-6">
        <AdBanner format="horizontal" />
      </div>

      <footer className="px-5 py-4 text-center border-t border-[#2a3a5a]">
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mb-2">
          {/* 퀴즈 섹션은 2026-10에 색인에서 뺐습니다(lib/indexPolicy.ts).
              계산기에서 이어질 곳은 같은 주제인 상황별 대처법입니다. */}
          <Link
            href="/help"
            className="text-xs text-[#606070] hover:text-[#a0a0b0]"
          >
            급할 때 대처법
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
          <span className="text-xs text-[#606070]">|</span>
          <Link
            href="/terms"
            className="text-xs text-[#606070] hover:text-[#a0a0b0]"
          >
            이용약관
          </Link>
        </div>
      </footer>
    </div>
  );
}
