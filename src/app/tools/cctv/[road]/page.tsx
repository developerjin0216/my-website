import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import HighwayViewer from "@/components/tools/HighwayViewer";
import CoupangProducts from "@/components/CoupangProducts";
import {
  HIGHWAYS,
  SNAPSHOT_DATE,
  camsOf,
  getHighway,
  junctionsOf,
  spanKmOf,
  stopsOf,
  worstGapOf,
} from "@/data/cctvHighways";
import { noteFor } from "@/data/cctvRoadNotes";
import { robotsFor } from "@/lib/indexPolicy";
import { CONTACT_EMAIL, ROOT_SITE_NAME, ROOT_URL } from "@/lib/site";

// 고속도로 노선별 실시간 CCTV — /tools/cctv/<slug>
//
// 이 라우트는 (hub) 그룹 밖에 있어서 ToolShell(지역별 CCTV 도구의 제목·안내·FAQ)을
// 물려받지 않습니다. 물려받으면 h1 이 둘이 되고 같은 안내문이 노선 20개에 복제됩니다.
// 페이지마다 다른 본문은 그 노선의 지점 목록과 그 목록에서 센 숫자들입니다.

export const dynamicParams = false;

export function generateStaticParams() {
  return HIGHWAYS.map((h) => ({ road: h.slug }));
}

