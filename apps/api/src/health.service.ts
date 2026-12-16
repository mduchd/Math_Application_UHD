import { Injectable, Logger } from '@nestjs/common';
import { prisma } from './database/prisma';
import { StorageService } from './modules/storage/storage.service';

type ServiceStatus = 'ok' | 'error';

export interface HealthReport {
  status: 'ok' | 'degraded';
  services: {
    neonPostgres: { status: ServiceStatus; responseTimeMs: number };
    neonObjectStorage: { status: ServiceStatus };
  };
  timestamp: string;
}

@Injectable()
export class HealthService {
  private readonly logger = new Logger(HealthService.name);

  constructor(private readonly storageService: StorageService) {}

  /**
   * Endpoint này công khai, nên báo cáo chỉ chứa trạng thái. Thông báo lỗi có thể lộ
   * host, tên bảng hay tên bucket nên chỉ được ghi vào log server.
   */
  async check(): Promise<HealthReport> {
    const [database, storage] = await Promise.all([this.checkDatabase(), this.checkStorage()]);

    return {
      status: database.status === 'ok' && storage.status === 'ok' ? 'ok' : 'degraded',
      services: { neonPostgres: database, neonObjectStorage: storage },
      timestamp: new Date().toISOString(),
    };
  }

  private async checkDatabase(): Promise<HealthReport['services']['neonPostgres']> {
    const start = Date.now();
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { status: 'ok', responseTimeMs: Date.now() - start };
    } catch (error) {
      this.logger.error(
        `Database health check failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      return { status: 'error', responseTimeMs: 0 };
    }
  }

  private async checkStorage(): Promise<HealthReport['services']['neonObjectStorage']> {
    // StorageService tự ghi log chi tiết khi kết nối lỗi.
    const { success } = await this.storageService.testConnection();
    return { status: success ? 'ok' : 'error' };
  }
}
