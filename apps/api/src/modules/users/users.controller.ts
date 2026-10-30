import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('guest-students')
  async createGuestStudent(
    @Body() body: { fullName?: string; avatarMascot?: string; gradeLevel?: number },
  ) {
    const fullName = body.fullName?.trim();
    if (!fullName) {
      throw new BadRequestException('Tên học sinh là bắt buộc.');
    }

    const user = await this.usersService.createGuestStudent({
      fullName,
      avatarMascot: body.avatarMascot,
      gradeLevel: body.gradeLevel,
    });

    const { passwordHash, pinHash, ...safeUser } = user as any;
    return safeUser;
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getUser(@Param('id') id: string, @CurrentUser('id') currentUserId: string) {
    if (id !== currentUserId) {
      throw new ForbiddenException('Bạn không có quyền xem hồ sơ này.');
    }
    const user = await this.usersService.findById(id);
    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng.');
    }
    const { passwordHash, pinHash, ...safeUser } = user as any;
    return safeUser;
  }
}
