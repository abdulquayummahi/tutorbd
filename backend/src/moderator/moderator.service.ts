import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { Report } from '../entities/report.entity';
import { Tuition } from '../entities/tuition.entity';
import { TutorProfile } from '../entities/tutor-profile.entity';
import { displayName, User } from '../entities/user.entity';
import { MailService } from '../mail/mail.service';

@Injectable()
export class ModeratorService {
  constructor(
    @InjectRepository(Tuition) private tuitionRepo: Repository<Tuition>,
    @InjectRepository(TutorProfile)
    private tutorProfileRepo: Repository<TutorProfile>,
    @InjectRepository(Report) private reportRepo: Repository<Report>,
    @InjectRepository(User) private userRepo: Repository<User>,
    private mail: MailService,
  ) {}

  async getStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return {
      pendingApprovals: await this.tuitionRepo.countBy({ status: 'pending' }),
      pendingVerifications: await this.tutorProfileRepo.countBy({
        verificationStatus: 'pending',
      }),
      openReports: await this.reportRepo.countBy({ status: 'open' }),
      resolvedToday: await this.reportRepo.countBy({
        resolvedAt: MoreThanOrEqual(today),
      }),
    };
  }

  async getPendingTuitions() {
    const list = await this.tuitionRepo.find({
      where: { status: 'pending' },
      relations: { student: { studentProfile: true } },
      order: { createdAt: 'ASC' },
    });
    return list.map(({ student, ...t }) => ({
      ...t,
      studentName: displayName(student),
    }));
  }

  async updateTuitionStatus(id: string, status: string) {
    const result = await this.tuitionRepo.update(
      { id, status: 'pending' },
      { status },
    );
    if (!result.affected) {
      throw new NotFoundException('This post is not waiting for approval');
    }
    return { id, status };
  }

  async getPendingQualifications() {
    const list = await this.tutorProfileRepo.find({
      where: { verificationStatus: 'pending' },
      relations: { user: true },
    });
    return list.map((p) => ({
      id: p.id,
      tutorName: p.fullName,
      highestEducation: p.highestEducation,
      preferredSubjects: p.preferredSubjects,
      email: p.user.email,
    }));
  }

  async updateQualificationStatus(id: string, status: string) {
    const profile = await this.tutorProfileRepo.findOne({
      where: { id },
      relations: { user: true },
    });
    if (!profile) throw new NotFoundException('Tutor profile not found');

    await this.tutorProfileRepo.update(id, { verificationStatus: status });
    if (status === 'verified') {
      await this.mail.send(
        profile.user.email,
        'TutorBD: You are verified',
        `Congratulations ${profile.fullName}, your qualifications have been verified.`,
      );
    }
    return { id, status };
  }

  async getOpenReports() {
    const reports = await this.reportRepo.find({
      where: { status: 'open' },
      relations: { reporter: { studentProfile: true, tutorProfile: true } },
      order: { createdAt: 'DESC' },
    });
    return Promise.all(
      reports.map(async (r) => ({
        id: r.id,
        targetType: r.targetType,
        targetName: await this.targetName(r),
        reason: r.reason,
        reportedBy: displayName(r.reporter),
        createdAt: r.createdAt,
      })),
    );
  }

  private async targetName(r: Report) {
    if (r.targetType === 'tuition') {
      const post = await this.tuitionRepo.findOneBy({ id: r.targetId });
      return post?.title ?? 'Deleted post';
    }
    const user = await this.userRepo.findOneBy({ id: r.targetId });
    return user ? displayName(user) : 'Deleted user';
  }

  async resolveReport(id: string, action: string) {
    const report = await this.reportRepo.findOneBy({ id });
    if (!report) throw new NotFoundException('Report not found');
    if (report.status !== 'open') {
      throw new BadRequestException('This report is already closed');
    }
    const status = action === 'suspend' ? 'resolved' : 'dismissed';
    await this.reportRepo.manager.transaction(async (manager) => {
      if (action === 'suspend' && report.targetType === 'tuition') {
        await manager.update(Tuition, report.targetId, { status: 'removed' });
      } else if (action === 'suspend') {
        await manager.update(
          User,
          { id: report.targetId, role: 'tutor' },
          { status: 'Suspended' },
        );
      }
      await manager.update(Report, id, { status, resolvedAt: new Date() });
    });
    return { id, status };
  }

  async deleteReport(id: string) {
    const result = await this.reportRepo.delete(id);
    if (!result.affected) throw new NotFoundException('Report not found');
    return { message: 'Report permanently deleted' };
  }
}
