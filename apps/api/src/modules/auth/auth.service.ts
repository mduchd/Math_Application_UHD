import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client } from 'google-auth-library';
import * as bcrypt from 'bcryptjs';
import { prisma } from '../../database/prisma';
import { RegisterTeacherDto } from './dto/register-teacher.dto';
import { LoginTeacherDto } from './dto/login-teacher.dto';
import { RegisterStudentDto } from './dto/register-student.dto';
import { LoginStudentDto } from './dto/login-student.dto';
import { GoogleAuthDto } from './dto/google-auth.dto';
import { GuestLoginDto } from './dto/guest-login.dto';
import { UpgradeGuestDto } from './dto/upgrade-guest.dto';
import { StudentLoginLimiter } from './student-login-limiter';

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client;

  constructor(
    private readonly jwtService: JwtService,
    private readonly loginLimiter: StudentLoginLimiter,
  ) {
    this.googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
  }

  private sanitizeUser(user: any) {
    const { passwordHash, pinHash, ...safeUser } = user;
    const isGuest = !passwordHash && !pinHash && !user.googleId;
    return {
      ...safeUser,
      isGuest,
    };
  }

  private generateToken(user: { id: string; role: string; fullName: string; isGuest?: boolean }) {
    const payload = {
      sub: user.id,
      role: user.role,
      fullName: user.fullName,
      isGuest: !!user.isGuest,
    };
    return this.jwtService.sign(payload);
  }

  // --- GOOGLE OAUTH AUTHENTICATION ---
  async googleAuth(dto: GoogleAuthDto) {
    let payload: { sub: string; email?: string; name?: string; picture?: string };

    const clientId = process.env.GOOGLE_CLIENT_ID;
    if (!clientId || clientId === 'mock-google-client-id.apps.googleusercontent.com') {
      throw new UnauthorizedException('Đăng nhập Google chưa được cấu hình.');
    }
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken: dto.credential,
        audience: clientId,
      });
      const ticketPayload = ticket.getPayload();
      if (!ticketPayload) {
        throw new UnauthorizedException('Không thể lấy thông tin tài khoản từ Google.');
      }
      payload = {
        sub: ticketPayload.sub,
        email: ticketPayload.email_verified ? ticketPayload.email : undefined,
        name: ticketPayload.name,
        picture: ticketPayload.picture,
      };
    } catch {
      throw new UnauthorizedException('Xác thực tài khoản Google thất bại. Vui lòng thử lại.');
    }

    const email = payload.email?.toLowerCase();
    const googleId = payload.sub;
    const fullName = payload.name || 'Người dùng Google';
    const avatarUrl = payload.picture;
    const targetRole = dto.role || 'TEACHER';

    // 1. Tìm user theo googleId
    let user = await prisma.user.findUnique({
      where: { googleId },
    });

    // 2. Nếu chưa có theo googleId, tìm theo email để liên kết
    if (!user && email) {
      user = await prisma.user.findFirst({
        where: { email },
      });

      if (user) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            googleId,
            avatarUrl: avatarUrl || user.avatarUrl,
          },
        });
      }
    }

    // 3. Nếu chưa từng tồn tại, tạo mới
    if (!user) {
      user = await prisma.user.create({
        data: {
          role: targetRole,
          fullName,
          email,
          googleId,
          avatarUrl,
          gradeLevel: dto.gradeLevel ?? 3,
          avatarMascot: targetRole === 'STUDENT' ? '🦉' : undefined,
        },
      });
    }

    const accessToken = this.generateToken(user);
    return {
      user: this.sanitizeUser(user),
      accessToken,
    };
  }

  // --- GIÁO VIÊN ---
  async registerTeacher(dto: RegisterTeacherDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await prisma.user.findFirst({
      where: { email },
    });

    if (existing) {
      throw new ConflictException('Email này đã được đăng ký tài khoản.');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);

    const user = await prisma.user.create({
      data: {
        role: 'TEACHER',
        fullName: dto.fullName.trim(),
        email,
        passwordHash,
        gradeLevel: dto.gradeLevel ?? 3,
      },
    });

    const accessToken = this.generateToken(user);
    return {
      user: this.sanitizeUser(user),
      accessToken,
    };
  }

  async loginTeacher(dto: LoginTeacherDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await prisma.user.findFirst({
      where: { email, role: 'TEACHER' },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác.');
    }

    const isMatch = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isMatch) {
      throw new UnauthorizedException('Email hoặc mật khẩu không chính xác.');
    }

    const accessToken = this.generateToken(user);
    return {
      user: this.sanitizeUser(user),
      accessToken,
    };
  }

  // --- HỌC SINH ---
  async registerStudent(dto: RegisterStudentDto) {
    const fullName = dto.fullName.trim();
    let username = dto.username?.trim().toLowerCase();

    if (username) {
      const existing = await prisma.user.findFirst({
        where: { username },
      });
      if (existing) {
        throw new ConflictException('Tên đăng nhập này đã có bạn sử dụng.');
      }
    } else {
      const namePart = fullName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]/g, '')
        .toLowerCase();
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      username = `${namePart || 'kid'}_${randomSuffix}`;
    }

    const salt = await bcrypt.genSalt(10);
    const pinHash = await bcrypt.hash(dto.pin, salt);

    const user = await prisma.user.create({
      data: {
        role: 'STUDENT',
        fullName,
        username,
        pinHash,
        avatarMascot: dto.avatarMascot || '🦉',
        gradeLevel: dto.gradeLevel ?? 3,
      },
    });

    const accessToken = this.generateToken(user);
    return {
      user: this.sanitizeUser(user),
      accessToken,
    };
  }

  async loginStudent(dto: LoginStudentDto, ip: string) {
    const identifier = dto.identifier.trim();

    const user = await prisma.user.findFirst({
      where: {
        role: 'STUDENT',
        OR: [
          { username: identifier.toLowerCase() },
          { fullName: { equals: identifier, mode: 'insensitive' } },
        ],
      },
    });

    // Đếm theo user id khi tìm thấy, để username và họ tên của cùng một bé dùng chung bộ đếm.
    const attempt = this.loginLimiter.begin(user?.id ?? `unknown:${identifier.toLowerCase()}`, ip);

    if (!user || !user.pinHash) {
      throw new UnauthorizedException('Không tìm thấy tài khoản học sinh hoặc mã PIN chưa được thiết lập.');
    }

    const isMatch = await bcrypt.compare(dto.pin, user.pinHash);
    if (!isMatch) {
      throw new UnauthorizedException('Mã PIN không đúng, bé hãy kiểm tra lại nhé!');
    }
    attempt.succeeded();

    const accessToken = this.generateToken(user);
    return {
      user: this.sanitizeUser(user),
      accessToken,
    };
  }

  // --- CHẾ ĐỘ KHÁCH (GUEST MODE) ---
  async loginAsGuest(dto: GuestLoginDto) {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const fullName = dto.fullName?.trim() || `Bé Khám Phá #${randomSuffix}`;
    const avatarMascot = dto.avatarMascot || '🦉';
    const gradeLevel = dto.gradeLevel ?? 3;

    const user = await prisma.user.create({
      data: {
        role: 'STUDENT',
        fullName,
        avatarMascot,
        gradeLevel,
      },
    });

    const accessToken = this.generateToken({ ...user, isGuest: true });
    return {
      user: this.sanitizeUser(user),
      accessToken,
    };
  }

  async upgradeGuest(userId: string, dto: UpgradeGuestDto) {
    const existing = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!existing) {
      throw new NotFoundException('Không tìm thấy tài khoản người dùng.');
    }

    const notAGuest = 'Tài khoản này đã được lưu rồi, bạn không cần tạo mã PIN mới nhé.';
    if (existing.role !== 'STUDENT' || existing.pinHash || existing.passwordHash || existing.googleId) {
      throw new ForbiddenException(notAGuest);
    }

    const salt = await bcrypt.genSalt(10);
    const pinHash = await bcrypt.hash(dto.pin, salt);

    const fullName = dto.fullName?.trim() || existing.fullName;
    const avatarMascot = dto.avatarMascot || existing.avatarMascot || '🦉';
    const gradeLevel = dto.gradeLevel ?? existing.gradeLevel ?? 3;

    // Sinh username thân thiện nếu chưa có
    let username = existing.username;
    if (!username) {
      const namePart = fullName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-zA-Z0-9]/g, '')
        .toLowerCase();
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      username = `${namePart || 'kid'}_${randomSuffix}`;
    }

    // Điều kiện guest nằm trong chính câu UPDATE để hai request đồng thời không cùng đặt được PIN.
    const { count } = await prisma.user.updateMany({
      where: { id: userId, role: 'STUDENT', pinHash: null, passwordHash: null, googleId: null },
      data: {
        fullName,
        username,
        pinHash,
        avatarMascot,
        gradeLevel,
      },
    });
    if (count !== 1) {
      throw new ForbiddenException(notAGuest);
    }
    const updatedUser = await prisma.user.findUniqueOrThrow({ where: { id: userId } });

    const accessToken = this.generateToken({ ...updatedUser, isGuest: false });
    return {
      user: this.sanitizeUser(updatedUser),
      accessToken,
    };
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new UnauthorizedException('Người dùng không tồn tại.');
    }

    return this.sanitizeUser(user);
  }
}
