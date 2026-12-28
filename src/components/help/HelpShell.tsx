import { Children, isValidElement } from "react";
import Link from "next/link";
import AdBanner from "@/components/AdBanner";
import AdFitBanner from "@/components/AdFitBanner";
import CoupangGoldbox from "@/components/CoupangGoldbox";
import CoupangProducts from "@/components/CoupangProducts";
import SiteNav from "@/components/SiteNav";
import Playbook from "@/components/help/Playbook";
import Drill from "@/components/help/Drill";
import { Sec, secSlug } from "@/components/guides/GuideShell";
import RelatedCards, { calcItems, guideItems } from "@/components/RelatedCards";
import { linksForHelp } from "@/lib/crossLinks";
import { getHelp, footnoteFor } from "@/data/help";
import { CASES_CHECKED } from "@/data/helpCases";
import { helpGear, NO_SHOPPING, OWN_SHOPPING } from "@/data/helpGear";
import { casesFor } from "@/lib/helpCases";
import { playbookFor } from "@/data/helpPlaybooks";
import { drillFor } from "@/data/helpDrills";
import { ROOT_URL, INFO_SITE_NAME } from "@/lib/site";

// 급할때 생활안내 공용 셸 (서버 컴포넌트)
// 헤더 + 본문(children) + 광고 + 관련 안내 + 푸터, Article JSON-LD 포함
export default function HelpShell({
  id,
  children,
}: {
  id: string;
  children: React.ReactNode;
}) {
  const topic = getHelp(id);
  const url = `${ROOT_URL}/help/${id}`;
  const cases = casesFor(id);
  const gear = helpGear[id];
  // 이 상황에서 금액을 확인하는 계산기와 배경 제도 글 (lib/crossLinks.ts).
  // 짝이 정해진 글만 링크가 붙고, 나머지는 이 블록 자체가 나오지 않습니다.
  const crossed = linksForHelp(id);
  const toolItems = [...calcItems(crossed.calc), ...guideItems(crossed.guide)];

  // 본문의 Sec 제목을 모아 목차를 만듭니다. 클라이언트에서 DOM 을 훑지 않는 이유:
  // 이 목차의 목적 절반이 크롤러에게 하위 주제를 보여주는 것이라 서버 HTML 에
  // 들어 있어야 합니다. 최상위 Sec 만 셉니다(조건부·중첩은 대상 아님).
  // 시간표(Playbook)는 자기 안에서 Sec 을 그리므로, 페이지에 놓인 자리에서
  // 함께 세어 목차 순서가 실제 본문 순서와 어긋나지 않게 합니다.
  const playbook = playbookFor(id);
  const drill = drillFor(id);
  const sections = Children.toArray(children).flatMap((c) => {
    if (!isValidElement(c)) return [];
    if (c.type === Sec) {
      const props = c.props as { title: string; id?: string };
      return [{ title: props.title, anchor: props.id ?? secSlug(props.title) }];
    }
    if (playbook && c.type === Playbook) {
      return [
        { title: playbook.title, anchor: secSlug(playbook.title) },
      ];
    }
    if (drill && c.type === Drill) {
      return [{ title: drill.title, anchor: secSlug(drill.title) }];
    }
    return [];
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: topic.h1 ?? topic.title,
        description: topic.description,
        url,
        datePublished: topic.date,
        dateModified: topic.date,
        inLanguage: "ko",
        author: { "@type": "Organization", name: INFO_SITE_NAME },
        publisher: { "@type": "Organization", name: INFO_SITE_NAME },
        mainEntityOfPage: url,
      },
      // FAQ가 있는 페이지는 FAQPage 구조화 데이터 함께 출력
      ...(topic.faq && topic.faq.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: topic.faq.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ]
        : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: INFO_SITE_NAME, item: ROOT_URL },
          // 2단계였습니다 — /help 허브가 빠져 있어 28편이 홈 바로 밑에 매달린 것처럼
          // 보였고, 섹션이 하나의 묶음이라는 신호가 없었습니다.
          { "@type": "ListItem", position: 2, name: "급할 때 생활안내", item: `${ROOT_URL}/help` },
          { "@type": "ListItem", position: 3, name: topic.title, item: url },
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
        {/* 홈이 아니라 /help 허브로 — 28편이 허브로 되돌아가는 길이 없어
            크롤러에게도 사용자에게도 막다른 길이었습니다. 홈 링크는 푸터에 있습니다. */}
        <div className="flex items-center justify-between gap-3">
          <Link href="/help" className="text-sm text-[#a0a0b0] hover:text-accent">
            ← 상황별 대처법 전체
          </Link>
          {/* 영문판이 있는 10편은 메타데이터로 hreflang 만 선언하고 화면에는 링크가
              없었습니다. hreflang 은 신호일 뿐 크롤 경로가 아니라, /en 10편이
              허브 말고는 들어오는 길이 거의 없는 상태였습니다. */}
          {topic.enId && (
            <Link
              href={`/en/${topic.enId}`}
              hrefLang="en"
              className="shrink-0 text-xs rounded-full px-2.5 py-1 border border-[#2a3a5a] text-[#a0a0b0] hover:border-accent hover:text-accent"
            >
              English
            </Link>
          )}
        </div>
        <h1 className="text-2xl font-bold text-accent mt-2">
          <span aria-hidden="true">{topic.icon}</span> {topic.h1 ?? topic.title}
        </h1>
        <p className="text-sm text-[#a0a0b0] mt-1">{topic.description}</p>
        <p className="text-xs text-[#606070] mt-2">
          최종 확인·업데이트: {topic.date} · 공식기관 안내 기준
        </p>
      </header>

      <main className="px-5 py-5 flex-1 space-y-4">
        {/* 목차 — 급해서 들어온 사람이 자기 상황으로 바로 뛸 수 있게.
            검색 쪽 효과도 같습니다: 이 페이지가 다루는 하위 주제가 따로 주소를
            갖게 됩니다(h2 의 id). 2개 이하면 스크롤이 더 빠르니 내지 않습니다. */}
        {sections.length > 2 && (
          <nav
            aria-label="이 글의 차례"
            className="bg-card rounded-2xl p-5"
          >
            <h2 className="text-sm font-bold text-accent mb-2.5">
              무엇이 궁금하신가요
            </h2>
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

      {/* 실제로 있었던 일 — 공공기관·언론이 공개한 사례만. 원문 대조는
          scripts/check-help-cases.mjs. 사례가 없는 주제는 이 블록을 그리지 않습니다. */}
      {cases.length > 0 && (
        <section className="px-5 pb-4">
          <div className="bg-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-accent mb-1">
              📂 실제로 있었던 일
            </h2>
            <p className="text-[11px] text-[#606070] leading-relaxed mb-4 break-keep">
              {topic.title} 사례를 공공기관·언론 원문에서 그대로 옮겼습니다. 결과는 사정에
              따라 다릅니다.
            </p>
            <div className="space-y-5">
              {cases.map((c) => (
                <article
                  key={c.source.url + c.title}
                  className="border-l-2 border-[#2a3a5a] pl-3"
                >
                  <h3 className="text-sm font-semibold leading-snug break-keep">
                    {c.title}
                  </h3>
                  <p className="text-xs text-[#a0a0b0] leading-relaxed mt-2 break-keep">
                    {c.what}
                  </p>
                  <p className="text-xs text-[#c8d0e0] leading-relaxed mt-2 break-keep">
                    <span className="font-semibold text-accent">결과 </span>
                    {c.result}
                  </p>
                  {c.takeaway && (
                    <p className="text-xs text-[#c8d0e0] leading-relaxed mt-2 break-keep">
                      <span className="font-semibold text-[#8fa8d0]">챙길 것 </span>
                      {c.takeaway}
                    </p>
                  )}
                  <p className="text-[11px] text-[#606070] mt-2 break-keep">
                    {c.when && <>{c.when} · </>}
                    <a
                      href={c.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-accent"
                    >
                      {c.source.org} {c.source.title} ↗
                    </a>
                  </p>
                </article>
              ))}
            </div>
            <p className="text-[11px] text-[#606070] mt-4">
              사례 원문 대조: {CASES_CHECKED}
            </p>
          </div>
        </section>
      )}

      {/* FAQ — 실제로 많이 묻는 질문 (FAQPage 구조화 데이터와 1:1) */}
      {topic.faq && topic.faq.length > 0 && (
        <section className="px-5 pb-4">
          <div className="bg-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-accent mb-4">
              🙋 자주 묻는 질문
            </h2>
            <div className="space-y-4">
              {/* 질문은 h3 입니다 — p 였습니다. 문서 구조상 소제목이 맞고,
                  id 가 있어야 "이 질문" 하나를 가리킬 주소가 생깁니다. */}
              {topic.faq.map((f, i) => (
                <div key={f.q} id={`faq-${i + 1}`} className="scroll-mt-4">
                  <h3 className="text-sm font-semibold mb-1 break-keep">
                    Q. {f.q}
                  </h3>
                  <p className="text-xs text-[#a0a0b0] leading-relaxed break-keep">
                    {f.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 공식 출처 — 본문 근거 (E-E-A-T) */}
      {topic.sources && topic.sources.length > 0 && (
        <section className="px-5 pb-4">
          <div className="bg-[#16213e] rounded-2xl px-5 py-4">
            <h2 className="text-sm font-bold mb-2">🏛 공식 출처·참고</h2>
            <ul className="space-y-1">
              {topic.sources.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#8fa8d0] hover:text-accent underline break-all"
                  >
                    {s.name} ↗
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-xs text-[#606070] mt-2 break-keep">
              위 자료를 {topic.date}에 대조했습니다.{" "}
              {topic.sources[0].name.split(" —")[0]} 안내가 바뀌면 이 글의 번호와
              절차도 함께 고칩니다.
            </p>
          </div>
        </section>
      )}

      {/* 관련 안내 — 내부 링크 */}
      <section className="px-5 pb-4">
        <h2 className="text-base font-bold mb-3">이런 상황도 준비하세요</h2>
        <div className="grid grid-cols-1 gap-2">
          {topic.related.map((rid) => {
            const rel = getHelp(rid);
            return (
              <Link
                key={rid}
                href={`/help/${rid}`}
                className="flex items-center justify-between rounded-xl px-4 py-3 bg-card border border-[#2a3a5a] hover:border-accent transition-colors"
              >
                <span className="text-sm text-[#e8e8f0] font-semibold">
                  <span aria-hidden="true">{rel.icon}</span> {rel.title}
                </span>
                <span className="text-accent text-sm shrink-0 ml-2">→</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 같은 상황의 계산기·가이드 — /help 안에서만 맴돌던 링크를 넓힙니다.
          급한 일을 겪은 사람의 다음 질문은 대개 "그래서 얼마인가"입니다. */}
      <RelatedCards
        title="이 상황에서 금액을 확인하려면"
        lead={`${topic.title} 상황에서 바로 쓰는 계산기와, 그 숫자가 정해지는 기준을 쓴 글입니다.`}
        items={toolItems}
      />

      {/* 티스토리 상세 가이드 — 같은 주제를 더 길게 다룬 운영 블로그 글.
          도움말은 "지금 뭘 해야 하나"에 집중하고, 배경·사례는 티스토리로 넘깁니다.
          data/help.ts 의 tistory 는 전부 라이브 HTTP 200 을 확인한 글만 담습니다. */}
      {topic.tistory && topic.tistory.length > 0 && (
        <section className="px-5 pb-4">
          <div className="bg-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-accent mb-2">
              📝 티스토리 상세 가이드
            </h2>
            <ul className="space-y-1.5">
              {topic.tistory.map((t) => (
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

      {/* 광고·제휴는 콘텐츠가 끝난 뒤에 — 애드센스 심사 대비 배치.
          쇼핑 블록은 페이지당 하나: 상황에 맞는 물건이 정해진 주제는 그 상품만(data/helpGear.ts),
          위기 상황 주제(NO_SHOPPING)와 본문이 자체 블록을 가진 주제(OWN_SHOPPING)는 없음,
          나머지 11개는 프로모션 배너.
          2026-10: 범용 캐러셀(CoupangBanner)에서 CoupangGoldbox 로 교체했습니다 —
          캐러셀은 쿠팡 iframe 이라 클릭 추적이 아예 안 돼 성과를 알 수 없었습니다. */}
      <div className="px-5 pb-6">
        <AdBanner format="horizontal" />
        {/* 카카오 애드핏 — 매체 심사를 위해 실제 광고 요청이 필요합니다(components/AdFitBanner.tsx). */}
        <AdFitBanner className="mt-3" />
        {gear ? (
          <div className="mt-4">
            <CoupangProducts
              keywords={gear.map((g) => g.keyword)}
              notes={gear.map((g) => g.note)}
              must={gear.map((g) => g.must)}
              title="🧰 이 상황에 미리 있으면 좋은 것"
              placement={`help_gear_${id}`}
            />
          </div>
        ) : (
          !NO_SHOPPING.has(id) &&
          !OWN_SHOPPING.has(id) && (
            <CoupangGoldbox className="mt-4" placement="help_promo" />
          )
        )}
      </div>

      <footer className="px-5 py-4 text-center border-t border-[#2a3a5a]">
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mb-2">
          <Link href="/" className="text-xs text-[#606070] hover:text-[#a0a0b0]">
            급할때 생활안내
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
          {footnoteFor(id)}
        </p>
      </footer>
    </div>
  );
}
