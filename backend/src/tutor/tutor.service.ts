import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Application } from '../entities/application.entity';
import { displayName, User } from '../entities/user.entity';
import { UpdateTutorProfileDto } from './dto/tutor.dto';

@Injectable()
export class TutorService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Application) private appRepo: Repository<Application>,
  ) {}

  async getDashboardStats(tutorId: string) {
    const pendingApplications = await this.appRepo.count({
      where: { tutor: { id: tutorId }, status: 'pending' },
    });
    const accepted = await this.appRepo.find({
      where: { tutor: { id: tutorId }, status: 'accepted' },
      relations: { tuition: true },
    });
    return {
      activeTuitions: accepted.length,
      pendingApplications,
      monthlyEarnings: accepted.reduce((sum, a) => sum + a.tuition.salary, 0),
    };
  }

  async getApplications(tutorId: string) {
    const list = await this.appRepo.find({
      where: { tutor: { id: tutorId } },
      relations: { tuition: true },
      order: { createdAt: 'DESC' },
    });
    return list.map((a) => ({
      id: a.id,
      title: a.tuition.title,
      status: a.status,
      createdAt: a.createdAt,
    }));
  }

  // Hired tutors may see how to contact the student.
  async getMyTuitions(tutorId: string) {
    const list = await this.appRepo.find({
      where: { tutor: { id: tutorId }, status: 'accepted' },
      relations: { tuition: { student: { studentProfile: true } } },
      order: { createdAt: 'DESC' },
    });
    return list.map(({ id, tuition }) => ({
      id,
      title: tuition.title,
      gradeLevel: tuition.gradeLevel,
      subjects: tuition.subjects,
      salary: tuition.salary,
      location: tuition.location,
      daysPerWeek: tuition.daysPerWeek,
      studentName: displayName(tuition.student),
      studentPhone: tuition.student.phone,
    }));
  }

  async getProfile(tutorId: string) {
    const { tutorProfile, email, phone, address } =
      await this.findTutor(tutorId);
    return {
      fullName: tutorProfile.fullName,
      highestEducation: tutorProfile.highestEducation,
      preferredSubjects: tutorProfile.preferredSubjects,
      verificationStatus: tutorProfile.verificationStatus,
      email,
      phone,
      address,
    };
  }

  async getPublicProfile(tutorId: string) {
    const user = await this.findTutor(tutorId);
    if (user.status !== 'Active')
      throw new NotFoundException('Tutor not found');
    const p = user.tutorProfile;
    return {
      id: user.id,
      fullName: p.fullName,
      highestEducation: p.highestEducation,
      preferredSubjects: p.preferredSubjects,
      isVerified: p.verificationStatus === 'verified',
    };
  }

  async updateProfile(tutorId: string, dto: UpdateTutorProfileDto) {
    const user = await this.findTutor(tutorId);
    const p = user.tutorProfile;
    if (
      dto.phone &&
      (await this.userRepo.existsBy({ phone: dto.phone, id: Not(tutorId) }))
    ) {
      throw new ConflictException('Phone number already in use');
    }
    const name = dto.fullName ?? p.fullName;
    const education = dto.highestEducation ?? p.highestEducation;
    // A verified tutor who changes these must be checked again.
    if (name !== p.fullName || education !== p.highestEducation) {
      p.verificationStatus = 'pending';
    }
    p.fullName = name;
    p.highestEducation = education;
    if (dto.preferredSubjects) p.preferredSubjects = dto.preferredSubjects;
    if (dto.phone) user.phone = dto.phone;
    if (dto.address) user.address = dto.address;
    await this.userRepo.save(user);
    return this.getProfile(tutorId);
  }

  private async findTutor(id: string) {
    const user = await this.userRepo.findOneBy({ id, role: 'tutor' });
    if (!user?.tutorProfile) throw new NotFoundException('Tutor not found');
    return user;
  }
}
