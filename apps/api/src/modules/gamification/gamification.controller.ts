import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { GamificationService } from './gamification.service';

@UseGuards(JwtAuthGuard)
@Controller('gamification')
export class GamificationController {
  constructor(private readonly gamification: GamificationService) {}

  @Get('summary')
  summary(@CurrentUser('id') userId: string) {
    return this.gamification.getSummary(userId);
  }

  @Post('rewards/:rewardId/claim')
  claimReward(@CurrentUser('id') userId: string, @Param('rewardId') rewardId: string) {
    return this.gamification.claimReward(userId, rewardId);
  }
}
