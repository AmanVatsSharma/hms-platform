import { DataSource } from 'typeorm';
import { BaseRepository } from './base.repository';
import { User } from '../entities/user.entity';

export interface UserRepository extends BaseRepository<User> {
  findByEmail(email: string): Promise<User | null>;
  findByHospital(hospitalId: string): Promise<User[]>;
  findByRole(roleId: string): Promise<User[]>;
  findDoctors(hospitalId: string): Promise<User[]>;
}

export class UserRepositoryImpl extends BaseRepository<User> implements UserRepository {
  constructor(dataSource: DataSource) {
    super(dataSource, User);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.getRepo().findOne({ where: { email, isDeleted: false } as any });
  }

  async findByHospital(hospitalId: string): Promise<User[]> {
    return this.getRepo().find({
      where: { hospitalId, isDeleted: false } as any,
      order: { firstName: 'ASC' },
    });
  }

  async findByRole(roleId: string): Promise<User[]> {
    return this.getRepo().find({
      where: { roleId, isDeleted: false } as any,
    });
  }

  async findDoctors(hospitalId: string): Promise<User[]> {
    const repo = this.getRepo();
    return repo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.hospitalId = :hospitalId', { hospitalId })
      .andWhere('user.isDeleted = :isDeleted', { isDeleted: false })
      .andWhere("role.name ILIKE :roleName", { roleName: '%doctor%' })
      .orderBy('user.firstName', 'ASC')
      .getMany();
  }
}
