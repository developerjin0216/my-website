import Link from "next/link";
import GuideShell, { Sec, GuideTable } from "@/components/guides/GuideShell";
import WorkedExamples from "@/components/calculators/WorkedExamples";
import { buildGuideMetadata } from "@/data/guides";

export const metadata = buildGuideMetadata("pension-reform");

const won = (n: number) => `${Math.round(n).toLocaleString("ko-KR")}원`;

// 월 300만원 근로자의 연도별 본인 부담 증가액 (개혁 전 4.5% 대비)
const EXAMPLE_SALARY = 3_000_000;

export default function PensionReformGuide() {
  const rows = [
    ["2025년 (개혁 전)", "9.0%", "4.5%", won(EXAMPLE_SALARY * 0.045)],
    ["2026년", "9.5%", "4.75%", won(EXAMPLE_SALARY * 0.0475)],
    ["2027년", "10.0%", "5.0%", won(EXAMPLE_SALARY * 0.05)],
    ["2029년", "11.0%", "5.5%", won(EXAMPLE_SALARY * 0.055)],
    ["2031년", "12.0%", "6.0%", won(EXAMPLE_SALARY * 0.06)],
    ["2033년 (최종)", "13.0%", "6.5%", won(EXAMPLE_SALARY * 0.065)],
  ];

  return (
    <GuideShell id="pension-reform">
      <Sec title="문제 상황 — 연금 보험료가 또 오른다는데 내 월급에서 얼마가 빠지는지">
        <p>
          국민연금 보험료율이 단계적으로 오른다는 기사를 보고 “이번 달 실수령액이
          얼마나 줄어드는지”, “회사도 같은 만큼 더 내는지”, “받는 연금도 늘어나는지”를
          확인하려는 분이 많습니다. 요율이 매년 1월에 오르고 기준소득월액 상한은
          매년 7월에 조정되기 때문에, 같은 급여라도 해에 따라 빠지는 금액이
          달라집니다.
        </p>
        <p>
          이 글은 <strong className="text-[#e8e8f0]">무엇이 바뀌었나 → 연도별 부담액
          계산 → 상한·하한 적용 → 받는 돈의 변화</strong> 순서로 보도록 정리했습니다.
          내 월급으로 바로 계산하려면 연봉 실수령액 계산기를 함께 쓰시면 됩니다.
        </p>
      </Sec>

      <Sec title="무엇이 바뀌었나 — 18년 만의 연금개혁">
        <p>
          2025년 3월 국회를 통과한 국민연금법 개정으로, 1998년 이후 9%에 묶여
          있던 보험료율이 <strong className="text-[#e8e8f0]">2026년부터 매년
          0.5%p씩 올라 2033년 13%</strong>가 됩니다. 대신 받는 돈의 기준인
          소득대체율은 41.5%에서 <strong className="text-[#e8e8f0]">43%</strong>로
          올랐습니다(2026년부터). &lsquo;더 내고 더 받는&rsquo; 구조입니다.
        </p>
        <p>
          직장가입자는 보험료를 회사와 절반씩 부담하므로, 근로자 부담은 2026년
          4.75%에서 2033년 6.5%까지 단계적으로 늘어납니다.
        </p>
      </Sec>

      <Sec title="내 월급에서 얼마나 더 나가나 (월 300만원 기준)">
        <GuideTable
          headers={["연도", "총 요율", "근로자 부담", "월 보험료"]}
          rows={rows}
        />
        <p>
          월 300만원 근로자 기준 2026년에는 월 7,500원, 2033년에는 개혁 전보다{" "}
          <strong className="text-[#e8e8f0]">월 6만원</strong>을 더 내게 됩니다.
          회사도 같은 금액을 추가 부담합니다. 올해 기준 정확한 실수령액은{" "}
          <Link href="/calculators/salary" className="text-accent underline">
            연봉 실수령액 계산기
          </Link>
          에서 확인하세요 (2026년 요율 4.75%가 반영되어 있습니다).
        </p>
      </Sec>

      <Sec title="상한액도 매년 7월 조정된다">
        <p>
          보험료를 매기는 기준소득월액에는 상한이 있어, 2026년 7월부터 1년간{" "}
          <strong className="text-[#e8e8f0]">상한 659만원·하한 41만원</strong>이
          적용됩니다. 월급이 659만원을 넘어도 보험료는 월 최대 약
          31만 3천원(659만원 × 4.75%)에서 멈춥니다. 요율 인상(매년 1월)과 상한
          조정(매년 7월)이 겹치는 해에는 고소득자의 보험료가 1년에 두 번 오르는
          셈입니다.
        </p>
      </Sec>

      <Sec title="받는 돈은 어떻게 달라지나">
        <p>
          소득대체율 43%는 &lsquo;40년 가입한 평균소득자가 생애 평균소득의
          43%를 연금으로 받는다&rsquo;는 뜻입니다. 기존 41.5% 대비 인상분은
          2026년 이후 가입 기간에만 적용되므로, 젊을수록 혜택 기간이 깁니다.
          군 복무·출산 크레딧 확대 등 가입기간을 늘려주는 제도도 함께
          강화되었습니다.
        </p>
        <p>
          내 예상 수령액은 개인 가입 이력에 따라 달라지므로, 국민연금공단
          &lsquo;내 곁에 국민연금&rsquo; 앱이나 공단 홈페이지(nps.or.kr)의 예상연금
          조회에서 확인하는 것이 정확합니다.
        </p>
      </Sec>

      <Sec title="주의사항 — 인상분이 모든 가입 기간에 적용되는 건 아닙니다">
        <p>
          <strong className="text-[#e8e8f0]">소득대체율 인상분은 2026년 이후 가입 기간에만 적용됩니다.</strong>{" "}
          지금 40대 직장인이 그대로 은퇴하면 41.5%와 43%의 차이를 전부 받는 것은
          아니고, 앞으로 채우는 가입 기간만큼만 반영됩니다. 젊을수록 혜택을 받는
          기간이 길다는 말의 뜻이 이것입니다.
        </p>
        <p>
          <strong className="text-[#e8e8f0]">보험료가 오르는 날과 상한이 바뀌는 날은 서로
          다릅니다.</strong> 보험료율은 매년 1월, 기준소득월액 상한·하한은 매년 7월에
          조정됩니다. 월급이 상한(2026년 7월~2027년 6월 659만원)을 넘는 고소득자는
          요율 인상과 상한 조정이 겹치는 해에 보험료가 1년에 두 번 오를 수 있습니다.
        </p>
        <p>
          <strong className="text-[#e8e8f0]">예상 수령액은 개인 가입 이력에 따라 달라집니다.</strong>{" "}
          이 글의 표는 보험료 부담을 가늠하기 위한 월급 300만원 기준 예시이고,
          실제 내 연금은 국민연금공단 예상연금 조회에서 확인해야 합니다.
        </p>
      </Sec>

      <WorkedExamples
        id="guide:pension-reform"
        inline
        heading="내 월급이면 국민연금이 얼마나 오르나"
        lead="요율 인상은 퍼센트로 읽으면 작게 느껴집니다. 월급별로 바꿔 보면 통장에서 빠지는 금액이 보입니다."
      />
    </GuideShell>
  );
}
