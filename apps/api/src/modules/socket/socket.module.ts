import { Module, Global } from '@nestjs/common';
import { ClassRealtimeGateway } from './class-realtime.gateway';
import { AuthModule } from '../auth/auth.module';

@Global()
@Module({
  imports: [AuthModule],
  providers: [ClassRealtimeGateway],
  exports: [ClassRealtimeGateway],
})
export class SocketModule {}
