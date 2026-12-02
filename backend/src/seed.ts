import { NestFactory } from '@nestjs/core';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { DeepPartial, Repository } from 'typeorm';
import { AppModule } from './app.module';
import { Tuition } from './entities/tuition.entity';
import { User } from './entities/user.entity';

// Adds made-up demo accounts and posts. Safe to run twice. Not for live sites.
async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Demo data must not be added to a live site.');
  }
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error'],
  });
  const users = app.get<Repository<User>>(getRepositoryToken(User));
  const tuitions = app.get<Repository<Tuition>>(getRepositoryToken(Tuition));
  const passwordHash = await bcrypt.hash('Demo@1234', 10);

  const add = async (email: string, data: DeepPartial<User>) =>
    (await users.findOneBy({ email })) ??
    (await users.save(users.create({ ...data, email, passwordHash })));

  await add('admin@example.com', {
    role: 'admin',
    adminProfile: { fullName: 'Demo Admin' },
  });
  await add('moderator@example.com', {
    role: 'moderator',
    adminProfile: { fullName: 'Demo Moderator' },
  });
  const student = await add('student@example.com', {
    role: 'student',
    phone: '01700000001',
    address: 'Dhanmondi, Dhaka',
    studentProfile: {
      firstName: 'Sadia',
      lastName: 'Rahman',
      gradeLevel: 'HSC / A-Levels',
    },
  });
  await add('tutor@example.com', {
    role: 'tutor',
    phone: '01700000002',
    address: 'Mirpur, Dhaka',
    tutorProfile: {
      fullName: 'Rakib Hasan',
      highestEducation: 'Undergraduate',
      preferredSubjects: 'Math, Physics',
    },
  });

  if (!(await tuitions.existsBy({ student: { id: student.id } }))) {
    const post = { student: { id: student.id }, daysPerWeek: 3 };
    await tuitions.save([
      {
        ...post,
        title: 'HSC ICT and Physics tutor',
        gradeLevel: 'HSC',
        subjects: 'ICT, Physics',
        location: 'Mirpur, Dhaka',
        salary: 12000,
        status: 'approved',
      },
      {
        ...post,
        title: 'Math and Science for Class 8',
        gradeLevel: 'Class 8',
        subjects: 'Math, Science',
        location: 'Gulshan, Dhaka',
        salary: 5000,
        status: 'approved',
      },
      {
        ...post,
        title: 'English tutor for O-Levels',
        gradeLevel: 'O-Levels',
        subjects: 'English',
        location: 'Dhanmondi, Dhaka',
        salary: 8000,
        status: 'pending',
      },
    ]);
  }
  await app.close();
  console.log('Demo data is ready.');
}
void seed();
