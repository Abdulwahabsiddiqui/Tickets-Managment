import { Controller, Post, Patch, Body, Param, Get } from '@nestjs/common';
import { TicketService } from './tickets.service';
import { TicketStatus } from './../Entity/ticket.entity';
import { CreateTicketDto } from '../Dto/create-ticket.dto';

@Controller('tickets')
export class TicketController {
  constructor(private readonly ticketService: TicketService) {}

  @Post()
  async createTicket(@Body() createTicketDto: CreateTicketDto) {
    return this.ticketService.createTicket(
      createTicketDto.title,
      createTicketDto.description,
      createTicketDto.userId
    );
  }

@Get('all')
  async getAllTickets() {
    return this.ticketService.getAllTickets();
  }

  @Get(':id')
  async getTicketById(@Param('id') id: string) {
    return this.ticketService.getTicketById(id);
  }

  @Patch(':id/assign-manager')
  async assignManager(@Param('id') id: string, @Body() body: { managerId: string }) {
    return this.ticketService.assignManager(id, body.managerId);
  }

  @Patch(':id/assign-agent')
  async assignAgent(@Param('id') id: string, @Body() body: { agentId: string }) {
    return this.ticketService.assignAgent(id, body.agentId);
  }

  @Patch(':id/update')
  async updateStatus(@Param('id') id: string, @Body() body: { status: TicketStatus }) {
    return this.ticketService.updateStatus(id, body.status);
  }

  @Post(':id/comment')
  async addComment(@Param('id') id: string, @Body() body: { userId: string; content: string }) {
    return this.ticketService.addComment(id, body.userId, body.content);
  }

  @Get('assigned-to-manager/:managerId')
  async getTicketsForManager(@Param('managerId') managerId: string) {
    return this.ticketService.getTicketsForManager(managerId);
  }

  @Get('assigned-to-agent/:agentId')
  async getTicketsForAgent(@Param('agentId') agentId: string) {
    return this.ticketService.getTicketsForAgent(agentId);
  }

 
  

}
