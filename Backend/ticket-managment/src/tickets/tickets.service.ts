import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket, TicketStatus } from '../Entity/ticket.entity';
import { User } from '../Entity/user.entity';
import { Comment } from '../Entity/comment.entity';

@Injectable()
export class TicketService {
  constructor(
    @InjectRepository(Ticket) private ticketRepo: Repository<Ticket>,
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Comment) private commentRepo: Repository<Comment>,
  ) {}

  async createTicket(title: string, description: string, userId: string): Promise<Ticket> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const ticket = this.ticketRepo.create({
      title,
      description,
      createdBy: user,
    });

    return this.ticketRepo.save(ticket);
  }

  async assignManager(ticketId: string, managerId: string): Promise<Ticket> {
    const ticket = await this.ticketRepo.findOne({ where: { id: ticketId } });
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    const manager = await this.userRepo.findOne({ where: { id: managerId } });
    if (!manager) {
      throw new NotFoundException('Manager not found');
    }

    ticket.assignedManager = manager;
    ticket.status = TicketStatus.ASSIGNED_TO_MANAGER;

    return await this.ticketRepo.save(ticket);
  }

  async assignAgent(ticketId: string, agentId: string): Promise<Ticket> {
    const ticket = await this.ticketRepo.findOne({ where: { id: ticketId } });
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    const agent = await this.userRepo.findOne({ where: { id: agentId } });
    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    ticket.assignedAgent = agent;
    ticket.status = TicketStatus.ASSIGNED_TO_AGENT;

    return await this.ticketRepo.save(ticket);
  }

  async updateStatus(ticketId: string, status: TicketStatus): Promise<Ticket> {
    const ticket = await this.ticketRepo.findOne({ where: { id: ticketId } });
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    ticket.status = status;
    return await this.ticketRepo.save(ticket);
  }

  async addComment(ticketId: string, userId: string, content: string): Promise<Comment> {
    const ticket = await this.ticketRepo.findOne({
      where: { id: ticketId },
      relations: ['createdBy', 'assignedManager', 'assignedAgent', 'comments', 'comments.author']
    });
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const comment = this.commentRepo.create({
      content,
      ticket,
      author: user,
    });

    return await this.commentRepo.save(comment);
  }

  async getTicketsForManager(managerId: string): Promise<Ticket[]> {
    return await this.ticketRepo.find({
      where: { assignedManager: { id: managerId } },
      relations: ['createdBy', 'assignedAgent', 'comments', 'comments.author']
    });
  }

  async getTicketsForAgent(agentId: string): Promise<Ticket[]> {
    return await this.ticketRepo.find({
      where: { assignedAgent: { id: agentId } },
      relations: ['createdBy', 'assignedManager', 'comments', 'comments.author']
    });
  }

  async getTicketById(id: string): Promise<Ticket> {
    const ticket = await this.ticketRepo.findOne({
      where: { id },
      relations: ['createdBy', 'assignedManager', 'assignedAgent', 'comments', 'comments.author']
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    return ticket;
  }

  async getAllTickets(): Promise<Ticket[]> {
    return await this.ticketRepo.find({
      relations: ['createdBy', 'assignedManager', 'assignedAgent', 'comments', 'comments.author']
    });
  }
}
