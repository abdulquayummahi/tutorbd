// src/entities/user.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { Tuition } from './tuition.entity';
import { Application } from './application.entity';
import { StudentProfile } from './student-profile.entity';
import { TutorProfile } from './tutor-profile.entity';
import { AdminProfile } from './admin-profile.entity';

import { Report } from './report.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  // Never loaded unless a query asks for it by name.
  @Column({ select: false })
  passwordHash: string;

  @Column({ type: 'varchar', default: 'student' })
  role: string;

  @Column({ type: 'varchar', default: 'Active' })
  status: string;

  @Column({ type: 'varchar', nullable: true, unique: true })
  phone: string;

  @Column({ nullable: true })
  address: string;

  // --- ONE-TO-ONE PROFILES ---
  @OneToOne(() => StudentProfile, (profile) => profile.user, {
    cascade: true,
    eager: true,
  })
  studentProfile: StudentProfile;

  @OneToOne(() => TutorProfile, (profile) => profile.user, {
    cascade: true,
    eager: true,
  })
  tutorProfile: TutorProfile;

  @OneToOne(() => AdminProfile, (profile) => profile.user, {
    cascade: true,
    eager: true,
  })
  adminProfile: AdminProfile;

  // --- ONE-TO-MANY ---
  @OneToMany(() => Tuition, (tuition) => tuition.student)
  tuitions: Tuition[];

  @OneToMany(() => Application, (application) => application.tutor)
  applications: Application[];

  @OneToMany(() => Report, (report) => report.reporter)
  reports: Report[];
}

export function displayName(user: User): string {
  if (user.studentProfile) {
    return `${user.studentProfile.firstName} ${user.studentProfile.lastName}`;
  }
  return (
    user.tutorProfile?.fullName ?? user.adminProfile?.fullName ?? 'Unknown'
  );
}
