import { Logger } from '@nestjs/common';

// Giá trị từng được viết trong code và .env.example, nên phải coi là đã lộ.
const PUBLIC_EXAMPLE_SECRET = 'kid_elearning_super_secret_jwt_key_2026';
const MIN_LENGTH = 32;

export function getJwtSecret(env: NodeJS.ProcessEnv = process.env): string {
  const secret = env.JWT_SECRET?.trim();
  if (!secret) {
    throw new Error('Thiếu biến môi trường JWT_SECRET. API từ chối khởi động khi không có khoá ký token.');
  }

  if (secret === PUBLIC_EXAMPLE_SECRET || secret.length < MIN_LENGTH) {
    const problem = `JWT_SECRET đang là giá trị mẫu công khai hoặc ngắn hơn ${MIN_LENGTH} ký tự.`;
    if (env.NODE_ENV === 'production' || env.RENDER) {
      throw new Error(`${problem} Hãy đặt một chuỗi ngẫu nhiên trước khi chạy production.`);
    }
    new Logger('JwtSecret').warn(`${problem} Chỉ chấp nhận khi chạy ở máy dev.`);
  }

  return secret;
}
