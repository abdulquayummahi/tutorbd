import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Report } from '../entities/report.entity';
import { Tuition } from '../entities/tuition.entity';
import { User } from '../entities/user.entity';
import { CreateReportDto } from './report.dto';

@Injectable()
export class ReportService {
  constructor(
    @InjectRepository(Report) private reportRepo: Repository<Report>,
    @InjectRepository(Tuition) private tuitionRepo: Repository<Tuition>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) {}

  async create(dto: CreateReportDto, reporterId: string) {
    const exists =
      dto.targetType === 'tuition'
        ? await this.tuitionRepo.existsBy({ id: dto.targetId })
        : await this.userRepo.existsBy({ id: dto.targetId, role: 'tutor' });
    if (!exists) throw new NotFoundException('That item does not exist');

    const duplicate = await this.reportRepo.existsBy({
      targetId: dto.targetId,
      reporter: { id: reporterId },
      status: 'open',
    });
    if (duplicate) throw new ConflictException('You already reported this');

    await this.reportRepo.save(
      this.reportRepo.create({ ...dto, reporter: { id: reporterId } }),
    );
    return { message: 'Report sent to the moderators' };
  }
}
