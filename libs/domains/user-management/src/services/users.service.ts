import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto, UpdateUserDto, ChangePasswordDto } from './dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async findAll(hospitalId: string, page = 1, limit = 20) {
    const [users, total] = await this.userRepo.findAndCount({
      where: { hospitalId, deletedAt: null },
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
      select: ['id', 'email', 'firstName', 'lastName', 'phone', 'employeeId', 'roleId', 'isActive', 'emailVerified', 'lastLogin', 'createdAt', 'updatedAt'],
    });
    return { users, total, page, limit };
  }

  async findOne(id: string, hospitalId: string): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { id, hospitalId, deletedAt: null },
      relations: ['hospital'],
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findByEmail(email: string, hospitalId?: string): Promise<User | null> {
    const qb = this.userRepo.createQueryBuilder('u').where('u.email = :email AND u.deleted_at IS NULL', { email });
    if (hospitalId) qb.andWhere('u.hospital_id = :hospitalId', { hospitalId });
    return qb.getOne();
  }

  async create(hospitalId: string, dto: CreateUserDto): Promise<User> {
    const existing = await this.findByEmail(dto.email, hospitalId);
    if (existing) throw new ConflictException('Email already registered');

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const user = this.userRepo.create({
      ...dto,
      hospitalId,
      passwordHash,
      isActive: true,
      emailVerified: false,
    });
    return this.userRepo.save(user);
  }

  async update(id: string, hospitalId: string, dto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id, hospitalId);
    if (dto.email && dto.email !== user.email) {
      const existing = await this.findByEmail(dto.email, hospitalId);
      if (existing) throw new ConflictException('Email already taken');
    }
    Object.assign(user, dto);
    return this.userRepo.save(user);
  }

  async softDelete(id: string, hospitalId: string): Promise<void> {
    const user = await this.findOne(id, hospitalId);
    user.deletedAt = new Date();
    user.isActive = false;
    await this.userRepo.save(user);
  }

  async changePassword(id: string, dto: ChangePasswordDto): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    const valid = await bcrypt.compare(dto.currentPassword, user.passwordHash);
    if (!valid) throw new BadRequestException('Current password is incorrect');
    user.passwordHash = await bcrypt.hash(dto.newPassword, 12);
    await this.userRepo.save(user);
  }

  async validateCredentials(email: string, password: string): Promise<User | null> {
    const user = await this.findByEmail(email);
    if (!user || !user.isActive) return null;
    const valid = await bcrypt.compare(password, user.passwordHash);
    return valid ? user : null;
  }
}
