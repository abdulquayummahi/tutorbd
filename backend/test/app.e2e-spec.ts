import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { expect } from 'expect';
import {
  after as afterAll,
  before as beforeAll,
  describe,
  it,
} from 'node:test';
import request from 'supertest';
import type { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { User } from '../src/entities/user.entity';
import { setupApp } from '../src/setup';

// These tests add data. Use an empty database whose name contains "test".
if (!process.env.DB_NAME?.includes('test')) {
  throw new Error('Set DB_NAME to a database whose name contains "test".');
}

describe('TutorBD (e2e)', () => {
  let app: INestApplication<App>;
  const run = Date.now();
  const password = 'Test@12345';
  const mail = (name: string) => `${name}-${run}@example.com`;
  let digits = run % 100000000;
  const phone = () => `017${String(digits++ % 100000000).padStart(8, '0')}`;
  const tutorPhone = phone();
  const studentPhone = phone();

  const tutorForm = (name: string, number: string) => ({
    fullName: name,
    email: mail(name),
    password,
    phone: number,
    address: 'Dhaka',
    highestEducation: 'Masters',
    preferredSubjects: 'Math',
  });
  const post = {
    title: 'Math tutor',
    gradeLevel: 'HSC',
    subjects: 'Math',
    daysPerWeek: 3,
    location: 'Dhaka',
    salary: 5000,
  };
  const api = () => request(app.getHttpServer());
  const login = async (email: string) => {
    const agent = request.agent(app.getHttpServer());
    await agent.post('/api/auth/login').send({ email, password }).expect(200);
    return agent;
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    setupApp(app);
    await app.init();

    const users = app.get(DataSource).getRepository(User);
    const passwordHash = await bcrypt.hash(password, 4);
    for (const role of ['admin', 'moderator']) {
      await users.save(
        users.create({
          email: mail(role),
          passwordHash,
          role,
          adminProfile: { fullName: role },
        }),
      );
    }
    for (const name of ['student', 'other']) {
      await api()
        .post('/api/student/register')
        .send({
          firstName: 'Test',
          lastName: name,
          email: mail(name),
          password,
          phone: name === 'student' ? studentPhone : phone(),
          address: 'Dhaka',
          gradeLevel: 'HSC',
        })
        .expect(201);
    }
    await api()
      .post('/api/tutor/register')
      .send(tutorForm('tutor', tutorPhone))
      .expect(201);
    await api()
      .post('/api/tutor/register')
      .send(tutorForm('rival', phone()))
      .expect(201);
  });

  afterAll(() => app.close());

  it('reports that it is running', async () => {
    await api().get('/api/health').expect(200);
  });

  it('never sends password hashes', async () => {
    const res = await api()
      .post('/api/tutor/register')
      .send(tutorForm('hash', phone()))
      .expect(201);
    const admin = await login(mail('admin'));
    const users = await admin.get('/api/admin/users').expect(200);
    const profile = await (
      await login(mail('student'))
    ).get('/api/student/profile');
    for (const r of [res, users, profile]) {
      expect(r.text).not.toContain('passwordHash');
    }
  });

  it('refuses a duplicate phone number written another way', async () => {
    await api()
      .post('/api/tutor/register')
      .send(tutorForm('dup', `+88${tutorPhone}`))
      .expect(409);
  });

  it('logs in with a phone number and refuses a wrong password', async () => {
    await api()
      .post('/api/auth/login')
      .send({ phone: studentPhone, password })
      .expect(200);
    const res = await api()
      .post('/api/auth/login')
      .send({ email: mail('student'), password: 'wrong' })
      .expect(401);
    expect(typeof res.body.message).toBe('string');
  });

  it('logs out', async () => {
    const agent = await login(mail('student'));
    await agent.get('/api/auth/me').expect(200);
    await agent.post('/api/auth/logout').expect(200);
    await agent.get('/api/auth/me').expect(401);
  });

  it('keeps each role in its own area', async () => {
    await api().get('/api/admin/users').expect(401);
    const student = await login(mail('student'));
    await student.get('/api/admin/users').expect(403);
    await student.get('/api/moderators/stats').expect(403);
    await student.get('/api/tutors/profile').expect(403);
  });

  it('runs a tuition from post to hire', async () => {
    const student = await login(mail('student'));
    const other = await login(mail('other'));
    const moderator = await login(mail('moderator'));
    const tutor = await login(mail('tutor'));
    const rival = await login(mail('rival'));

    await student
      .post('/api/tuitions')
      .send({ ...post, salary: 1 })
      .expect(400);
    const { body } = await student.post('/api/tuitions').send(post).expect(201);
    const id = body.id as string;

    // Not visible until a moderator approves it.
    const before = await api().get('/api/tuitions').expect(200);
    expect(before.body.some((t: { id: string }) => t.id === id)).toBe(false);
    await tutor.post(`/api/tuitions/${id}/apply`).expect(404);

    const status = `/api/moderators/tuitions/${id}/status`;
    await moderator.patch(status).send({ status: 'anything' }).expect(400);
    await moderator.patch(status).send({ status: 'approved' }).expect(200);
    const after = await api().get('/api/tuitions').expect(200);
    expect(after.body.some((t: { id: string }) => t.id === id)).toBe(true);
    expect(after.text).not.toContain(mail('student'));

    await tutor.post(`/api/tuitions/${id}/apply`).expect(201);
    await tutor.post(`/api/tuitions/${id}/apply`).expect(409);
    await rival.post(`/api/tuitions/${id}/apply`).expect(201);

    const mine = async () =>
      (await student.get('/api/student/posts').expect(200)).body.find(
        (p: { id: string }) => p.id === id,
      );
    const apps = (await mine()).applications;
    const chosen = apps.find(
      (a: { tutorName: string }) => a.tutorName === 'tutor',
    );
    const loser = apps.find(
      (a: { tutorName: string }) => a.tutorName === 'rival',
    );
    expect(chosen.phone).toBeUndefined();

    const answer = (appId: string) =>
      `/api/tuitions/applications/${appId}/status`;
    const accept = { status: 'accepted' };
    await other.patch(answer(chosen.id)).send(accept).expect(404);
    await student.patch(answer(chosen.id)).send(accept).expect(200);
    await student.patch(answer(loser.id)).send(accept).expect(400);

    const done = await mine();
    expect(done.status).toBe('fulfilled');
    expect(
      done.applications.find((a: { id: string }) => a.id === chosen.id).phone,
    ).toBe(tutorPhone);
    const jobs = await tutor.get('/api/tutors/tuitions').expect(200);
    expect(jobs.body[0].studentPhone).toBe(studentPhone);
    await student.delete(`/api/tuitions/${id}`).expect(400);
  });

  it('lets a moderator take down a reported post', async () => {
    const student = await login(mail('student'));
    const tutor = await login(mail('tutor'));
    const moderator = await login(mail('moderator'));
    const { body } = await student.post('/api/tuitions').send(post).expect(201);
    const report = { targetType: 'tuition', targetId: body.id, reason: 'Spam' };
    await tutor.post('/api/reports').send(report).expect(201);
    await tutor.post('/api/reports').send(report).expect(409);
    const open = await moderator.get('/api/moderators/reports').expect(200);
    await moderator
      .patch(`/api/moderators/reports/${open.body[0].id}/resolve`)
      .send({ action: 'suspend' })
      .expect(200);
    const posts = await student.get('/api/student/posts').expect(200);
    expect(
      posts.body.find((p: { id: string }) => p.id === body.id).status,
    ).toBe('removed');
  });

  it('verifies a tutor, then checks again after a degree change', async () => {
    const moderator = await login(mail('moderator'));
    const tutor = await login(mail('tutor'));
    const list = await moderator
      .get('/api/moderators/qualifications/pending')
      .expect(200);
    const profile = list.body.find(
      (p: { email: string }) => p.email === mail('tutor'),
    );
    await moderator
      .patch(`/api/moderators/qualifications/${profile.id}/status`)
      .send({ status: 'verified' })
      .expect(200);
    const me = await tutor.get('/api/tutors/profile').expect(200);
    expect(me.body.verificationStatus).toBe('verified');
    const changed = await tutor
      .patch('/api/tutors/profile')
      .send({ highestEducation: 'PhD' })
      .expect(200);
    expect(changed.body.verificationStatus).toBe('pending');
  });

  it('stops a suspended user at once', async () => {
    const admin = await login(mail('admin'));
    const other = await login(mail('other'));
    const users = await admin.get('/api/admin/users').expect(200);
    const user = users.body.find(
      (u: { email: string }) => u.email === mail('other'),
    );
    await admin
      .patch(`/api/admin/users/${user.id}/status`)
      .send({ status: 'Suspended' })
      .expect(200);
    await other.get('/api/student/profile').expect(401);
    await api()
      .post('/api/auth/login')
      .send({ email: mail('other'), password })
      .expect(403);
  });

  it('manages staff and protects your own account', async () => {
    const admin = await login(mail('admin'));
    const me = await admin.get('/api/auth/me').expect(200);
    await admin.delete(`/api/admin/staff/${me.body.id}`).expect(400);
    const users = await admin.get('/api/admin/users').expect(200);
    await admin.delete(`/api/admin/staff/${users.body[0].id}`).expect(404);
    const staff = await admin
      .post('/api/admin/staff')
      .send({
        fullName: 'New Moderator',
        email: mail('new'),
        password,
        role: 'moderator',
      })
      .expect(201);
    await admin.delete(`/api/admin/staff/${staff.body.id}`).expect(200);
  });

  it('saves settings and applies maintenance mode', async () => {
    const admin = await login(mail('admin'));
    const save = (maintenanceMode: boolean) =>
      admin
        .put('/api/admin/settings')
        .send({ commissionRate: 20, maintenanceMode })
        .expect(200);
    await save(true);
    await api()
      .post('/api/auth/login')
      .send({ email: mail('student'), password })
      .expect(403);
    await save(false);
    const stats = await admin.get('/api/admin/dashboard').expect(200);
    expect(stats.body.monthlyRevenue).toBeGreaterThanOrEqual(1000);
  });
});
