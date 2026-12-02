import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { In, Repository } from 'typeorm';
import { Tuition } from '../entities/tuition.entity';
import { displayName, User } from '../entities/user.entity';
import { SettingsService } from '../settings/settings.service';
import { CreateStaffDto } from './dto/admin.dto';

const summary = (u: User) => ({
  id: u.id,
  name: displayName(u),
  email: u.email,
  role: u.role,
  status: u.status,
});

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Tuition) private tuitionRepo: Repository<Tuition>,
    private settings: SettingsService,
  ) {}

  async getDashboardStats() {
    const totalStudents = await this.userRepo.countBy({ role: 'student' });
    const totalTutors = await this.userRepo.countBy({ role: 'tutor' });
    // Only posts with a hired tutor earn commission.
    const salaries =
      (await this.tuitionRepo.sum('salary', { status: 'fulfilled' })) ?? 0;
    const { commissionRate } = await this.settings.get();
    return {
      totalStudents,
      totalTutors,
      monthlyRevenue: Math.round((Number(salaries) * commissionRate) / 100),
    };
  }

  async createStaff(dto: CreateStaffDto) {
    if (await this.userRepo.existsBy({ email: dto.email })) {
      throw new ConflictException('Email already in use');
    }
    const staff = await this.userRepo.save(
      this.userRepo.create({
        email: dto.email,
        passwordHash: await bcrypt.hash(dto.password, 10),
        role: dto.role,
        status: 'Active',
        adminProfile: { fullName: dto.fullName },
      }),
    );
    return summary(staff);
  }

  async getAllStaff() {
    const staff = await this.userRepo.findBy({
      role: In(['admin', 'moderator']),
    });
    return staff.map(summary);
  }

  async deleteStaff(id: string, currentUserId: string) {
    if (id === currentUserId) {
      throw new BadRequestException('You cannot remove your own account');
    }
    const result = await this.userRepo.delete({
      id,
      role: In(['admin', 'moderator']),
    });
    if (!result.affected) throw new NotFoundException('Staff not found');
    return { message: 'Access revoked' };
  }

  async getAllUsers() {
    const users = await this.userRepo.findBy({
      role: In(['student', 'tutor']),
    });
    return users.map(summary);
  }

  async updateUserStatus(id: string, status: string) {
    const result = await this.userRepo.update(
      { id, role: In(['student', 'tutor']) },
      { status },
    );
    if (!result.affected) throw new NotFoundException('User not found');
    return { id, status };
  }
}
