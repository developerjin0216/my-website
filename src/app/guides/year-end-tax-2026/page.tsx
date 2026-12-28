import Link from "next/link";
import GuideShell, { Sec, GuideTable } from "@/components/guides/GuideShell";
import EditorialImage from "@/components/EditorialImage";
import { buildGuideMetadata } from "@/data/guides";

export const metadata = buildGuideMetadata("year-end-tax-2026");

export default function YearEndTax2026Guide() {
  return (
    <GuideShell id="year-end-tax-2026">
      <EditorialImage path="/guides/year-end-tax-2026" />
      <Sec title="문제 상황 — 1월 간소화 개통 전에 뭘 준비해야 할지 모를 때">
        <p>
          2026년 한 해 월급에 대한 연말정산은{" "}
          <strong className="text-[#e8e8f0]">2027년 1월 15일(금) 간소화서비스
          개통</strong>으로 시작합니다(국세청 2026.12.16 안내). 환급이나
          추가납부는 원칙적으로 2월분 급여에 반영됩니다.
        </p>
        <p>
          연말정산에서 돈을 잃는 경우는 대부분 공제 항목을 몰라서가 아니라,
          동의 기한을 놓치거나 조회되지 않는 자료를 방치해서입니다. 날짜별로
          챙길 것만 순서대로 정리했습니다.
        </p>
      </Sec>

      <Sec title="날짜별 체크리스트">
        <GuideTable
          headers={["날짜", "할 일"]}
          rows={[
            ["2026년 12월 31일", "공제 대상 지출 마감 — 연금저축·IRP 납입, 기부금, 카드 사용액이 이날까지로 확정됩니다"],
            ["2027년 1월 14일까지", "일괄제공 이용 회사가 근로자 명단을 홈택스에 등록 (회사 담당 업무)"],
            ["2027년 1월 15일", "간소화서비스 개통 — 공제자료 46종 조회 시작"],
            ["2027년 1월 15~17일", "조회되지 않는 의료비 신고센터 운영"],
            ["2027년 1월 19일까지", "일괄제공 이용 회사 소속이면 홈택스에서 자료 제공 동의"],
            ["2027년 1월 20일~", "국세청이 일괄제공 회사에 자료 제공 (늦으면 22일까지)"],
            ["2027년 2월분 급여", "환급·추가납부 반영 (회사 일정에 따라 3월로 넘어갈 수 있음)"],
          ]}
        />
        <p>
          개통 직후 자료는 발급기관의 수정·추가분이 반영되는 중입니다.
          최종 확정 자료가 나오는 며칠 뒤에 한 번 더 확인하고 회사에
          제출하세요. 회사 제출 마감은 회사마다 다르니 사내 공지를 기준으로
          잡아야 합니다.
        </p>
      </Sec>

      <Sec title="12월 31일 전에 결정되는 것들">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-[#e8e8f0]">연금저축·IRP</strong> — 납입액의
            일정 비율을 세액공제 받습니다. 한도를 채우지 못했다면 연말
            납입이 환급액을 직접 늘리는 가장 확실한 방법입니다.
          </li>
          <li>
            <strong className="text-[#e8e8f0]">신용카드 등 사용액</strong> —
            총급여의 25%를 넘긴 구간부터 공제됩니다. 문턱을 넘긴 뒤에는
            체크카드·현금영수증의 공제율이 신용카드보다 높으므로 연말
            지출 수단을 바꾸는 것만으로 공제액이 달라집니다. 내 구간은{" "}
            <Link href="/calculators/card-deduction" className="text-accent underline">
              카드공제 계산기
            </Link>
            에서 확인할 수 있습니다.
          </li>
          <li>
            <strong className="text-[#e8e8f0]">기부금</strong> — 연내 기부
            영수증이 있어야 공제됩니다. 간소화에 안 잡히는 단체는 영수증을
            직접 챙기세요.
          </li>
          <li>
            <strong className="text-[#e8e8f0]">부양가족 요건</strong> — 소득·나이
            요건은 연도 말 기준으로 판단합니다. 부모님·자녀의 연간 소득이
            기준을 넘으면 인적공제 대상에서 빠지니 미리 확인하세요.
          </li>
        </ul>
      </Sec>

      <Sec title="간소화에 안 나오는 자료 챙기기">
        <p>
          간소화서비스가 모든 영수증을 모아주는 것은 아닙니다. 아래 항목은
          직접 챙겨야 공제를 받을 수 있습니다.
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>조회되지 않는 의료비 — 1월 15~17일 신고센터에 신고하거나 병원 영수증 직접 제출</li>
          <li>월세 세액공제 — 임대차계약서 사본과 월세 이체 내역 (간소화에 없음)</li>
          <li>안경·콘택트렌즈 구입비, 교복 구입비 등 일부 의료·교육비</li>
          <li>종교단체·사회복지단체 기부금 중 간소화 미연계분</li>
          <li>해외 교육비, 취학 전 아동 학원비 등</li>
        </ul>
        <p>
          부양가족 자료는 가족 본인의 동의가 있어야 조회됩니다. 부모님
          자료가 안 보이면 동의 절차부터 확인하세요.
        </p>
      </Sec>

      <Sec title="제출 전 3분 자가점검 — 숫자로 확인">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-[#e8e8f0]">총급여와 카드 문턱</strong> — 카드공제는 총급여의
            25%를 넘긴 금액부터 적용됩니다. 총급여 4,000만원이면 문턱은 1,000만원입니다.
            내 사용액이 문턱을 넘었는지 먼저 확인하세요.
          </li>
          <li>
            <strong className="text-[#e8e8f0]">의료비 기준</strong> — 총급여의 3%를 넘는
            의료비부터 세액공제 대상입니다. 지출이 적은 해라면 모든 영수증을 훑을 필요 없이
            문턱을 넘었는지만 보면 됩니다.
          </li>
          <li>
            <strong className="text-[#e8e8f0]">연금저축·IRP 한도</strong> — 세액공제 한도까지
            채울 수 있는지 납입 내역을 확인하고, 남은 금액이 있다면 12월 31일 전에 납입해야
            반영됩니다.
          </li>
          <li>
            <strong className="text-[#e8e8f0]">이직·휴직이 있었다</strong> — 전 직장 원천징수영수증이
            빠지지 않았는지, 4대보험 정산 내역이 반영되었는지 확인하세요.
          </li>
          <li>
            <strong className="text-[#e8e8f0]">부양가족 형제·자매 간 중복</strong> — 부모님
            인적공제는 형제자매 중 한 명만 받을 수 있다고 합의를 먼저 정하세요.
          </li>
        </ul>
        <p>
          내 공제액이 대략 얼마인지 감이 안 오면{" "}
          <Link href="/calculators/benefit-finder" className="text-accent underline">
            10초 정부지원금·절세 파인더
          </Link>
          에서 나이·소득·주거 조건만 고를어 해당 항목을 추릴 수 있습니다.
        </p>
      </Sec>

      <Sec title="자주 하는 실수">
        <ul className="list-disc pl-5 space-y-1.5">
          <li>맞벌이 부부가 자녀 인적공제를 중복 신청 — 한쪽만 가능합니다.</li>
          <li>소득 요건을 넘긴 부양가족을 공제 신청 — 추징과 가산세가 붙습니다.</li>
          <li>일괄제공 동의를 안 하고 자료도 제출하지 않음 — 공제가 거의 적용되지 않은 채 정산됩니다.</li>
          <li>중도 퇴사 후 재취업했는데 전 직장 근로소득원천징수영수증을 제출하지 않음.</li>
        </ul>
        <p>
          놓친 공제는 5월 종합소득세 신고 때 경정청구로 되돌릴 수 있으니,
          정산이 끝난 뒤 발견해도 포기하지 마세요. 월급에서 매달 떼이는
          세금 구조가 궁금하면{" "}
          <Link href="/calculators/salary" className="text-accent underline">
            연봉 실수령액 계산기
          </Link>
          와{" "}
          <Link href="/guides/insurance-rates" className="text-accent underline">
            4대보험 요율 가이드
          </Link>
          를 함께 보세요.
        </p>
      </Sec>
    </GuideShell>
  );
}
