import { NextResponse, type NextRequest } from "next/server";
import { getBestSelling, getTodayDeals } from "@/lib/toss";
import {
  allowRequest,
  clientIp,
  rateLimitedResponse,
} from "@/lib/rateLimit";

// 토스쇼핑 쉐어링크 상품 프록시 — ?type=best|deals
// CDN에서 24시간 캐시 → 실제 API 호출(토큰·링크 발급 포함)은 하루 몇 번 수준
//
// 연동 진단(diag)은 응답에 포함하지 않습니다. 키 미설정·인증 실패·IP 차단
// 같은 내부 상태가 공개 엔드포인트로 새지 않도록 하기 위함입니다.
// 진단이 필요하면 서버 로그나 로컬에서 lib/toss를 직접 호출하세요.

export async function GET(request: NextRequest) {
  if (!allowRequest(`toss:${clientIp(request)}`, 60, 60_000)) {
    return rateLimitedResponse();
  }

  const type = request.nextUrl.searchParams.get("type") ?? "best";

  const { products } =
    type === "deals" ? await getTodayDeals(8) : await getBestSelling(8);

  return NextResponse.json(
    { products },
    {
      headers: {
        "Cache-Control":
          "public, s-maxage=86400, stale-while-revalidate=86400",
      },
    }
  );
}
