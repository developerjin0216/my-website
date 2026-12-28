"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import EditorialImage from "@/components/EditorialImage";
import { Card, Notice, useUrlState } from "@/components/calculators/ui";
import {
  AGE_OPTIONS,
  REGION_OPTIONS,
  INCOME_OPTIONS,
  JOB_OPTIONS,
  HOUSING_OPTIONS,
  TOPIC_OPTIONS,
  ALL_TOPICS,
  ALL_TOPICS_PARAM,
  DEFAULT_PROFILE,
  findBenefits,
  topicsParam,
  parseTopics,
  pickOption,
  shareUrl,
  buildShareText,
  REGION_TIPS,
  daysToYearEnd,
  FINDER_URL,
  type Profile,
  type Topic,
  type Option,
} from "@/data/benefitFinder";

// 「10초 정부지원금·절세 파인더」 — 5단계 클릭으로 내 조건에 맞는 항목을 추립니다.
// 첫 화면은 기본 조건(청년·서울·3,000~5,500만원·직장인·월세)으로 결과가 서버 렌더링되고,
// 마운트 뒤 URL 쿼리(?age=…&income=…)가 있으면 그 조건으로 한 번 바뀝니다(useUrlState).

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

async function copyToClipboard(text: string): Promise<boolean> {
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

function OptionPills<T extends string>({
  options,
  value,
  onChange,
  columns = 3,
}: {
  options: Option<T>[];
  value: T;
  onChange: (v: T) => void;
  columns?: 2 | 3 | 4;
}) {
  const gridCls =
    columns === 4
      ? "grid-cols-2 sm:grid-cols-4"
      : columns === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : "grid-cols-3";
  return (
    <div className={`grid ${gridCls} gap-2`}>
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`rounded-xl px-2 py-2.5 text-xs sm:text-sm font-semibold leading-snug transition-colors border ${
              active
                ? "bg-accent text-[#1a1a2e] border-accent"
                : "bg-[#16213e] text-[#a0a0b0] border-[#2a3a5a] hover:brightness-110"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function StepTitle({
  step,
  title,
  hint,
}: {
  step: number;
  title: string;
  hint?: string;
}) {
  return (
    <div className="flex items-baseline gap-2 mb-2">
      <span
        aria-hidden="true"
        className="shrink-0 w-5 h-5 rounded-full bg-accent/20 text-accent text-[11px] font-bold flex items-center justify-center"
      >
        {step}
      </span>
      <span className="text-sm font-bold text-[#e8e8f0]">{title}</span>
      {hint && <span className="text-[11px] text-[#606070]">{hint}</span>}
    </div>
  );
}

function BenefitFinder() {
  const [ageRaw, setAgeRaw] = useUrlState("age", DEFAULT_PROFILE.age);
  const [regionRaw, setRegionRaw] = useUrlState("region", DEFAULT_PROFILE.region);
  const [incomeRaw, setIncomeRaw] = useUrlState("income", DEFAULT_PROFILE.income);
  const [jobRaw, setJobRaw] = useUrlState("job", DEFAULT_PROFILE.job);
  const [housingRaw, setHousingRaw] = useUrlState("housing", DEFAULT_PROFILE.housing);
  const [topicsRaw, setTopicsRaw] = useUrlState("topics", ALL_TOPICS_PARAM);

  const [copied, setCopied] = useState(false);
  const [shareMsg, setShareMsg] = useState("");
  const [dday, setDday] = useState<number | null>(null);

  // 마감 D-day는 사용자 기기의 오늘 날짜로 계산합니다(서버 렌더링에는 넣지 않아 하이드레이션 차이를 피합니다).
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDday(daysToYearEnd(Date.now()));
  }, []);

  const profile: Profile = {
    age: pickOption(ageRaw, AGE_OPTIONS, DEFAULT_PROFILE.age),
    region: pickOption(regionRaw, REGION_OPTIONS, DEFAULT_PROFILE.region),
    income: pickOption(incomeRaw, INCOME_OPTIONS, DEFAULT_PROFILE.income),
    job: pickOption(jobRaw, JOB_OPTIONS, DEFAULT_PROFILE.job),
    housing: pickOption(housingRaw, HOUSING_OPTIONS, DEFAULT_PROFILE.housing),
    topics: parseTopics(topicsRaw),
  };

  const { matched, excluded } = findBenefits(profile);
  const url = shareUrl(profile);
  const oneLine = `${buildShareText(profile, matched)} 👉 ${url}`;

  const toggleTopic = (topic: Topic) => {
    const current = profile.topics;
    let next: Topic[];
    if (current.includes(topic)) {
      next = current.filter((t) => t !== topic);
      if (next.length === 0) next = ALL_TOPICS; // 모두 해제하면 전체로 되돌립니다
    } else {
      next = [...current, topic];
    }
    setTopicsRaw(topicsParam(next));
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(oneLine);
    setCopied(ok);
    setShareMsg("");
    if (ok) setTimeout(() => setCopied(false), 2200);
  };

  const handleShare = async () => {
    const liveUrl =
      typeof window !== "undefined" ? window.location.href : url;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "10초 정부지원금·절세 파인더",
          text: buildShareText(profile, matched),
          url: liveUrl,
        });
        return;
      } catch (e) {
        if ((e as Error)?.name === "AbortError") return;
      }
    }
    const ok = await copyToClipboard(liveUrl);
    setShareMsg(
      ok
        ? "✓ 조건 링크가 복사되었습니다"
        : "복사에 실패했습니다. 주소창의 주소를 직접 복사해 주세요."
    );
    setTimeout(() => setShareMsg(""), 2500);
  };

  const allSelected = ALL_TOPICS.every((t) => profile.topics.includes(t));

  return (
    <>
      <EditorialImage path="/calculators/benefit-finder" className="mb-4" />
      {dday !== null && dday >= 0 && (
        <div className="rounded-2xl border border-accent/50 bg-[#16213e] px-4 py-3 mb-4">
          <p className="text-sm font-bold text-accent">
            ⏳ 2026년 귀속 연말정산 마감{" "}
            {dday === 0 ? "오늘 (12월 31일)" : `D-${dday}`}
          </p>
          <p className="text-xs text-[#a0a0b0] mt-1 leading-relaxed break-keep">
            12월 31일(목) 입금·결제 완료분까지 2026년 귀속으로 인정됩니다.
            홈택스 연말정산 미리보기는 12월 18일에 끝났지만 실제 마감은 12월
            31일입니다.
          </p>
        </div>
      )}

      <Card>
        <p className="text-sm font-bold text-[#e8e8f0] mb-1">
          조건을 5번 누르면 끝 — 텍스트 입력 없이 바로 추려 드립니다
        </p>
        <p className="text-[11px] text-[#8a90a0] mb-4 leading-relaxed">
          고른 조건은 주소(URL)에 그대로 담겨, 링크를 보내면 같은 결과가 열립니다.
        </p>

        <div className="space-y-5">
          <div>
            <StepTitle step={1} title="나이·세대" />
            <OptionPills
              options={AGE_OPTIONS}
              value={profile.age}
              onChange={setAgeRaw}
            />
          </div>

          <div>
            <StepTitle step={2} title="거주 지역" />
            <OptionPills
              options={REGION_OPTIONS}
              value={profile.region}
              onChange={setRegionRaw}
            />
          </div>

          <div>
            <StepTitle
              step={3}
              title="연봉·소득 구간"
              hint="직장인은 총급여, 프리랜서는 사업소득"
            />
            <OptionPills
              options={INCOME_OPTIONS}
              value={profile.income}
              onChange={setIncomeRaw}
              columns={4}
            />
            <div className="mt-2.5">
              <p className="text-[11px] text-[#8a90a0] mb-1.5">일하는 방식</p>
              <OptionPills
                options={JOB_OPTIONS}
                value={profile.job}
                onChange={setJobRaw}
                columns={2}
              />
            </div>
          </div>

          <div>
            <StepTitle step={4} title="주거 형태" hint="12월 31일 기준" />
            <OptionPills
              options={HOUSING_OPTIONS}
              value={profile.housing}
              onChange={setHousingRaw}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-baseline gap-2">
                <span
                  aria-hidden="true"
                  className="shrink-0 w-5 h-5 rounded-full bg-accent/20 text-accent text-[11px] font-bold flex items-center justify-center"
                >
                  5
                </span>
                <span className="text-sm font-bold text-[#e8e8f0]">
                  관심 분야
                </span>
                <span className="text-[11px] text-[#606070]">
                  여러 개 고를 수 있어요
                </span>
              </div>
              <button
                type="button"
                onClick={() => setTopicsRaw(ALL_TOPICS_PARAM)}
                aria-pressed={allSelected}
                className={`text-[11px] rounded-lg px-2 py-1 border transition-colors ${
                  allSelected
                    ? "border-accent text-accent"
                    : "border-[#2a3a5a] text-[#8a90a0] hover:border-accent"
                }`}
              >
                전체
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {TOPIC_OPTIONS.map((opt) => {
                const active = profile.topics.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleTopic(opt.value)}
                    className={`rounded-xl px-2 py-2.5 text-xs sm:text-sm font-semibold transition-colors border ${
                      active
                        ? "bg-accent text-[#1a1a2e] border-accent"
                        : "bg-[#16213e] text-[#a0a0b0] border-[#2a3a5a] hover:brightness-110"
                    }`}
                  >
                    {active ? "✓ " : ""}
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </Card>

      <Card className="mt-4">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-sm text-[#a0a0b0]">내 조건에 맞는 항목</p>
            <p className="text-3xl font-bold text-accent mt-0.5">
              {matched.length}
              <span className="text-base font-semibold text-[#e8e8f0] ml-1">
                개
              </span>
            </p>
          </div>
          <span className="text-[11px] text-[#707080] text-right leading-relaxed break-keep">
            2026년 12월 기준
            <br />
            공개 제도·공고 반영
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {[
            AGE_OPTIONS.find((o) => o.value === profile.age)?.label,
            REGION_OPTIONS.find((o) => o.value === profile.region)?.label,
            INCOME_OPTIONS.find((o) => o.value === profile.income)?.label,
            JOB_OPTIONS.find((o) => o.value === profile.job)?.label,
            HOUSING_OPTIONS.find((o) => o.value === profile.housing)?.label,
          ].map((label) => (
            <span
              key={label}
              className="rounded-lg bg-[#16213e] border border-[#2a3a5a] px-2 py-1 text-[11px] text-[#c0c8d8]"
            >
              {label}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-2.5 mt-4">
          <button
            type="button"
            onClick={handleCopy}
            className="w-full py-2.5 rounded-xl bg-[#16213e] border border-[#2a3a5a] text-sm font-semibold text-accent hover:border-accent transition-colors active:scale-[0.98]"
          >
            {copied ? "✓ 요약이 복사되었습니다" : "📋 결과 한 줄 요약 복사"}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="w-full py-2.5 rounded-xl bg-[#16213e] border border-[#2a3a5a] text-sm font-semibold text-accent hover:border-accent transition-colors active:scale-[0.98]"
          >
            🔗 조건 링크 공유하기
          </button>
          <p
            aria-live="polite"
            className={`text-xs text-center min-h-[1rem] ${
              shareMsg ? "text-[#22C55E]" : "text-transparent"
            }`}
          >
            {shareMsg || " "}
          </p>
        </div>
        <p className="text-[11px] text-[#606070] leading-relaxed mt-1 break-keep">
          복사 문구 예시: {oneLine}
        </p>
      </Card>

      {matched.length === 0 && (
        <Card className="mt-4">
          <p className="text-sm text-[#a0a0b0] text-center py-2 leading-relaxed break-keep">
            지금 고른 조건과 관심 분야에 맞는 항목이 없습니다. 다른 관심 분야를
            골라 보거나 아래 &lsquo;조건에 맞지 않아 뺀 항목&rsquo;에서 이유를
            확인하세요.
          </p>
        </Card>
      )}

      <div className="space-y-3 mt-4">
        {matched.map((item) => {
          const showDday =
            item.yearEndDeadline && dday !== null && dday >= 0;
          return (
            <article
              key={item.id}
              id={`finder-${item.id}`}
              className="bg-card rounded-2xl p-5"
            >
              <div className="flex items-start gap-3">
                <span aria-hidden="true" className="text-2xl shrink-0">
                  {item.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base font-bold text-[#e8e8f0] leading-snug break-keep">
                      {item.title}
                    </h2>
                    {showDday && (
                      <span className="shrink-0 rounded-full bg-accent/20 text-accent text-[11px] font-bold px-2 py-0.5">
                        {dday === 0 ? "오늘 마감" : `D-${dday}`}
                      </span>
                    )}
                    {item.badge && (
                      <span className="shrink-0 rounded-full bg-[#16213e] border border-[#2a3a5a] text-[#c0c8d8] text-[11px] px-2 py-0.5">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#c0c8d8] mt-2 leading-relaxed break-keep">
                    {item.summary}
                  </p>
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-[#16213e] px-3.5 py-2.5">
                <p className="text-[11px] font-semibold text-accent mb-1">
                  ✓ 내 조건에 해당하는 이유
                </p>
                <p className="text-xs text-[#c0c8d8] leading-relaxed break-keep">
                  {item.reason(profile)}
                </p>
              </div>

              <p className="text-[11px] text-[#8a90a0] leading-relaxed mt-2.5 break-keep">
                ⚠ {item.caution}
              </p>

              <div className="flex flex-wrap gap-2 mt-3">
                {item.internal.map((l, idx) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold transition-colors active:scale-[0.98] ${
                      idx === 0
                        ? "bg-accent text-[#1a1a2e] hover:brightness-110"
                        : "bg-[#16213e] border border-[#2a3a5a] text-accent hover:border-accent"
                    }`}
                  >
                    {idx === 0 ? "🧮 " : ""}
                    {l.label} →
                  </Link>
                ))}
              </div>

              {item.tistory.length > 0 && (
                <div className="mt-3 pt-2.5 border-t border-[#2a3a5a]/60">
                  <p className="text-[11px] text-[#606070] mb-1.5">
                    티스토리 상세 가이드
                  </p>
                  <div className="flex flex-col gap-1">
                    {item.tistory.map((t) => (
                      <a
                        key={t.url}
                        href={t.url}
                        target="_blank"
                        rel="noopener"
                        className="text-xs text-[#a0a0b0] hover:text-accent underline underline-offset-2 leading-relaxed"
                      >
                        📝 {t.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>

      {excluded.length > 0 && (
        <details className="mt-4 bg-card rounded-2xl p-5">
          <summary className="cursor-pointer text-sm font-semibold text-[#a0a0b0]">
            조건에 맞지 않아 뺀 항목 {excluded.length}개 보기
          </summary>
          <ul className="mt-3 space-y-2.5">
            {excluded.map(({ item, reason }) => (
              <li key={item.id} className="border-t border-[#2a3a5a]/50 pt-2.5 first:border-t-0 first:pt-0">
                <p className="text-sm font-semibold text-[#c0c8d8]">
                  <span aria-hidden="true">{item.icon}</span> {item.title}
                </p>
                <p className="text-xs text-[#8a90a0] mt-0.5 leading-relaxed break-keep">
                  {reason}
                </p>
              </li>
            ))}
          </ul>
        </details>
      )}

      <Card className="mt-4">
        <p className="text-sm font-bold text-[#e8e8f0] mb-1.5">
          📍{" "}
          {REGION_OPTIONS.find((o) => o.value === profile.region)?.label} 거주 시
          확인할 점
        </p>
        <p className="text-xs text-[#a0b0b0] leading-relaxed break-keep">
          {REGION_TIPS[profile.region]}
        </p>
      </Card>

      <Notice>
        <strong>
          실제 자격과 금액은 공식 기관과 국세청·지자체 공고에서 확인하세요.
        </strong>{" "}
        이 결과는 입력한 조건과 2026년 12월 기준 공개된 제도·공고를 비교해
        항목을 추려 준 참고 자료이며 세무·법률 자문이 아닙니다. 2027년 시행
        예정 항목은 국회 통과·예산 편성 기준이라 세부 시행령과 사업 공고에서
        달라질 수 있습니다. 입력한 조건은 서버에 저장되지 않고 브라우저
        안에서만 계산되며, 조건 공유 링크({FINDER_URL.replace("https://", "")})를
        열 때는 주소에 담긴 조건을 브라우저가 읽습니다.
      </Notice>
    </>
  );
}

export default function BenefitFinderPage() {
  return <BenefitFinder />;
}
