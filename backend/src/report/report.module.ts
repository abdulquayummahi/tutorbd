import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Report } from '../entities/report.entity';
import { Tuition } from '../entities/tuition.entity';
import { User } from '../entities/user.entity';
import { ReportController } from './report.controller';
import { ReportService } from './report.service';

@Module({
  imports: [TypeOrmModule.forFeature([Report, Tuition, User]), AuthModule],
  controllers: [ReportController],
  providers: [ReportService],
})
export class ReportModule {}
