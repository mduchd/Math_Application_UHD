import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS_PER_ACCOUNT = 5;
// Rộng hơn nhiều so với giới hạn tài khoản vì cả trường thường dùng chung một IP.
const MAX_ATTEMPTS_PER_IP = 100;
const PRUNE_THRESHOLD = 10_000;

interface Bucket {
  count: number;
  resetAt: number;
}

export interface LoginAttempt {
  /** Gọi khi PIN đúng: xoá bộ đếm của tài khoản và hoàn lại lượt đã giữ của IP. */
  succeeded(): void;
}

/**
 * Giới hạn số lần thử mã PIN. Lượt thử được tính ngay khi bắt đầu (trước bcrypt),
 * nên gửi nhiều request song song cũng không vượt được giới hạn.
 *
 * Bộ đếm nằm trong bộ nhớ tiến trình: đủ cho một instance API. Nếu chạy nhiều
 * instance, cần chuyển sang kho dùng chung (Redis).
 */
@Injectable()
export class StudentLoginLimiter {
  private readonly buckets = new Map<string, Bucket>();

  begin(accountKey: string, ip: string, now = Date.now()): LoginAttempt {
    this.prune(now);

    const account = this.bucket(`account:${accountKey}`, now);
    const address = this.bucket(`ip:${ip}`, now);

    if (account.count >= MAX_ATTEMPTS_PER_ACCOUNT) this.reject(account, now);
    if (address.count >= MAX_ATTEMPTS_PER_IP) this.reject(address, now);

    for (const bucket of [account, address]) {
      bucket.count += 1;
      // Thời gian khoá tính từ lần thử cuối cùng được chấp nhận.
      bucket.resetAt = now + WINDOW_MS;
    }

    return {
      succeeded: () => {
        this.buckets.delete(`account:${accountKey}`);
        address.count = Math.max(0, address.count - 1);
      },
    };
  }

  private bucket(key: string, now: number): Bucket {
    let bucket = this.buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + WINDOW_MS };
      this.buckets.set(key, bucket);
    }
    return bucket;
  }

  private reject(bucket: Bucket, now: number): never {
    const minutes = Math.max(1, Math.ceil((bucket.resetAt - now) / 60_000));
    throw new HttpException(
      `Mã PIN đã bị nhập sai nhiều lần. Bạn nghỉ khoảng ${minutes} phút rồi thử lại, hoặc nhờ thầy cô giúp nhé!`,
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }

  private prune(now: number) {
    if (this.buckets.size < PRUNE_THRESHOLD) return;
    for (const [key, bucket] of this.buckets) {
      if (bucket.resetAt <= now) this.buckets.delete(key);
    }
  }
}
