import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '../../database/prisma';
import { Prisma } from '@prisma/client';
import { LibraryItem, LibraryItemType } from '@kid-elearning/types';
import { SaveLibraryItemDto } from './dto/save-library-item.dto';

type ItemWithAuthor = Prisma.LibraryItemGetPayload<{ include: { author: { select: { fullName: true; role: true } } } }>;

@Injectable()
export class LibraryService {
  private formatItem(item: ItemWithAuthor): LibraryItem {
    const rawContent = item.quizContent && typeof item.quizContent === 'object' && !Array.isArray(item.quizContent)
      ? item.quizContent : {};
    return {
      id: item.id,
      authorId: item.authorId,
      authorName: item.author?.fullName || 'Người dùng',
      authorRole: item.author?.role || 'STUDENT',
      title: item.title,
      subject: item.subject,
      visibility: item.visibility,
      itemType: (['EXERCISE', 'QUIZ', 'FLASHCARD'].includes(item.itemType) ? item.itemType : 'EXERCISE') as LibraryItemType,
      questionsCount: Array.isArray(rawContent.questions)
        ? rawContent.questions.length
        : typeof rawContent.questionsCount === 'number'
          ? rawContent.questionsCount
          : 0,
      content: rawContent,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    };
  }

  async getUserLibrary(userId: string): Promise<LibraryItem[]> {
    const items = await prisma.libraryItem.findMany({
      where: { authorId: userId },
      include: {
        author: { select: { fullName: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return items.map((i) => this.formatItem(i));
  }

  async getVisibleUserLibrary(userId: string, currentUserId: string): Promise<LibraryItem[]> {
    if (userId === currentUserId) return this.getUserLibrary(userId);
    const items = await prisma.libraryItem.findMany({
      where: { authorId: userId, visibility: 'PUBLIC' },
      include: { author: { select: { fullName: true, role: true } } },
      orderBy: { createdAt: 'desc' },
    });
    return items.map((item) => this.formatItem(item));
  }

  async getPublicLibrary(): Promise<LibraryItem[]> {
    const items = await prisma.libraryItem.findMany({
      where: { visibility: 'PUBLIC' },
      include: {
        author: { select: { fullName: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return items.map((i) => this.formatItem(i));
  }

  async createItem(
    userId: string,
    dto: SaveLibraryItemDto,
  ): Promise<LibraryItem> {
    this.validateCorrectAnswers(dto);
    const created = await prisma.libraryItem.create({
      data: {
        authorId: userId,
        title: dto.title.trim(),
        subject: dto.subject,
        visibility: dto.visibility || 'PRIVATE',
        itemType: dto.itemType || 'EXERCISE',
        quizContent: dto.content as unknown as Prisma.InputJsonValue,
      },
      include: {
        author: { select: { fullName: true, role: true } },
      },
    });

    return this.formatItem(created);
  }

  async updateItem(itemId: string, userId: string, dto: SaveLibraryItemDto): Promise<LibraryItem> {
    this.validateCorrectAnswers(dto);
    const updated = await prisma.libraryItem.updateMany({
      where: { id: itemId, authorId: userId },
      data: { title: dto.title.trim(), subject: dto.subject.trim(), visibility: dto.visibility,
        itemType: dto.itemType, quizContent: dto.content as unknown as Prisma.InputJsonValue },
    });
    if (!updated.count) throw new NotFoundException('Không tìm thấy bài tập hoặc bạn không có quyền sửa!');
    const item = await prisma.libraryItem.findFirst({
      where: { id: itemId, authorId: userId },
      include: { author: { select: { fullName: true, role: true } } },
    });
    if (!item) throw new NotFoundException('Không tìm thấy bài tập.');
    return this.formatItem(item);
  }

  private validateCorrectAnswers(dto: SaveLibraryItemDto) {
    if (dto.content.questions.some((question) => question.correctIndex >= question.options.length)) {
      throw new BadRequestException('Đáp án đúng phải thuộc các lựa chọn của câu hỏi.');
    }
  }

  async toggleVisibility(itemId: string, userId: string): Promise<LibraryItem> {
    const item = await prisma.libraryItem.findUnique({
      where: { id: itemId },
    });

    if (!item || item.authorId !== userId) {
      throw new NotFoundException('Không tìm thấy bài tập hoặc bạn không có quyền sửa!');
    }

    const updated = await prisma.libraryItem.update({
      where: { id: itemId },
      data: {
        visibility: item.visibility === 'PUBLIC' ? 'PRIVATE' : 'PUBLIC',
      },
      include: {
        author: { select: { fullName: true, role: true } },
      },
    });

    return this.formatItem(updated);
  }
}
