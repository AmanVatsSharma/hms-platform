import { DataSource, Repository as TypeORMRepository } from 'typeorm';

export interface Repository<T> {
  findById(id: string): Promise<T | null>;
  findAll(options?: { hospitalId?: string }): Promise<T[]>;
  create(entity: Omit<T, 'id'>): Promise<T>;
  update(id: string, entity: Partial<T>): Promise<T | null>;
  delete(id: string): Promise<boolean>;
  softDelete(id: string): Promise<boolean>;
  restore(id: string): Promise<boolean>;
}

export abstract class BaseRepository<T> implements Repository<T> {
  constructor(protected dataSource: DataSource, protected entityClass: new (...args: any[]) => T) {}

  protected getRepo(): TypeORMRepository<T> {
    return this.dataSource.getRepository(this.entityClass);
  }

  async findById(id: string): Promise<T | null> {
    return this.getRepo().findOne({ where: { id } as any });
  }

  async findAll(options?: { hospitalId?: string }): Promise<T[]> {
    const repo = this.getRepo();
    const where: any = { isDeleted: false };
    if (options?.hospitalId) {
      where.hospitalId = options.hospitalId;
    }
    return repo.find({ where });
  }

  async create(entity: Omit<T, 'id'>): Promise<T> {
    const record = this.getRepo().create(entity as any);
    return this.getRepo().save(record);
  }

  async update(id: string, entity: Partial<T>): Promise<T | null> {
    await this.getRepo().update(id, entity as any);
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.getRepo().delete(id);
    return (result.affected ?? 0) > 0;
  }

  async softDelete(id: string): Promise<boolean> {
    const result = await this.getRepo().update(id, { isDeleted: true } as any);
    return (result.affected ?? 0) > 0;
  }

  async restore(id: string): Promise<boolean> {
    const result = await this.getRepo().update(id, { isDeleted: false } as any);
    return (result.affected ?? 0) > 0;
  }
}
