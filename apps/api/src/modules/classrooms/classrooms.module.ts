import { Module } from '@nestjs/common';
import { ClassroomsController } from './classrooms.controller';
import { ClassroomsService } from './classrooms.service';
import { TeacherStudentsService } from './teacher-students.service';

@Module({
  controllers: [ClassroomsController],
  providers: [ClassroomsService, TeacherStudentsService],
  exports: [ClassroomsService],
})
export class ClassroomsModule {}
