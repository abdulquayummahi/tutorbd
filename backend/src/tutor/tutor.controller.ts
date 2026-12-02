// src/tutor/tutor.controller.ts
import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { RequestWithUser } from '../common/request-with-user';
import { TutorService } from './tutor.service';
import { UpdateTutorProfileDto } from './dto/tutor.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('tutor')
@Controller('api/tutors')
export class TutorController {
  constructor(private readonly tutorService: TutorService) {}

  @Get('dashboard/stats')
  getDashboard(@Req() req: RequestWithUser) {
    return this.tutorService.getDashboardStats(req.user.id);
  }

  @Get('tuitions')
  getMyTuitions(@Req() req: RequestWithUser) {
    return this.tutorService.getMyTuitions(req.user.id);
  }

  @Get('profile')
  getProfile(@Req() req: RequestWithUser) {
    return this.tutorService.getProfile(req.user.id);
  }

  @Patch('profile')
  updateProfile(
    @Body() dto: UpdateTutorProfileDto,
    @Req() req: RequestWithUser,
  ) {
    return this.tutorService.updateProfile(req.user.id, dto);
  }

  @Get('applications')
  getApplications(@Req() req: RequestWithUser) {
    return this.tutorService.getApplications(req.user.id);
  }

  // Must stay last, or it would catch the routes above.
  // Students need this page to choose a tutor.
  @Roles('student', 'tutor', 'moderator', 'admin')
  @Get(':id')
  getPublicProfile(@Param('id', ParseUUIDPipe) id: string) {
    return this.tutorService.getPublicProfile(id);
  }
}
