import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import type { RequestWithUser } from '../common/request-with-user';
import { CreateReportDto } from './report.dto';
import { ReportService } from './report.service';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('student', 'tutor')
@Controller('api/reports')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Post()
  create(@Body() dto: CreateReportDto, @Req() req: RequestWithUser) {
    return this.reportService.create(dto, req.user.id);
  }
}
