import type { Metadata } from "next";
import Link from "next/link";
import AdBanner from "@/components/AdBanner";
import EditorialImage from "@/components/EditorialImage";
import { editorialOgImage } from "@/data/editorial";
import { enGuides, EN_SITE_NAME } from "@/data/guidesEn";
import { ROOT_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${EN_SITE_NAME} - Practical English Guides for Living in Korea` },
  description:
    "Emergency numbers, night hospitals, lost cards, rental deposit safety and phone scams — practical, sourced guides in English for foreigners in Korea.",
  alternates: {
    canonical: `${ROOT_URL}/en`,
    languages: {
      en: `${ROOT_URL}/en`,
      ko: ROOT_URL,
      "x-default": `${ROOT_URL}/en`,
    },
  },
  openGraph: {
    title: `${EN_SITE_NAME} - English Guides for Living in Korea`,
    description:
      "Emergency numbers, night pharmacies, lost property, rental safety, and scam defense — for foreigners in Korea.",
    url: `${ROOT_URL}/en`,
    siteName: EN_SITE_NAME,
    locale: "en_US",
    type: "website",
    images: editorialOgImage("/en")
      ? [editorialOgImage("/en")!]
      : [{ url: `${ROOT_URL}/opengraph-image`, width: 1200, height: 630 }],
  },
};

// 2026-12-21 — 영문 허브 본문 보강. 카드 목록과 짧은 안내만으로는 본문이 2,700자 안팎이라
// "가치가 별로 없는 콘텐츠" 기준에 걸릴 여지가 있었습니다. 이 허브에서 자주 나오는 질문을
// 영어로 직접 쓰고(기계 번역이 아니라 영문판 집필) FAQPage 구조화 데이터로 함께 냅니다.
const EN_FAQ: { q: string; a: string }[] = [
  {
    q: "Who are these guides for?",
    a: "They are written for foreigners living in, working in, or visiting Korea — tourists, students, E-9 and other workers, and long-term residents — who need the practical steps and phone numbers when something goes wrong.",
  },
  {
    q: "Are the English guides machine-translated?",
    a: "No. Each guide is an English edition written for non-Korean speakers from official sources — police, fire, immigration and financial regulators — and adapted rather than translated line by line.",
  },
  {
    q: "Do I need to speak Korean to use them?",
    a: "No. Every guide lists English-capable help lines such as 1330, 1345 and BBB Korea, and explains what to say when the person who answers does not speak English.",
  },
  {
    q: "How current are the phone numbers and rules?",
    a: "Each guide shows the date it was last checked against official sources. When a hotline or rule changes, we re-verify the guide and update that date.",
  },
];

export default function EnHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: EN_SITE_NAME,
        url: `${ROOT_URL}/en`,
        description:
          "Practical English guides for emergencies and everyday problems in Korea",
        inLanguage: "en",
      },
      {
        "@type": "FAQPage",
        mainEntity: EN_FAQ.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="flex flex-col min-h-screen page-shell px-5 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <header className="text-center mb-6">
        <h1 className="text-2xl font-bold text-accent">{EN_SITE_NAME}</h1>
        <p className="text-sm text-[#a0a0b0] mt-2 leading-relaxed">
          When something goes wrong in Korea and every website is in Korean —
          start here. Practical, sourced, written for foreigners.
        </p>
      </header>

      <EditorialImage path="/en" className="mb-6" />

      {/* 2026-11: 슬랭 사전 배너를 이 자리에서 뺐습니다.
          /en 에서 가장 눈에 띄는 요소가 색인 대상이 아닌 53개짜리 섹션으로
          가고 있었습니다. /en 은 plan B 후보(구글 우선 독자)이고, 그 가치는
          긴급 가이드에 있습니다. 슬랭으로 가는 길은 목록 아래 한 줄로 남깁니다. */}
      <div className="flex flex-col gap-3 mb-6">
        {enGuides.map((g) => (
          <Link
            key={g.id}
            href={`/en/${g.id}`}
            className="bg-card rounded-2xl p-4 border border-[#2a3a5a] hover:border-accent transition-colors"
          >
            <p className="text-base font-bold text-[#e8e8f0]">
              {g.icon} {g.title}
            </p>
            <p className="text-xs text-[#a0a0b0] mt-1.5 leading-relaxed">
              {g.description}
            </p>
          </Link>
        ))}
      </div>

      <div className="mb-6">
        <AdBanner format="horizontal" />
      </div>

      <section className="bg-card rounded-2xl p-5 mb-6">
        <h2 className="text-base font-bold text-accent mb-3">
          About these guides
        </h2>
        <p className="text-xs text-[#a0a0b0] leading-relaxed mb-2">
          Each guide is written from official Korean sources — police, fire,
          immigration, financial regulators — with the phone numbers and steps
          that actually work for non-Korean speakers, verified and dated. They
          are English editions of our Korean emergency-help site, adapted for
          foreigners rather than machine-translated.
        </p>
        <p className="text-xs text-[#606070] leading-relaxed">
          Something missing or out of date? Tell us via the{" "}
          <Link href="/contact" className="underline hover:text-accent">
            contact page
          </Link>
          .
        </p>
      </section>

      <section className="bg-card rounded-2xl p-5 mb-6">
        <h2 className="text-base font-bold text-accent mb-3">
          Common questions
        </h2>
        <div className="space-y-4">
          {EN_FAQ.map((f) => (
            <div key={f.q}>
              <h3 className="text-sm font-semibold text-[#e8e8f0] mb-1">
                Q. {f.q}
              </h3>
              <p className="text-xs text-[#a0a0b0] leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <Link
        href="/"
        className="flex items-center justify-between rounded-xl px-4 py-3 mb-6 bg-card border border-[#2a3a5a] hover:border-accent transition-colors"
      >
        <span className="text-sm text-[#a0a0b0]">
          🇰🇷 <span className="font-semibold text-[#e8e8f0]">한국어 사이트</span>
          {" — "}26 guides in Korean
        </span>
        <span className="text-accent text-sm shrink-0 ml-2">→</span>
      </Link>

      <AdBanner format="horizontal" />
    </div>
  );
}
