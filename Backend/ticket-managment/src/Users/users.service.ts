import { Injectable, ConflictException, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role, User } from '../Entity/user.entity';
import { CreateUserDto } from '../Dto/create-user.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}


 
  async createAdminUser(): Promise<void> {
    const hash = await bcrypt.hash("admin123", 10);

    // Create the user
    const user = this.userRepo.create({
      name: "Admin",
        email: "admin@example.com",
        password: hash,
        role: Role.ADMIN,
    });

    const saved = await this.userRepo.save(user);
  }

  async createUser(dto: CreateUserDto): Promise<any> {
    // Check if user with email already exists
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('Email already exists');
    }

    // Hash the password
    const hash = await bcrypt.hash(dto.password, 10);

    // Create the user
    const user = this.userRepo.create({
      name: dto.name,
      email: dto.email,
      password: hash,
      role: dto.role,
    });

    const saved = await this.userRepo.save(user);

    // Return success response without password
    return {
      message: "User created successfully",
      user: {
        id: saved.id,
        name: saved.name,
        email: saved.email,
        role: saved.role,
      },
    };
  }

  async findByEmail(email: string) {
    return await this.userRepo.findOne({ where: { email } });
  }

  async findById(id: string) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await this.userRepo.find();
  }
}
