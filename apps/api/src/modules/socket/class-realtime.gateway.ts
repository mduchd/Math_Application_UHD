import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ClassroomMember, MembershipStatus } from '@kid-elearning/types';
import { JwtService } from '@nestjs/jwt';
import { prisma } from '../../database/prisma';
import { JwtPayload } from '../auth/jwt.strategy';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class ClassRealtimeGateway {
  constructor(private readonly jwtService: JwtService) {}

  @WebSocketServer()
  server: Server;

  @SubscribeMessage('join_room')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string },
  ) {
    const token: unknown = client.handshake.auth?.token;
    if (typeof token !== 'string' || typeof data?.roomId !== 'string') return { event: 'forbidden' };

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      return { event: 'forbidden' };
    }
    const user = await prisma.user.findUnique({ where: { id: payload.sub }, select: { id: true, role: true } });
    if (!user) return { event: 'forbidden' };

    const isOwnRoom = user.role === 'STUDENT' && data.roomId === `student_${user.id}`;
    const classroomId = data.roomId.startsWith('class_') ? data.roomId.slice(6) : '';
    const ownsClass = user.role === 'TEACHER' && classroomId
      ? await prisma.classroom.findFirst({ where: { id: classroomId, teacherId: user.id }, select: { id: true } })
      : null;
    if (!isOwnRoom && !ownsClass) return { event: 'forbidden' };
    await client.join(data.roomId);
    return { event: 'joined', data: { roomId: data.roomId } };
  }

  /**
   * Bắn thông báo tức thì tới phòng của Giáo viên khi có Học sinh mới xin vào lớp
   */
  notifyTeacherStudentJoined(classroomId: string, member: ClassroomMember) {
    if (this.server) {
      this.server.to(`class_${classroomId}`).emit('student_join_request', {
        message: `Học sinh ${member.studentName} vừa nhập mã xin vào lớp!`,
        member,
      });
    }
  }

  /**
   * Bắn thông báo kết quả duyệt trực tiếp về cho Học sinh
   */
  notifyStudentApprovalResult(studentId: string, status: MembershipStatus) {
    if (this.server) {
      this.server.to(`student_${studentId}`).emit('approval_result', {
        status,
        message:
          status === 'APPROVED'
            ? 'Chúc mừng! Thầy cô đã phê duyệt bạn vào lớp học!'
            : 'Yêu cầu tham gia lớp học của bạn đã bị từ chối.',
      });
    }
  }
}
