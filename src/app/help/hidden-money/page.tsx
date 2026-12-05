import HelpShell from "@/components/help/HelpShell";
import Drill from "@/components/help/Drill";
import DecisionFlow from "@/components/help/DecisionFlow";
import { Sec, GuideTable } from "@/components/guides/GuideShell";
import { buildHelpMetadata } from "@/data/help";

export const metadata = buildHelpMetadata("hidden-money");

export default function HiddenMoneyPage() {
  return (
    <HelpShell id="hidden-money">
      <Drill topic="hidden-money" />
      <Sec title="5분 조회 코스 — 이 순서대로만">
        <GuideTable
          headers={["무엇", "어디서 (전부 무료·공식)"]}
          rows={[
            ["휴면예금·휴면보험금", "파인 fine.fss.or.kr → '잠자는 내 돈 찾기'"],
            ["숨은 보험금 (중도·만기·휴면)", "내보험찾아줌 cont.insure.or.kr"],
            ["전 카드사 포인트 → 현금화", "카드포인트 통합조회 cardpoint.or.kr"],
            ["통신비 미환급액", "스마트초이스 smartchoice.or.kr"],
            ["국세 미수령 환급금", "홈택스 → 환급금 조회"],
            ["지방세 환급금", "위택스 → 환급금 조회"],
            ["못 받은 정부 지원금", "보조금24 (정부24)"],
            ["미수령 주식·배당금", "예탁결제원 세이브로 seibro.or.kr"],
            ["건강보험 환급금 (본인부담상한제 등)", "건보공단 nhis.or.kr"],
          ]}
        />
        <p>
          전부 본인인증(간편인증)만 있으면 됩니다.{" "}
          <strong className="text-[#e8e8f0]">상위 3개(파인·내보험찾아줌·카드포인트)만
          해도 실제로 돈이 나오는 경우가 가장 많습니다</strong> — 특히 잊고 있던
          보험 중도급부금과 소멸 직전 카드포인트가 단골입니다.
        </p>
      </Sec>

      <DecisionFlow
        question="어떤 돈을 찾고 싶나요?"
        branches={[
          {
            label: "옛날 통장·보험이 있었던 것 같다",
            steps: [
              "<b>파인(fine.fss.or.kr) → 잠자는 내 돈 찾기</b> — 전 은행 휴면예금·휴면보험금·증권 계좌를 한 번에 조회",
              "은행에서 서민금융진흥원으로 이관된 오래된 휴면예금도 함께 나옵니다 — 이관됐어도 <b>언제든 돌려받을 수 있습니다</b>",
              "<b>내보험찾아줌</b>에서 보험 중도급부금(축하금·건강진단자금 등)·만기보험금까지 추가 확인 — 가입한 줄 몰랐던 보험이 나오기도 합니다",
              "찾은 돈은 각 금융사 앱·창구에서 본인 계좌로 지급 신청",
            ],
          },
          {
            label: "카드 포인트를 현금으로",
            steps: [
              "<b>cardpoint.or.kr</b>(여신금융협회) 접속 → 본인인증",
              "전 카드사 포인트가 한 화면에 — <b>소멸 예정 포인트</b>부터 확인",
              "'계좌입금 신청'으로 원하는 카드사 포인트를 내 계좌로 즉시 이체 (1포인트=1원)",
              "해지한 카드의 잔여 포인트도 조회되니 과거에 쓰던 카드사까지 확인",
            ],
          },
          {
            label: "세금·통신비를 돌려받을 게 있나",
            steps: [
              "<b>홈택스</b> → 환급금 조회 — 주소 변경 등으로 못 받은 국세 환급금 (근로장려금 미수령분 포함)",
              "<b>위택스</b> — 자동차세 연납 후 이사·매도 등으로 생긴 지방세 환급금",
              "<b>스마트초이스</b> — 통신사 해지 후 남은 미환급액 (과오납·보증금)",
              "<b>건보공단</b> — 본인부담상한제 초과분 환급 (병원비 많이 쓴 해가 있다면 필수 확인)",
            ],
          },
          {
            label: "가족이 사망했다 — 상속 재산 파악",
            steps: [
              "<b>안심상속 원스톱 서비스</b>(정부24 또는 주민센터) 신청 — 사망자의 예금·보험·주식·대출·세금·연금을 한 번에 조회",
              "사망신고와 동시에 신청 가능하고, 이후에도 <b>1년 이내</b> 신청을 권장",
              "조회 결과로 나온 금융재산은 각 기관에 상속인 자격으로 지급 청구",
              "빚이 더 많으면 상속포기·한정승인(3개월 내)을 법원에 — 132(법률구조공단) 무료 상담",
            ],
          },
        ]}
      />

      <Sec title="절대 하지 마세요">
        <p>❌ <strong className="text-[#e8e8f0]">&ldquo;숨은 돈 찾아드립니다&rdquo; 광고·문자 이용</strong> — 위 공식 서비스로 전부 무료 조회되는 것을 수수료 받고 대행하거나, 개인정보를 수집하는 미끼입니다. 링크를 눌렀다면 개인정보 유출 대처 페이지를 참고하세요.</p>
        <p>❌ <strong className="text-[#e8e8f0]">조회만 하고 신청 안 하기</strong> — 조회와 지급 신청은 별개입니다. 찾았으면 그 자리에서 지급 신청까지 끝내세요.</p>
        <p>❌ <strong className="text-[#e8e8f0]">소멸 시한 무시</strong> — 카드포인트(통상 5년)와 일부 상품권·마일리지는 소멸됩니다. 연 1회 정기 점검을 습관으로 만드세요 — 연말에 이 페이지를 다시 열어보시면 됩니다.</p>
      </Sec>
    </HelpShell>
  );
}
