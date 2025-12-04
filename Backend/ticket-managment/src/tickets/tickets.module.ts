import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ticket } from '../Entity/ticket.entity';
import { TicketService } from './tickets.service';
import { TicketController } from './tickets.controller';
import { User } from '../Entity/user.entity';
import { Comment } from '../Entity/comment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Ticket, User, Comment])],
  providers: [TicketService],
  controllers: [TicketController],
})
export class TicketModule {}
