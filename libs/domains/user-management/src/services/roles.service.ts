import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role, RoleScope } from './entities/role.entity';
import { CreateRoleDto, UpdateRoleDto } from './dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private readonly roleRepo: Repository<Role>,
  ) {}

  async findAll(hospitalId: string | null) {
    const where: any = hospitalId ? { hospitalId } : { hospitalId: null as string };
    return this.roleRepo.find({ where, order: { name: 'ASC' } });
  }

  async findSystemRoles() {
    return this.roleRepo.find({ where: { isSystem: true }, order: { name: 'ASC' } });
  }

  async findOne(id: string): Promise<Role> {
    const role = await this.roleRepo.findOne({ where: { id } });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }

  async create(hospitalId: string, dto: CreateRoleDto): Promise<Role> {
    const existing = await this.roleRepo.findOne({
      where: { name: dto.name, hospitalId: hospitalId || null },
    });
    if (existing) throw new ConflictException('Role with this name already exists');

    const role = this.roleRepo.create({
      ...dto,
      hospitalId,
      scope: hospitalId ? RoleScope.HOSPITAL : RoleScope.SYSTEM,
    });
    return this.roleRepo.save(role);
  }

  async update(id: string, dto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);
    if (role.isSystem) throw new ForbiddenException('System roles cannot be modified');
    Object.assign(role, dto);
    return this.roleRepo.save(role);
  }

  async remove(id: string): Promise<void> {
    const role = await this.roleRepo.findOne({ where: { id } });
    if (!role) throw new NotFoundException('Role not found');
    if (role.isSystem) throw new ForbiddenException('System roles cannot be deleted');
    await this.roleRepo.softRemove(role);
  }

  async getPermissions(roleId: string): Promise<string[]> {
    const role = await this.roleRepo.findOne({
      where: { id: roleId },
      select: ['permissions'],
    });
    return role?.permissions || [];
  }

  async hasPermission(roleId: string, permission: string): Promise<boolean> {
    const permissions = await this.getPermissions(roleId);
    return permissions.includes('*') || permissions.includes(permission);
  }
}
