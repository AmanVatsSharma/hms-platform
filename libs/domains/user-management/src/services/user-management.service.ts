
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateUserDto, UpdateUserDto } from '../dto';
import { User } from '@hms/user-management/src/entities/user.entity';

export interface UserResult {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roleId: string;
  hospitalId: string;
  employeeId?: string;
  permissions: string[];
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
}

@Injectable()
export class UserManagementService {
  constructor(
    // @InjectRepository(User) private readonly userRepo: Repository<User>,
  ) {}

  async create(dto: CreateUserDto): Promise<UserResult> {
    // const existing = await this.userRepo.findOne({ where: [{ email: dto.email }, { employeeId: dto.employeeId }] });
    // if (existing) throw new ConflictException('User already exists');
    // const passwordHash = await bcrypt.hash(dto.password, 12);
    // const user = this.userRepo.create({ ...dto, passwordHash });
    // return this.mapToResult(await this.userRepo.save(user));
    return this.mapToResult({
      id: 'placeholder',
      email: dto.email,
      firstName: dto.firstName,
      lastName: dto.lastName,
      roleId: dto.roleId,
      hospitalId: dto.hospitalId,
      employeeId: dto.employeeId,
      permissions: dto.permissions || [],
      isActive: true,
      createdAt: new Date(),
    } as User);
  }

  async findAll(query: any) {
    return { data: [], total: 0, page: query.page || 1, limit: query.limit || 20 };
  }

  async findById(id: string): Promise<UserResult> {
    return this.mapToResult({
      id, email: '', firstName: '', lastName: '', roleId: '', hospitalId: '',
      permissions: [], isActive: true, createdAt: new Date(),
    } as User);
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserResult> {
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    // await this.userRepo.softDelete(id);
  }

  private mapToResult(user: User): UserResult {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      roleId: user.roleId,
      hospitalId: user.hospitalId,
      employeeId: user.employeeId || undefined,
      permissions: user.permissions || [],
      isActive: user.isActive,
      lastLogin: user.lastLogin || undefined,
      createdAt: user.createdAt,
    };
  }
}
