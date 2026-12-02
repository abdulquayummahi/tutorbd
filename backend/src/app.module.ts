import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from './admin/admin.module';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { AdminProfile } from './entities/admin-profile.entity';
import { Application } from './entities/application.entity';
import { Report } from './entities/report.entity';
import { Setting } from './entities/setting.entity';
import { StudentProfile } from './entities/student-profile.entity';
import { Tuition } from './entities/tuition.entity';
import { TutorProfile } from './entities/tutor-profile.entity';
import { User } from './entities/user.entity';
import { MailModule } from './mail/mail.module';
import { ModeratorModule } from './moderator/moderator.module';
import { ReportModule } from './report/report.module';
import { StudentModule } from './student/student.module';
import { TuitionModule } from './tuition/tuition.module';
import { TutorModule } from './tutor/tutor.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get('DB_PORT', 5432)),
        username: config.getOrThrow<string>('DB_USER'),
        password: config.getOrThrow<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME', 'tutorbd'),
        entities: [
          User,
          Tuition,
          Application,
          StudentProfile,
          TutorProfile,
          AdminProfile,
          Report,
          Setting,
        ],
        synchronize: config.get<string>('DB_SYNCHRONIZE') === 'true',
      }),
    }),
    MailModule,
    AuthModule,
    TuitionModule,
    AdminModule,
    StudentModule,
    TutorModule,
    ModeratorModule,
    ReportModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