const pathOf = (slug: string) => `/tools/cctv/${slug}`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ road: string }>;
}): Promise<Metadata> {
  const { road } = await params;
  const h = getHighway(road);
  if (!h) return {};
  const n = camsOf(h).length;
  // 제목에 '교통상황'을 넣는 이유: 이 질의로 1페이지를 차지한 글은 거의 전부
  // 제목에 '교통상황'을 쓰는데 우리만 '도로 상황'이었습니다(2026-11 SERP 확인).
  // 뜻은 같지만 사람들이 치는 말이 아니었습니다. 과장이 아니라 표현만 맞춘 것입니다.
  const title = `${h.name} 교통상황 실시간 CCTV ${n}곳 - 영상으로 바로 확인`;
  const description = `${h.name}에 설치된 CCTV ${n}곳을 노선 순서대로 정리했습니다. 지점을 누르면 실시간 영상이 바로 나옵니다 — 어디로 들어가는지 찾을 필요 없이 이 페이지에서 봅니다. 폭설·폭우·명절 귀성길에 가는 길 교통상황과 노면을 미리 확인하세요.`;
  const url = `${ROOT_URL}${pathOf(h.slug)}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    robots: robotsFor(pathOf(h.slug)),
    openGraph: {
      title,
      description,
      url,
      siteName: ROOT_SITE_NAME,
      locale: "ko_KR",
      type: "website",
    },
  };
}

/** 지점 이름에 든 단어로 센 숫자 — 이 노선 페이지만의 본문 */
function counts(names: string[]) {
  const has = (re: RegExp) => names.filter((n) => re.test(n));
  return {
    tunnel: has(/터널/),
    junction: has(/분기점|JC/i),
    restArea: has(/휴게소/),
    tollgate: has(/요금소|영업소|TG/i),
  };
}

export default async function HighwayPage({
  params,
}: {
  params: Promise<{ road: string }>;
}) {
  const { road } = await params;
  const h = getHighway(road);
  if (!h) notFound();

  const cams = camsOf(h);
  const names = cams.map((c) => c[0]);
  const c = counts(names);
  const others = HIGHWAYS.filter((x) => x.slug !== h.slug);
  const junctions = junctionsOf(h);
  const linked = junctions.filter((j) => j.meets.length > 0);
  const unlinked = junctions.filter((j) => j.meets.length === 0);
  const stops = stopsOf(h);
  const note = noteFor(h.slug);
  const span = Math.round(spanKmOf(h));
  const gap = worstGapOf(h);
  const url = `${ROOT_URL}${pathOf(h.slug)}`;

  // 2026-12-19 — 대표 노선에만 적어 둔 구간 안내·FAQ (data/cctvRoadNotes.ts).
  // FAQ 답변의 {name}·{count}·{snapshot} 은 지금 이 페이지의 값으로 치환합니다.
  const faq = (note?.faq ?? []).map((f) => ({
    q: f.q,
    a: f.a
      .replace(/\{name\}/g, h.name)
      .replace(/\{count\}/g, String(cams.length))
      .replace(/\{snapshot\}/g, SNAPSHOT_DATE),
  }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: ROOT_SITE_NAME, item: ROOT_URL },
          { "@type": "ListItem", position: 2, name: "전국 도로 CCTV", item: `${ROOT_URL}/tools/cctv` },
          { "@type": "ListItem", position: 3, name: `${h.name} CCTV`, item: url },
        ],
      },
      ...(faq.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: faq.map((f) => ({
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

      <header className="bg-header px-5 py-5">
        <Link href="/tools/cctv" className="text-sm text-[#a0a0b0] hover:text-accent">
          ← 전국 도로 CCTV
        </Link>
        <h1 className="text-2xl font-bold text-accent mt-2">
          {h.name} 실시간 CCTV
        </h1>
        <p className="text-sm text-[#a0a0b0] mt-1 leading-relaxed break-keep">
          {h.name}에 설치된 CCTV {cams.length}곳입니다. 한쪽 끝 &lsquo;{names[0]}&rsquo;부터
          반대쪽 끝 &lsquo;{names[names.length - 1]}&rsquo;까지 노선 순서대로 놓았고,
          지점을 누르면 지금 영상이 나옵니다.
        </p>
      </header>

      <main className="px-5 py-5 flex-1 space-y-4">
        <HighwayViewer line={h.line} name={h.name} cams={cams} />

        {/* 뷰어 바로 아래 — ToolShell 이 도구 본체 직후에 배너를 두는 것과 같은 자리.
            이 페이지에는 다른 쇼핑 블록이 없습니다(페이지당 하나). 노선 페이지를 보는
            사람은 눈·비 오는 날 그 길을 가려는 사람이라 겨울 차량 용품으로 좁혔습니다.
            키워드·문구는 helpGear 원칙과 같습니다 — 본문이 권하는 물건, 효능 주장 없음. */}
        <CoupangProducts
          keywords={["스노우체인", "점프스타터", "차량용 담요", "블랙박스"]}
          notes={[
            `${h.name}에 눈이 보이면 체인은 들어가기 전에 끼우는 물건입니다. 트렁크에 있어야 쓸 수 있습니다.`,
            "추운 아침 시동이 안 걸릴 때 다른 차 없이 거는 용도입니다 — 겨울 차 시동 안내의 점프 순서와 같습니다.",
            "눈길에 갇혀 구조를 기다릴 때 차 안에서 체온을 지키는 용도입니다.",
            "주차 중 긁힘과 사고 다툼에서 첫 번째 증거입니다 — 교통사고 안내가 권하는 그 물건.",
          ]}
          title="🧰 눈길 가기 전에 트렁크에 있어야 하는 것"
          placement="cctv_road"
        />

        <section className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold text-accent mb-3">
            {h.name} CCTV 한눈에 보기
          </h2>
          <ul className="text-sm text-[#c0c8d8] leading-relaxed space-y-1.5 break-keep">
            <li>· 전체 {cams.length}곳 (지점 목록 기준일 {SNAPSHOT_DATE})</li>
            {c.tunnel.length > 0 && <li>· 이름에 &lsquo;터널&rsquo;이 들어간 지점 {c.tunnel.length}곳</li>}
            {c.junction.length > 0 && (
              <li>
                · 분기점 근처 {c.junction.length}곳 — {h.name}이 다른 고속도로와 갈라지는
                곳이고, 이어지는 노선은 아래에 정리했습니다
              </li>
            )}
            {c.restArea.length > 0 && <li>· 휴게소 근처 {c.restArea.length}곳</li>}
            {c.tollgate.length > 0 && <li>· 요금소·영업소 근처 {c.tollgate.length}곳</li>}
          </ul>
          <p className="text-xs text-[#8a90a0] leading-relaxed mt-3 break-keep">
            같은 이름 뒤 숫자(터널1·터널2)는 한 구간에 카메라가 여러 대 있다는 뜻입니다.
          </p>
        </section>

        {/* 노선마다 다른 숫자 — 좌표에서 계산합니다(data/cctvHighways.ts spanKmOf·worstGapOf).
            예전에는 이 자리에 20개 노선이 글자까지 같은 안내문이 있었습니다. */}
        <section className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold text-accent mb-3">
            {h.name} 구간 정보
          </h2>
          {note && (
            <p className="text-sm text-[#c0c8d8] leading-relaxed mb-3 break-keep">
              {note.about}
            </p>
          )}
          <ul className="text-sm text-[#c0c8d8] leading-relaxed space-y-1.5 break-keep">
            <li>
              · 첫 지점 &lsquo;{names[0]}&rsquo;에서 마지막 &lsquo;
              {names[names.length - 1]}&rsquo;까지 약 {span.toLocaleString("ko-KR")} km
            </li>
            <li>
              · 그 구간에 카메라 {cams.length}곳 — 평균{" "}
              {(span / Math.max(1, cams.length - 1)).toFixed(1)} km마다 1곳
            </li>
            <li>
              · 가장 먼 이웃 지점은 &lsquo;{gap.from}&rsquo;~&lsquo;{gap.to}&rsquo;
              약 {Math.round(gap.km).toLocaleString("ko-KR")} km — 이 구간만 카메라가
              비어 있습니다
            </li>
          </ul>
          <p className="text-[11px] text-[#606070] mt-2">
            거리·간격은 지점 좌표에서 계산한 값입니다.
          </p>
        </section>

        {/* 그 노선에서 실제로 반복되는 조건 — data/cctvRoadNotes.ts */}
        {note && (
          <section className="bg-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-accent mb-3">
              {h.name} 영상 볼 때 먼저 확인할 것
            </h2>
            <p className="text-sm text-[#c0c8d8] leading-relaxed break-keep">
              {note.watch}
            </p>
          </section>
        )}

        {/* 2026-12-19 — 노선별 구간 안내(대표 노선만). 노선 이름·지점 이름으로 확인되는
            사실과 일반적인 운전 주의만 적습니다. */}
        {note?.sections?.map((s) => (
          <section key={s.heading} className="bg-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-accent mb-3">{s.heading}</h2>
            <div className="space-y-2">
              {s.paragraphs.map((p, i) => (
                <p key={i} className="text-sm text-[#c0c8d8] leading-relaxed break-keep">
                  {p}
                </p>
              ))}
            </div>
          </section>
        ))}

        {/* 2026-12-19 — 노선별 FAQ(대표 노선만) + FAQPage 구조화 데이터 */}
        {faq.length > 0 && (
          <section className="bg-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-accent mb-3">자주 묻는 질문</h2>
            <div className="space-y-4">
              {faq.map((f) => (
                <div key={f.q}>
                  <h3 className="text-sm font-semibold text-[#e8e8f0] mb-1 break-keep">
                    Q. {f.q}
                  </h3>
                  <p className="text-sm text-[#a0a0b0] leading-relaxed break-keep">{f.a}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 노선마다 다른 본문 — 지점 이름에서만 뽑습니다(data/cctvHighways.ts junctionsOf).
            두 노선의 지점 목록에 같은 분기점 이름이 있으면 그 둘은 거기서 만납니다. */}
        {junctions.length > 0 && (
          <section className="bg-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-accent mb-3">
              {h.name}과 만나는 고속도로
            </h2>
            {linked.length > 0 && (
              <ul className="text-sm text-[#c0c8d8] leading-relaxed space-y-1.5 break-keep">
                {linked.map((j) => (
                  <li key={j.label}>
                    · <strong className="text-[#e8e8f0]">{j.label}</strong> —{" "}
                    {j.meets.map((m, i) => (
                      <span key={m.slug}>
                        {i > 0 && ", "}
                        <Link href={pathOf(m.slug)} className="text-accent underline">
                          {m.name}
                        </Link>
                      </span>
                    ))}
                  </li>
                ))}
              </ul>
            )}
            {unlinked.length > 0 && (
              <p className="text-sm text-[#c0c8d8] leading-relaxed mt-2 break-keep">
                그 밖에 {unlinked.map((j) => j.label).join(", ")}에도 카메라가 있습니다.
              </p>
            )}
          </section>
        )}

        {(stops.rest.length > 0 || stops.shelters.length > 0) && (
          <section className="bg-card rounded-2xl p-5">
            <h2 className="text-base font-bold text-accent mb-3">
              {h.name} 휴게소·졸음쉼터 CCTV
            </h2>
            {stops.rest.length > 0 && (
              <p className="text-sm text-[#c0c8d8] leading-relaxed break-keep">
                <strong className="text-[#e8e8f0]">휴게소 {stops.rest.length}곳</strong>:{" "}
                {stops.rest.join(", ")}
              </p>
            )}
            {stops.shelters.length > 0 && (
              <p className="text-sm text-[#c0c8d8] leading-relaxed mt-2 break-keep">
                <strong className="text-[#e8e8f0]">졸음쉼터 {stops.shelters.length}곳</strong>:{" "}
                {stops.shelters.join(", ")}
              </p>
            )}
            <p className="text-xs text-[#8a90a0] leading-relaxed mt-3 break-keep">
              위 목록에서 &lsquo;{stops.rest[0] ?? stops.shelters[0]}&rsquo; 이름을 누르면
              그 앞뒤 노면이 바로 나옵니다.
            </p>
          </section>
        )}

        <section className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold text-accent mb-3">다른 고속도로</h2>
          <div className="flex flex-wrap gap-1.5">
            {others.map((x) => (
              <Link
                key={x.slug}
                href={pathOf(x.slug)}
                className="text-xs rounded-full px-3 py-1.5 border border-[#2a3a5a] bg-[#16213e] text-[#c0c8d8] hover:border-accent"
              >
                {x.name}
              </Link>
            ))}
          </div>
          <p className="text-xs text-[#8a90a0] mt-3">
            국도까지 지역별로 보려면{" "}
            <Link href="/tools/cctv" className="underline hover:text-accent">
              전국 도로 CCTV
            </Link>
            에서 지역을 고르세요. 산 위 날씨는{" "}
            <Link href="/tools/cctv/national-parks" className="underline hover:text-accent">
              국립공원 실시간 CCTV
            </Link>
            에 있습니다.
          </p>
        </section>

        {/* 영상을 보고 나서 필요해지는 것들 — 노선 이름을 넣어 20개 페이지가
            같은 문장을 복제하지 않게 합니다. */}
        <section className="bg-card rounded-2xl p-5">
          <h2 className="text-base font-bold text-accent mb-3">
            {h.name}에서 일이 생겼다면
          </h2>
          <ul className="text-sm text-[#c0c8d8] leading-relaxed space-y-2 break-keep">
            <li>
              ·{" "}
              <Link href="/help/car-accident" className="text-accent underline">
                교통사고 직후 순서
              </Link>{" "}
              — 갓길로 옮기기부터
            </li>
            <li>
              ·{" "}
              <Link href="/help/natural-disaster" className="text-accent underline">
                대설·호우 행동요령
              </Link>{" "}
              — 통제구간 우회로 먼저
            </li>
            <li>
              ·{" "}
              <Link href="/help/emergency-numbers" className="text-accent underline">
                긴급 전화번호
              </Link>{" "}
              — 한국도로공사 1588-2504
            </li>
          </ul>
        </section>

        {/* 공식 출처 — 영상과 지점 목록의 출처를 다른 섹션과 같은 블록으로 밝힙니다 */}
        <section className="bg-card rounded-2xl p-5">
          <h2 className="text-sm font-bold mb-2 text-accent">🏛 공식 출처·참고</h2>
          <ul className="space-y-1.5 text-xs text-[#a0a0b0] leading-relaxed break-keep">
            <li>
              <a
                href="https://www.its.go.kr"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-accent"
              >
                국토교통부 국가교통정보센터(ITS) — 실시간 CCTV·교통정보 (지점 목록 기준일 {SNAPSHOT_DATE})
              </a>
            </li>
            <li>
              <a
                href="https://www.ex.co.kr"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-accent"
              >
                한국도로공사 — 고속도로 교통정보·긴급 견인 1588-2504
              </a>
            </li>
          </ul>
        </section>

        <p className="text-[11px] text-[#606070] leading-relaxed px-1 break-keep">
          영상 주소는 2시간 뒤 만료됩니다. 재생되지 않는 지점은 다시 누릅니다.
        </p>
      </main>

      <footer className="text-center text-xs text-[#606070] pb-8 space-y-2">
        <p>
          <Link href="/" className="hover:text-accent">8282114 생활안내</Link>
          {" · "}
          <Link href="/help" className="hover:text-accent">급할 때 대처법</Link>
          {" · "}
          <Link href="/calculators" className="hover:text-accent">생활 계산기</Link>
        </p>
        <p>
          <Link href="/about" className="hover:text-accent">소개</Link>
          {" · "}
          <Link href="/contact" className="hover:text-accent">문의</Link>
          {" · "}
          <Link href="/privacy" className="hover:text-accent">개인정보처리방침</Link>
        </p>
        <p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-accent">
            {CONTACT_EMAIL}
          </a>
        </p>
      </footer>
    </div>
  );
}
