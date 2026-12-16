const WINDOWS = [
  { ms: 60_000, perIp: 15, total: 120 },
  { ms: 60 * 60_000, perIp: 150, total: 1_500 },
];
const PRUNE_THRESHOLD = 10_000;

const buckets = new Map<string, { count: number; resetAt: number }>();

function bucketFor(key: string, ms: number, now: number) {
  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + ms };
    buckets.set(key, bucket);
  }
  return bucket;
}

export function clientIp(headers: Headers): string {
  return headers.get('x-real-ip') || headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

/**
 * Giữ một lượt gọi AI trả phí cho IP này. Trả về `false` khi đã hết lượt theo IP
 * hoặc theo tổng (chặn cả trường hợp đổi IP liên tục).
 *
 * Bộ đếm nằm trong bộ nhớ của từng instance, nên trên serverless đây là giới hạn
 * best-effort; vẫn nên đặt hạn mức chi tiêu ở phía nhà cung cấp AI.
 */
export function tryReserveAiCall(ip: string, now = Date.now()): boolean {
  if (buckets.size >= PRUNE_THRESHOLD) {
    buckets.forEach((bucket, key) => {
      if (bucket.resetAt <= now) buckets.delete(key);
    });
  }

  const checks = WINDOWS.flatMap(({ ms, perIp, total }) => [
    { bucket: bucketFor(`${ms}:ip:${ip}`, ms, now), limit: perIp },
    { bucket: bucketFor(`${ms}:total`, ms, now), limit: total },
  ]);
  if (checks.some(({ bucket, limit }) => bucket.count >= limit)) return false;

  for (const { bucket } of checks) bucket.count += 1;
  return true;
}
