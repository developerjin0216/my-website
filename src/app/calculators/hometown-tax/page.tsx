"use client";

import { Suspense, useState } from "react";
import EditorialImage from "@/components/EditorialImage";
import {
  Card,
  Field,
  NumInput,
  Segmented,
  BigResult,
  ResultRow,
  Notice,
  EmptyHint,
  useUrlState,
  fmt,
  won,
} from "@/components/calculators/ui";
import {
  calcHometownTax,
  HOMETOWN_LIMIT,
  shortWon,
  type HometownRegion,
} from "@/utils/hometownTax";

// 2026년 귀속 고향사랑기부제 세액공제·답례품 실질 혜택 계산기.
// 첫 화면부터 20만원·일반 지역 기본값으로 결과가 보입니다(loan PR #7, 계산기 9종 PR #9).

const SHARE_URL = "https://8282114.xyz/calculators/hometown-tax";

const QUICK_AMOUNTS = [
  { amount: 100_000, label: "10만원" },
  { amount: 200_000, label: "20만원" },
  { amount: 300_000, label: "30만원" },
  { amount: 500_000, label: "50만원" },
];

/** 클립보드 API가 막힌 브라우저(구형 WebView·비보안 컨텍스트)용 폴백 */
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

function HometownTaxCalc() {
  // 첫 화면 기본값: 20만원 · 일반 지역 — 2026년에 가장 많이 찾는 금액
  const [amount, setAmount] = useUrlState("amount", "200000");
  const [region, setRegion] = useUrlState("region", "general");
  const [copied, setCopied] = useState(false);
  const [shareMsg, setShareMsg] = useState("");

  const regionKind: HometownRegion = region === "special" ? "special" : "general";
  const amountN = Number(amount) || 0;
  const valid = amountN > 0;
  const r = calcHometownTax(amountN, regionKind);

  const regionTag = regionKind === "special" ? " (특별재난지역)" : "";
  const netTag =
    r.netGain > 0
      ? `(+${fmt(r.netGain)}원 순이득)`
      : r.netCost > 0
        ? `(${fmt(r.netCost)}원 실질 부담)`
        : "(손익 0원)";
  // 결과 한 줄 — 대화방·SNS에 붙여넣으면 숫자와 링크가 함께 남습니다
  const oneLine = `[2026 고향사랑기부제 계산] ${shortWon(r.amount)} 기부${regionTag} 시 세액공제 ${fmt(r.taxCredit)}원 + 답례품 ${fmt(r.gift)}원 = 총 ${fmt(r.totalBenefit)}원 혜택 ${netTag} 👉 ${SHARE_URL}`;

  const handleCopy = async () => {
    const ok = await copyToClipboard(oneLine);
    setCopied(ok);
    setShareMsg("");
    if (ok) setTimeout(() => setCopied(false), 2200);
  };

  const handleShare = async () => {
    const url =
      typeof window !== "undefined" ? window.location.href : SHARE_URL;
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "2026 고향사랑기부제 세액공제 계산기",
          text: `[2026 고향사랑기부제 계산] ${shortWon(r.amount)} 기부${regionTag} 시 총 ${fmt(r.totalBenefit)}원 혜택 ${netTag}`,
          url,
        });
        return;
      } catch (e) {
        // 사용자가 공유 시트를 닫은 경우에는 복사로 넘어가지 않습니다
        if ((e as Error)?.name === "AbortError") return;
      }
    }
    const ok = await copyToClipboard(url);
    setCopied(false);
    setShareMsg(
      ok
        ? "✓ 링크가 복사되었습니다"
        : "복사에 실패했습니다. 주소창의 주소를 직접 복사해 주세요."
    );
    setTimeout(() => setShareMsg(""), 2500);
  };

  const scale = Math.max(r.amount, r.totalBenefit, 1);
  const taxPct = (r.taxCredit / scale) * 100;
  const giftPct = (r.gift / scale) * 100;
  const amountPct = (r.amount / scale) * 100;

  return (
    <>
      <EditorialImage path="/calculators/hometown-tax" className="mb-4" />
      <Card>
        <p className="text-sm font-bold text-[#e8e8f0] mb-2">
          빠른 금액 선택
        </p>
        <div className="grid grid-cols-4 gap-2 mb-4">
          {QUICK_AMOUNTS.map((q) => (
            <button
              key={q.amount}
              type="button"
              onClick={() => setAmount(String(q.amount))}
              aria-pressed={Number(amount) === q.amount}
              className={`rounded-xl px-2 py-2.5 text-sm font-semibold transition-colors border ${
                Number(amount) === q.amount
                  ? "bg-accent text-[#1a1a2e] border-accent"
                  : "bg-[#16213e] text-[#a0a0b0] border-[#2a3a5a] hover:brightness-110"
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>

        <Field
          label="기부 금액 (1년 합계)"
          hint={`1인당 연 ${shortWon(HOMETOWN_LIMIT)} 한도 — 한도를 넘겨 입력하면 ${shortWon(HOMETOWN_LIMIT)} 기준으로 계산합니다.`}
        >
          <NumInput
            value={amount}
            onChange={setAmount}
            placeholder="200,000"
            suffix="원"
          />
        </Field>

        <Field label="기부 지역 구분">
          <Segmented
            options={[
              { value: "general", label: "일반 지역" },
              { value: "special", label: "특별재난지역" },
            ]}
            value={regionKind}
            onChange={setRegion}
          />
        </Field>
        <p className="text-[11px] text-[#8a90a0] -mt-2 leading-relaxed">
          특별재난지역으로 선포된 지자체에 선포일부터 3개월 안에 기부하면 20만원
          초과분에 33%(지방소득세 포함)가 적용됩니다. 10만원 이하 100%·10만원
          초과~20만원 이하 44%는 일반 지역과 같습니다.
        </p>
      </Card>

      {!valid && (
        <EmptyHint>
          기부 금액을 입력하면 세액공제 환급액·답례품·실질 부담이 바로
          계산됩니다.
        </EmptyHint>
      )}

      {valid && (
        <Card className="mt-4">
          <BigResult
            label={
              regionKind === "special"
                ? "총 혜택 (특별재난지역 기준)"
                : "총 혜택 (세액공제 + 답례품)"
            }
            value={won(r.totalBenefit)}
            sub={
              r.netGain > 0
                ? `${won(r.amount)} 기부 → 순이득 +${won(r.netGain)}`
                : r.netCost > 0
                  ? `${won(r.amount)} 기부 → 실질 부담 ${won(r.netCost)}`
                  : `${won(r.amount)} 기부 → 본전`
            }
          />

          {/* 시각적 비교 — 기부금(내는 돈) vs 세액공제+답례품(돌려받는 몫) */}
          <div className="space-y-3 mt-2">
            <div>
              <div className="flex items-baseline justify-between text-xs mb-1">
                <span className="text-[#a0a0b0]">내가 내는 기부금</span>
                <span className="font-semibold tabular-nums text-[#e8e8f0]">
                  {won(r.amount)}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#0f1626] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#5B86E5]"
                  style={{ width: `${amountPct.toFixed(1)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-baseline justify-between text-xs mb-1">
                <span className="text-[#a0a0b0]">돌려받는 혜택 (세액공제 + 답례품)</span>
                <span
                  className={`font-semibold tabular-nums ${
                    r.netGain > 0 ? "text-[#22C55E]" : "text-accent"
                  }`}
                >
                  {won(r.totalBenefit)}
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-[#0f1626] overflow-hidden flex">
                <div
                  className="h-full bg-accent"
                  style={{ width: `${taxPct.toFixed(1)}%` }}
                />
                <div
                  className="h-full bg-[#22C55E]"
                  style={{ width: `${giftPct.toFixed(1)}%` }}
                />
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-1.5 text-[11px] text-[#8a90a0]">
                <span>
                  <span className="inline-block w-2 h-2 rounded-full bg-accent mr-1 align-middle" />
                  세액공제 {won(r.taxCredit)}
                </span>
                <span>
                  <span className="inline-block w-2 h-2 rounded-full bg-[#22C55E] mr-1 align-middle" />
                  답례품 {won(r.gift)}
                </span>
              </div>
            </div>
          </div>

          <div className="border-t border-[#2a3a5a] pt-2 mt-4">
            <ResultRow label="세액공제 환급액" value={won(r.taxCredit)} />
            <ResultRow
              label="답례품 가치 (최대 30% 포인트)"
              value={won(r.gift)}
            />
            <ResultRow label="총 혜택" value={won(r.totalBenefit)} strong />
            <ResultRow
              label={r.netCost > 0 ? "실질 본인 부담금" : "순이득 (혜택 − 기부금)"}
              value={
                r.netCost > 0
                  ? won(r.netCost)
                  : r.netGain > 0
                    ? `+${won(r.netGain)}`
                    : "0원"
              }
            />
          </div>

          {/* 구간별 공제 내역 */}
          <div className="mt-3 rounded-xl bg-[#16213e] px-3.5 py-3">
            <p className="text-xs font-semibold text-[#c0c8d8] mb-2">
              구간별 세액공제 내역
            </p>
            {r.brackets.map((b) => (
              <div
                key={b.label}
                className="flex items-baseline justify-between gap-3 py-1 text-[12px]"
              >
                <span className="text-[#8a90a0] break-keep">
                  {b.label} · {won(b.base)}
                </span>
                <span className="shrink-0 font-semibold text-[#e8e8f0] tabular-nums">
                  {won(b.credit)}
                </span>
              </div>
            ))}
            <p className="text-[11px] text-[#606070] mt-1.5 leading-relaxed">
              지방소득세(소득세 공제액의 10%)를 더한 비율로 계산했습니다. 세액을
              원 단위로 절사하는 과정에서 실제 공제액과 1원 정도 차이가 날 수
              있습니다.
            </p>
          </div>

          {r.capped && (
            <Notice>
              연간 한도 {shortWon(HOMETOWN_LIMIT)}을 넘어 한도 금액 기준으로
              계산했습니다. 1인당 연간 기부 한도는{" "}
              {fmt(HOMETOWN_LIMIT)}원입니다.
            </Notice>
          )}

          <div className="grid grid-cols-1 gap-2.5 mt-4">
            <button
              type="button"
              onClick={handleCopy}
              className="w-full py-2.5 rounded-xl bg-[#16213e] border border-[#2a3a5a] text-sm font-semibold text-accent hover:border-accent transition-colors active:scale-[0.98]"
            >
              {copied ? "✓ 결과가 복사되었습니다" : "📋 결과 한 줄 복사"}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="w-full py-2.5 rounded-xl bg-[#16213e] border border-[#2a3a5a] text-sm font-semibold text-accent hover:border-accent transition-colors active:scale-[0.98]"
            >
              🔗 링크 공유하기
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
        </Card>
      )}

      <Notice>
        <strong>세액공제는 산출세액 한도 내에서만 받을 수 있습니다.</strong>{" "}
        깎을 세금보다 공제액이 크면 산출세액까지만 공제되고, 남은 금액은 다음
        해로 넘어가지 않습니다. 또 본인 주민등록상 주소지의 광역·기초
        지자체에는 기부할 수 없습니다(예: 서울 영등포구민은 서울특별시·영등포구
        불가, 같은 서울의 다른 구나 다른 시·도는 가능). 2026년 귀속은 12월
        31일 밤 11시 30분 결제 완료분까지입니다.
      </Notice>

      <Card className="mt-4">
        <p className="text-sm font-bold text-[#e8e8f0] mb-2">
          2026년 귀속 세액공제율 한눈에
        </p>
        <div className="space-y-1">
          {[
            ["10만원 이하", "100%"],
            ["10만원 초과 ~ 20만원 이하", "44%"],
            ["20만원 초과 ~ 연 2,000만원", "16.5%"],
            ["특별재난지역 20만원 초과분", "33%"],
            ["답례품 한도 (기부금 대비)", "30%"],
          ].map(([label, rate]) => (
            <div
              key={label}
              className="flex items-center justify-between rounded-lg px-3 py-2 text-sm bg-[#16213e]"
            >
              <span className="text-[#a0a0b0]">{label}</span>
              <span className="font-bold text-[#e8e8f0]">{rate}</span>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-[#8a90a0] mt-2.5 leading-relaxed">
          10만원 초과 ~ 20만원 이하 구간의 44%는 2026년 1월 1일 이후 기부분부터
          상향된 비율(국세 40% + 지방소득세)입니다. 국세청·법령 안내에는 소득세만의
          비율(40%·15%·30%)이 적혀 있어 40%와 44%가 함께 보입니다. 답례품 30%는
          법정 상한이라 지자체 조례에 따라 더 낮을 수 있습니다.
        </p>
      </Card>
    </>
  );
}

export default function HometownTaxCalcPage() {
  return (
    <Suspense fallback={null}>
      <HometownTaxCalc />
    </Suspense>
  );
}
