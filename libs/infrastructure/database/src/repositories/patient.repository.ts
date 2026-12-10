import { DataSource } from 'typeorm';
import { BaseRepository } from './base.repository';
import { Patient } from '../entities/patient.entity';

export interface PatientRepository extends BaseRepository<Patient> {
  findByMRN(hospitalId: string, mrn: string): Promise<Patient | null>;
  search(hospitalId: string, query: string): Promise<Patient[]>;
  getMedicalHistory(patientId: string): Promise<any[]>;
}

export class PatientRepositoryImpl extends BaseRepository<Patient> implements PatientRepository {
  constructor(dataSource: DataSource) {
    super(dataSource, Patient);
  }

  async findByMRN(hospitalId: string, mrn: string): Promise<Patient | null> {
    return this.getRepo().findOne({
      where: { hospitalId, mrn, isDeleted: false } as any,
    });
  }

  async search(hospitalId: string, query: string): Promise<Patient[]> {
    return this.getRepo()
      .createQueryBuilder('patient')
      .where('patient.hospitalId = :hospitalId', { hospitalId })
      .andWhere('patient.isDeleted = :isDeleted', { isDeleted: false })
      .andWhere(
        '(LOWER(patient.firstName) LIKE :query OR LOWER(patient.lastName) LIKE :query OR patient.phone LIKE :query)',
        { query: `%${query.toLowerCase()}%` },
      )
      .getMany();
  }

  async getMedicalHistory(patientId: string): Promise<any[]> {
    const repo = this.getRepo();
    return repo
      .createQueryBuilder('patient')
      .select('emr.*')
      .innerJoin('emr_records', 'emr', 'emr.patientId = patient.id')
      .where('patient.id = :patientId', { patientId })
      .andWhere('patient.isDeleted = :isDeleted', { isDeleted: false })
      .orderBy('emr.createdAt', 'DESC')
      .getRawMany();
  }
}
