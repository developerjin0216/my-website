// 공개 API 프록시 남용 방지용 단순 IP 호출 제한.
//
// 서버리스 인스턴스 메모리 기반이라 인스턴스가 여러 개면 제한이 인스턴스별로
// 나뉩니다. 완벽한 차단은 아니지만, 키워드를 계속 바꿔 CDN 캐시를 우회하며
// 제휴 API 할당량을 태우는 단순 스크립트 공격의 속도를 크게 늦춥니다.
// CDN 캐시(24시간)가 1차 방어, 이 제한이 2차 방어입니다.

const buckets = new Map<string, { count: number; resetAt: number }>();

const MAX_BUCKETS = 10_000;

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

/** 제한에 걸리면 false. windowMs 동안 limit회까지 허용합니다. */
export function allowRequest(
  key: string,
  limit: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size >= MAX_BUCKETS) {
      // 만료된 버킷부터 정리해 메모리 무한 증가를 막습니다.
      for (const [k, v] of buckets) {
        if (v.resetAt <= now) buckets.delete(k);
      }
      if (buckets.size >= MAX_BUCKETS) return false;
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  bucket.count += 1;
  return bucket.count <= limit;
}

export function rateLimitedResponse(): Response {
  return Response.json(
    { products: [] },
    {
      status: 429,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    }
  );
}
