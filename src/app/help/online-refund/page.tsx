import HelpShell from "@/components/help/HelpShell";
import Drill from "@/components/help/Drill";
import DecisionFlow from "@/components/help/DecisionFlow";
import { Sec, GuideTable } from "@/components/guides/GuideShell";
import { buildHelpMetadata } from "@/data/help";

export const metadata = buildHelpMetadata("online-refund");

export default function OnlineRefundPage() {
  return (
    <HelpShell id="online-refund">
      <Drill topic="online-refund" />
      <Sec title="법이 보장하는 7일 — 단순변심도 됩니다">
        <p>
          온라인·전화로 산 상품은 <strong className="text-[#e8e8f0]">받은 날부터
          7일 이내</strong>라면 이유를 불문하고 청약철회(환불)할 수 있습니다
          (전자상거래법 제17조). 이 권리는 판매자가 공지·약관으로 없앨 수 없는{" "}
          <strong className="text-[#e8e8f0]">강행규정</strong>이라
          &ldquo;단순변심 환불 불가&rdquo; 문구는 효력이 없습니다.
        </p>
        <GuideTable
          headers={["구분", "반품비", "기한"]}
          rows={[
            ["단순변심", "소비자 부담", "수령일부터 7일"],
            ["하자·파손·오배송", "판매자 부담", "안 날부터 30일 (수령일부터 3개월)"],
            ["표시·광고와 다른 상품", "판매자 부담", "안 날부터 30일 (수령일부터 3개월)"],
          ]}
        />
        <p className="text-xs text-[#606070]">
          환급은 판매자가 상품을 돌려받은 날부터 3영업일 이내 — 지연 시
          지연이자가 발생합니다.
        </p>
      </Sec>

      <DecisionFlow
        question="지금 어떤 상황인가요?"
        branches={[
          {
            label: "마음이 바뀌었다 (7일 이내)",
            steps: [
              "쇼핑몰 주문내역에서 <b>반품·철회 신청</b> — 채팅·전화보다 시스템 기록이 확실합니다",
              "반품 배송비(단순변심)는 내 부담 — 상품은 받은 상태 그대로, 구성품·라벨 포함해 포장",
              "확인을 위한 개봉은 괜찮지만 <b>사용 흔적</b>이 생기면 철회가 제한될 수 있으니 착용·작동은 최소로",
              "판매자가 응답 없으면 철회 의사를 문자·게시판에 기록으로 남기세요 — 7일 내 '발송'이 기준입니다",
            ],
          },
          {
            label: "하자·오배송이다",
            steps: [
              "개봉 과정부터 <b>사진·영상</b>으로 기록 (박스 상태 포함)",
              "판매자에게 하자 내용을 전달하고 <b>반품비 판매자 부담</b>으로 접수 — '단순변심으로 처리하겠다'고 하면 거절",
              "교환·환불 중 선택은 소비자 몫입니다",
              "하자를 안 날부터 30일(수령 후 3개월) 이내면 7일이 지났어도 철회 가능",
            ],
          },
          {
            label: "판매자가 환불을 거부한다",
            steps: [
              "전자상거래법 제17조를 명시해 서면(채팅·메일) 재요구 — 기록이 곧 무기입니다",
              "카드 결제면 카드사에 <b>이의제기</b>, 20만원 이상 3개월 이상 할부면 <b>할부항변권</b>",
              "<b>1372</b> 소비자상담센터 → 한국소비자원 피해구제로 단계 상승",
              "전자거래분쟁조정위원회(ecmc.or.kr) 조정도 무료 — 오픈마켓 구매면 플랫폼 고객센터에 중재 요청 병행",
            ],
          },
          {
            label: "해외직구·구매대행이다",
            steps: [
              "국내 사업자(구매대행 포함)를 통했다면 <b>전자상거래법이 동일하게 적용</b>됩니다 — '해외 상품이라 환불 불가'는 통하지 않습니다",
              "해외 판매자 직접 구매는 국내법 적용이 어려움 — 카드사 <b>차지백</b>(비자·마스터 이의제기, 통상 120일 내)이 사실상 유일한 회수 수단",
              "차지백 신청 시 주문내역·판매자와의 대화·미배송 증거를 첨부",
              "국제거래 분쟁은 국제거래소비자포털(crossborder.kca.go.kr)에서 상담",
            ],
          },
        ]}
      />

      <Sec title="철회가 안 되는 경우 (예외)">
        <p>
          신선식품처럼 되팔 수 없는 상품, 포장을 뜯은 음반·소프트웨어,
          주문 제작 상품, 사용·훼손으로 가치가 크게 떨어진 경우는 철회가
          제한됩니다. 단 <strong className="text-[#e8e8f0]">내용 확인을 위한 포장
          개봉만으로는 철회를 막을 수 없고</strong>, 예외에 해당하려면 판매자가
          그 사실을 사전에 명확히 고지했어야 합니다.
        </p>
      </Sec>

      <Sec title="절대 하지 마세요">
        <p>❌ <strong className="text-[#e8e8f0]">철회 의사를 전화로만 남기기</strong> — 분쟁이 되면 기록 싸움입니다. 시스템 신청·채팅·문자로 날짜가 남게 하세요.</p>
        <p>❌ <strong className="text-[#e8e8f0]">택배를 판매자 동의 없이 착불 반송</strong> — 수취 거부되면 분실 위험을 소비자가 집니다. 접수 절차를 거쳐 송장번호를 남기세요.</p>
        <p>❌ <strong className="text-[#e8e8f0]">현금 계좌이체 선호</strong> — 문제 생기면 회수 수단이 없습니다. 카드·에스크로 결제가 곧 환불 보험입니다.</p>
      </Sec>
    </HelpShell>
  );
}
