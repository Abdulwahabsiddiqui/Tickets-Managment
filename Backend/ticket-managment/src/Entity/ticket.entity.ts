import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Comment } from './comment.entity';

export enum TicketStatus {
  PENDING = 'pending',
  ASSIGNED_TO_MANAGER = 'assigned-to-manager',
  ASSIGNED_TO_AGENT = 'assigned-to-agent',
  IN_PROGRESS = 'in-progress',
  RESOLVED = 'resolved',
}

@Entity()
export class Ticket {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column({ type: 'enum', enum: TicketStatus, default: TicketStatus.PENDING })
  status: TicketStatus;

  @ManyToOne(() => User, { nullable: true })
  assignedManager: User;

  @ManyToOne(() => User, { nullable: true })
  assignedAgent: User;

  @ManyToOne(() => User)
  createdBy: User;

  @OneToMany(() => Comment, (comment) => comment.ticket, { cascade: true })
  comments: Comment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
