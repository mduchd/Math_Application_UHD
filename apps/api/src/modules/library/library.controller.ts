import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { LibraryService } from './library.service';
import { SaveLibraryItemDto } from './dto/save-library-item.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('library')
export class LibraryController {
  constructor(private readonly libraryService: LibraryService) {}

  @Get('public')
  async getPublicLibrary() {
    return this.libraryService.getPublicLibrary();
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-items')
  async getMyLibrary(@CurrentUser('id') userId: string) {
    return this.libraryService.getUserLibrary(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('user/:userId')
  async getUserLibrary(@Param('userId') userId: string, @CurrentUser('id') currentUserId: string) {
    return this.libraryService.getVisibleUserLibrary(userId, currentUserId);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  async createItem(
    @CurrentUser('id') userId: string,
    @Body() dto: SaveLibraryItemDto,
  ) {
    return this.libraryService.createItem(userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async updateItem(@Param('id') itemId: string, @CurrentUser('id') userId: string, @Body() dto: SaveLibraryItemDto) {
    return this.libraryService.updateItem(itemId, userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id/toggle-visibility')
  async toggleVisibility(
    @Param('id') itemId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.libraryService.toggleVisibility(itemId, userId);
  }
}
