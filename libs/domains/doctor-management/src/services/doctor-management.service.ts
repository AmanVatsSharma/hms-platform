import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Doctor } from '../entities/doctor.entity';

@Injectable()
export class DoctorManagementService {
  constructor(
    // @InjectRepository(Doctor) private readonly repo: Repository<Doctor>,
  ) {}

  async create(data: Partial<Doctor>) {
    return { id: 'placeholder', ...data, status: 'active', createdAt: new Date() };
  }
  async findAll(query: any) {
    return { data: [], total: 0, page: query.page || 1, limit: query.limit || 20 };
  }
  async findById(id: string) {
    return { id, status: 'active', createdAt: new Date() };
  }
  async update(id: string, data: Partial<Doctor>) {
    return { id, ...data, updatedAt: new Date() };
  }
  async remove(id: string) {
    return { id, deletedAt: new Date() };
  }
  async findBySpecialization(specialization: string) {
    return { data: [], specialization, total: 0 };
  }
}
