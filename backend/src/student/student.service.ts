import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Not, Repository } from 'typeorm';
import { Application } from '../entities/application.entity';
import { Tuition } from '../entities/tuition.entity';
import { User } from '../entities/user.entity';
import { UpdateStudentProfileDto } from './dto/student.dto';

@Injectable()
export class StudentService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Tuition) private tuitionRepo: Repository<Tuition>,
    @InjectRepository(Application) private appRepo: Repository<Application>,
  ) {}

  async getDashboardStats(studentId: string) {
    const activePosts = await this.tuitionRepo.count({
      where: {
        student: { id: studentId },
        status: In(['pending', 'approved']),
      },
    });
    const tutorsHired = await this.appRepo.count({
      where: { tuition: { student: { id: studentId } }, status: 'accepted' },
    });
    return { activePosts, tutorsHired };
  }

  async getMyPosts(studentId: string) {
    const posts = await this.tuitionRepo.find({
      where: { student: { id: studentId } },
      relations: { applications: { tutor: { tutorProfile: true } } },
      order: { createdAt: 'DESC' },
    });
    return posts.map(({ applications, ...post }) => ({
      ...post,
      applications: applications.map((a) => ({
        id: a.id,
        status: a.status,
        tutorId: a.tutor.id,
        tutorName: a.tutor.tutorProfile?.fullName,
        education: a.tutor.tutorProfile?.highestEducation,
        verified: a.tutor.tutorProfile?.verificationStatus === 'verified',
        // Contact details are shared only after hiring.
        ...(a.status === 'accepted' && {
          phone: a.tutor.phone,
          email: a.tutor.email,
        }),
      })),
    }));
  }

  async getProfile(studentId: string) {
    const user = await this.findUser(studentId);
    return {
      firstName: user.studentProfile?.firstName,
      lastName: user.studentProfile?.lastName,
      gradeLevel: user.studentProfile?.gradeLevel,
      email: user.email,
      phone: user.phone,
      address: user.address,
    };
  }

  async updateProfile(studentId: string, dto: UpdateStudentProfileDto) {
    const user = await this.findUser(studentId);
    const { phone, address, firstName, lastName } = dto;
    if (
      phone &&
      (await this.userRepo.existsBy({ phone, id: Not(studentId) }))
    ) {
      throw new ConflictException('Phone number already in use');
    }
    if (phone) user.phone = phone;
    if (address) user.address = address;
    if (firstName) user.studentProfile.firstName = firstName;
    if (lastName) user.studentProfile.lastName = lastName;
    await this.userRepo.save(user);
    return this.getProfile(studentId);
  }

  private async findUser(id: string) {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}
