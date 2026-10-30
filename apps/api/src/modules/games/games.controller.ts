import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CompleteGateDto } from './dto/complete-gate.dto';
import { GamesService } from './games.service';

@UseGuards(JwtAuthGuard)
@Controller('games')
export class GamesController {
  constructor(private readonly games: GamesService) {}
  @Get('progress') list(@CurrentUser('id') userId: string) { return this.games.list(userId); }
  @Get('history') history(@CurrentUser('id') userId: string) { return this.games.history(userId); }
  @Post(':mapId/gates/:gateId/complete') complete(@CurrentUser('id') userId: string, @Param('mapId') mapId: string, @Param('gateId', ParseIntPipe) gateId: number, @Body() body: CompleteGateDto) {
    return this.games.complete(userId, mapId, gateId, body.answers, body.difficulty, body.missedIndexes, body.attemptId);
  }
}
