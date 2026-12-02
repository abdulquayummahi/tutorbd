import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Application } from '../entities/application.entity';
import { Tuition } from '../entities/tuition.entity';
import { MailService } from '../mail/mail.service';
import { CreateTuitionDto } from './dto/create-tuition.dto';

@Injectable()
export class TuitionService {
  constructor(
    @InjectRepository(Tuition) private tuitionRepo: Repository<Tuition>,
    @InjectRepository(Application) private appRepo: Repository<Application>,
    private mail: MailService,
  ) {}

  async createPost(dto: CreateTuitionDto, studentId: string) {
    const saved = await this.tuitionRepo.save(
      this.tuitionRepo.create({ ...dto, student: { id: studentId } }),
    );
    return { id: saved.id, status: saved.status };
  }

  // Student details are left out on purpose: this list is public.
  findAll() {
    return this.tuitionRepo.find({
      where: { status: 'approved' },
      order: { createdAt: 'DESC' },
    });
  }

  async findAvailable(tutorId: string) {
    const applied = await this.appRepo.find({
      where: { tutor: { id: tutorId } },
      relations: { tuition: true },
    });
    const ids = new Set(applied.map((a) => a.tuition.id));
    return (await this.findAll()).filter((t) => !ids.has(t.id));
  }

  async deletePost(id: string, studentId: string) {
    await this.findEditable(id, studentId);
    await this.tuitionRepo.delete(id);
    return { message: 'Tuition deleted successfully' };
  }

  async replacePost(id: string, dto: CreateTuitionDto, studentId: string) {
    const tuition = await this.findEditable(id, studentId);
    // Changed text must be checked by a moderator again.
    await this.tuitionRepo.save(
      this.tuitionRepo.merge(tuition, dto, { status: 'pending' }),
    );
    return { id, status: 'pending' };
  }

  private async findEditable(id: string, studentId: string) {
    const tuition = await this.tuitionRepo.findOne({
      where: { id, student: { id: studentId } },
    });
    if (!tuition) throw new NotFoundException('Post not found');
    if (['fulfilled', 'removed'].includes(tuition.status)) {
      throw new BadRequestException(`This post is already ${tuition.status}`);
    }
    return tuition;
  }

  async applyForTuition(tuitionId: string, tutorId: string) {
    const tuition = await this.tuitionRepo.findOneBy({
      id: tuitionId,
      status: 'approved',
    });
    if (!tuition) {
      throw new NotFoundException('This tuition is not open for applications');
    }
    const result = await this.appRepo
      .createQueryBuilder()
      .insert()
      .values({ tuition: { id: tuitionId }, tutor: { id: tutorId } })
      .orIgnore()
      .returning('id')
      .execute();
    if ((result.raw as unknown[]).length === 0) {
      throw new ConflictException('You already applied for this tuition');
    }
    return { message: 'Application sent' };
  }

  async updateApplicationStatus(
    appId: string,
    status: string,
    studentId: string,
  ) {
    const application = await this.appRepo.findOne({
      where: { id: appId, tuition: { student: { id: studentId } } },
      relations: { tuition: true, tutor: true },
    });
    if (!application) throw new NotFoundException('Application not found');
    if (application.status !== 'pending') {
      throw new BadRequestException('You already answered this application');
    }

    if (status === 'rejected') {
      await this.appRepo.update(appId, { status });
      return { id: appId, status };
    }

    // All or nothing: hire this tutor, close the post, reject the others.
    await this.appRepo.manager.transaction(async (manager) => {
      const closed = await manager.update(
        Tuition,
        { id: application.tuition.id, status: 'approved' },
        { status: 'fulfilled' },
      );
      if (!closed.affected) {
        throw new BadRequestException('This post is no longer open');
      }
      await manager.update(
        Application,
        { tuition: { id: application.tuition.id }, status: 'pending' },
        { status: 'rejected' },
      );
      await manager.update(Application, appId, { status: 'accepted' });
    });
    await this.mail.send(
      application.tutor.email,
      'TutorBD: Application accepted',
      `Your application for "${application.tuition.title}" was accepted. Log in to contact the student.`,
    );
    return { id: appId, status };
  }
}
