// src/entities/application.entity.ts
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { User } from './user.entity';
import { Tuition } from './tuition.entity';

// A tutor can apply to each post only once.
@Entity('applications')
@Unique(['tutor', 'tuition'])
export class Application {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ default: 'pending' })
  status: string; // 'pending', 'accepted', 'rejected'

  @CreateDateColumn()
  createdAt: Date;

  // Eager loading automatically fetches the tutor's data when querying applications
  @ManyToOne(() => User, (user) => user.applications, {
    eager: true,
    onDelete: 'CASCADE',
  })
  tutor: User;

  @ManyToOne(() => Tuition, (tuition) => tuition.applications, {
    onDelete: 'CASCADE',
  })
  tuition: Tuition;
}
