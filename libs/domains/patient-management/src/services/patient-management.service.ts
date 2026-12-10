import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike, Between, Brackets } from 'typeorm';
import { Patient, PatientCreateDto, PatientUpdateDto, PatientSearchDto } from '../dto/patient.dto';
import { Patient as PatientResult } from '../interfaces/patient.interface';

interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class PatientManagementService {
  constructor(
    @InjectRepository(Patient)
    private readonly patientRepo: Repository<Patient>,
  ) {}

  async create(dto: PatientCreateDto, hospitalId: string): Promise<Patient> {
    const mrn = await this.generateMrn(hospitalId);

    const patient = this.patientRepo.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      dateOfBirth: new Date(dto.dob),
      gender: dto.gender,
      phone: dto.contact,
      email: dto.email || null,
      bloodGroup: dto.bloodGroup || null,
      address: dto.address || null,
      emergencyContact: dto.emergencyContact || null,
      emergencyPhone: dto.emergencyPhone || null,
      insuranceProvider: dto.insuranceProvider || null,
      insuranceNumber: dto.insuranceNumber || null,
      allergies: dto.allergies || [],
      chronicConditions: dto.chronicConditions || [],
      hospitalId,
      mrn,
      isActive: true,
    });

    try {
      return await this.patientRepo.save(patient);
    } catch (err: any) {
      if (err.code === '23505') {
        if (err.detail?.includes('patients_mrn_key')) {
          throw new ConflictException('Patient with this MRN already exists');
        }
        if (err.detail?.includes('patients_phone_key')) {
          throw new ConflictException('Patient with this phone number already exists');
        }
        throw new ConflictException('Duplicate entry detected');
      }
      throw err;
    }
  }

  async findAll(search: PatientSearchDto, hospitalId: string): Promise<PaginatedResult<Patient>> {
    const page = search.page || 1;
    const limit = search.limit || 20;
    const skip = (page - 1) * limit;

    const query = this.patientRepo
      .createQueryBuilder('patient')
      .where('patient.hospitalId = :hospitalId', { hospitalId })
      .andWhere('patient.isActive = :isActive', { isActive: true });

    if (search.query) {
      const term = `%${search.query}%`;
      query.andWhere(
        new Brackets((qb) => {
          qb.where('patient.firstName ILIKE :term', { term })
            .orWhere('patient.lastName ILIKE :term', { term })
            .orWhere('patient.phone ILIKE :term', { term })
            .orWhere('patient.email ILIKE :term', { term })
            .orWhere('patient.mrn ILIKE :term', { term });
        }),
      );
    }

    if (search.gender) {
      query.andWhere('patient.gender = :gender', { gender: search.gender });
    }

    if (search.bloodGroup) {
      query.andWhere('patient.bloodGroup = :bg', { bg: search.bloodGroup });
    }

    if (search.insuranceProvider) {
      query.andWhere('patient.insuranceProvider = :provider', { provider: search.insuranceProvider });
    }

    query.orderBy('patient.createdAt', 'DESC').skip(skip).take(limit);
    const [data, total] = await query.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string, hospitalId: string): Promise<Patient> {
    const patient = await this.patientRepo.findOne({
      where: { id, hospitalId, isActive: true },
    });

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    return patient;
  }

  async findByMrn(mrn: string, hospitalId: string): Promise<Patient> {
    const patient = await this.patientRepo.findOne({
      where: { mrn, hospitalId, isActive: true },
    });

    if (!patient) {
      throw new NotFoundException(`Patient with MRN ${mrn} not found`);
    }

    return patient;
  }

  async findByPhone(phone: string, hospitalId: string): Promise<Patient> {
    const patient = await this.patientRepo.findOne({
      where: { phone, hospitalId, isActive: true },
    });

    if (!patient) {
      throw new NotFoundException(`Patient with phone ${phone} not found`);
    }

    return patient;
  }

  async update(id: string, dto: PatientUpdateDto, hospitalId: string): Promise<Patient> {
    const patient = await this.findOne(id, hospitalId);

    if (dto.firstName) patient.firstName = dto.firstName;
    if (dto.lastName) patient.lastName = dto.lastName;
    if (dto.contact) patient.phone = dto.contact;
    if (dto.email !== undefined) patient.email = dto.email;
    if (dto.address !== undefined) patient.address = dto.address || null;
    if (dto.bloodGroup !== undefined) patient.bloodGroup = dto.bloodGroup;
    if (dto.emergencyContact !== undefined) patient.emergencyContact = dto.emergencyContact || null;
    if (dto.emergencyPhone !== undefined) patient.emergencyPhone = dto.emergencyPhone || null;
    if (dto.insuranceProvider !== undefined) patient.insuranceProvider = dto.insuranceProvider;
    if (dto.insuranceNumber !== undefined) patient.insuranceNumber = dto.insuranceNumber;
    if (dto.allergies !== undefined) patient.allergies = dto.allergies;
    if (dto.chronicConditions !== undefined) patient.chronicConditions = dto.chronicConditions;
    if (dto.isActive !== undefined) patient.isActive = dto.isActive;

    return this.patientRepo.save(patient);
  }

  async softDelete(id: string, hospitalId: string): Promise<void> {
    const patient = await this.findOne(id, hospitalId);
    patient.isActive = false;
    patient.deletedAt = new Date();
    await this.patientRepo.save(patient);
  }

  async restore(id: string, hospitalId: string): Promise<Patient> {
    const patient = await this.patientRepo.findOne({
      where: { id, hospitalId },
    });

    if (!patient) {
      throw new NotFoundException(`Patient with ID ${id} not found`);
    }

    patient.isActive = true;
    patient.deletedAt = null;
    return this.patientRepo.save(patient);
  }

  async search(hospitalId: string, query: string): Promise<Patient[]> {
    const term = `%${query}%`;
    return this.patientRepo.find({
      where: [
        { hospitalId, firstName: ILike(term), isActive: true },
        { hospitalId, lastName: ILike(term), isActive: true },
        { hospitalId, phone: ILike(term), isActive: true },
        { hospitalId, email: ILike(term), isActive: true },
        { hospitalId, mrn: ILike(term), isActive: true },
      ],
      order: { createdAt: 'DESC' },
      take: 20,
    });
  }

  private async generateMrn(hospitalId: string): Promise<string> {
    const today = new Date();
    const datePart = today.toISOString().slice(0, 10).replace(/-/g, '');

    const hospitalCode = hospitalId.slice(0, 8).toUpperCase();

    const lastPatient = await this.patientRepo
      .createQueryBuilder('patient')
      .where('patient.hospitalId = :hospitalId', { hospitalId })
      .andWhere('patient.mrn LIKE :prefix', { prefix: `${hospitalCode}-${datePart}-%` })
      .orderBy('patient.mrn', 'DESC')
      .getOne();

    let sequence = 1;
    if (lastPatient) {
      const parts = lastPatient.mrn.split('-');
      const lastSeq = parseInt(parts[parts.length - 1], 10);
      sequence = lastSeq + 1;
    }

    return `${hospitalCode}-${datePart}-${String(sequence).padStart(4, '0')}`;
  }
}
