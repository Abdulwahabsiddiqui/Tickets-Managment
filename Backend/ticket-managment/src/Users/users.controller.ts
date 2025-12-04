import { Controller, Post, Body, Get } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from '../Dto/create-user.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('create')
  async createUser(@Body() dto: CreateUserDto) {
    return this.usersService.createUser(dto);
  }

//   @Get('/CreateAdmin')
//     async createAdmin() {
//         return this.usersService.createAdminUser();
//     }
@Get('all')
  async getAllUsers() {
    return this.usersService.getAllUsers();
  }


}
