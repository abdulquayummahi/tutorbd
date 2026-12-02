import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { DeepPartial, Repository } from 'typeorm';
import { displayName, User } from '../entities/user.entity';
import { SettingsService } from '../settings/settings.service';
import { LoginDto, RegisterStudentDto, RegisterTutorDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    private jwtService: JwtService,
    private settings: SettingsService,
  ) {}

  registerStudent(dto: RegisterStudentDto) {
    const { firstName, lastName, gradeLevel } = dto;
    return this.register(dto, {
      role: 'student',
      studentProfile: { firstName, lastName, gradeLevel },
    });
  }

  registerTutor(dto: RegisterTutorDto) {
    const { fullName, highestEducation, preferredSubjects } = dto;
    return this.register(dto, {
      role: 'tutor',
      tutorProfile: { fullName, highestEducation, preferredSubjects },
    });
  }

  private async register(
    dto: RegisterStudentDto | RegisterTutorDto,
    rest: DeepPartial<User>,
  ) {
    const { email, phone, address, password } = dto;
    if (await this.userRepo.existsBy([{ email }, { phone }])) {
      throw new ConflictException('Email or phone number already in use');
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.userRepo.save(
      this.userRepo.create({ email, phone, address, passwordHash, ...rest }),
    );
    return { id: user.id, email: user.email, role: user.role };
  }

  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({
      where: dto.email ? { email: dto.email } : { phone: dto.phone },
    });
    // passwordHash is hidden by default, so ask for it here only.
    const secret =
      user &&
      (await this.userRepo.findOne({
        where: { id: user.id },
        select: { id: true, passwordHash: true },
        loadEagerRelations: false,
      }));
    if (
      !user ||
      !secret ||
      !(await bcrypt.compare(dto.password, secret.passwordHash))
    ) {
      throw new UnauthorizedException('Wrong email, phone or password');
    }
    if (user.status !== 'Active') {
      throw new ForbiddenException('This account is suspended');
    }
    if (user.role !== 'admin' && (await this.settings.get()).maintenanceMode) {
      throw new ForbiddenException('TutorBD is under maintenance');
    }
    return {
      token: this.jwtService.sign({ sub: user.id }),
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: displayName(user),
      },
    };
  }
}
