import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Brackets, In } from 'typeorm';
import { Consultation, ConsultationStatus } from './entities/consultation.entity';
import { Diagnosis } from './entities/diagnosis.entity';
import { Prescription } from './entities/prescription.entity';
import { MedicalRecord, MedicalRecordCreateDto, MedicalRecordUpdateDto } from './dto/emr.dto';

interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class EmrService {
  constructor(
    @InjectRepository(Consultation)
    private readonly consultationRepo: Repository<Consultation>,
    @InjectRepository(Diagnosis)
    private readonly diagnosisRepo: Repository<Diagnosis>,
    @InjectRepository(Prescription)
    private readonly prescriptionRepo: Repository<Prescription>,
  ) {}

  async createRecord(
    hospitalId: string,
    patientId: string,
    doctorId: string,
    dto: MedicalRecordCreateDto,
  ): Promise<Consultation> {
    const consultation = this.consultationRepo.create({
      hospitalId,
      patientId,
      doctorId,
      appointmentId: dto.appointmentId || null,
      chiefComplaint: '',
      diagnosis: dto.icdCodes?.length ? dto.icdCodes.map((code) => ({ code })) : [],
      treatment: dto.treatment,
      notes: dto.notes || '',
      vitals: dto.vitalSigns || {},
      status: ConsultationStatus.IN_PROGRESS,
      startedAt: new Date(),
    });

    const saved = await this.consultationRepo.save(consultation);

    if (dto.diagnosis) {
      await this.diagnosisRepo.save(
        this.diagnosisRepo.create({
          consultationId: saved.id,
          icd10Code: dto.diagnosis,
          description: dto.diagnosis,
          type: 'primary',
        }),
      );
    }

    return saved;
  }

  async findById(id: string, hospitalId: string): Promise<Consultation> {
    const record = await this.consultationRepo.findOne({
      where: { id, hospitalId },
    });

    if (!record) {
      throw new NotFoundException(`Medical record ${id} not found`);
    }

    return record;
  }

  async findByPatient(
    patientId: string,
    hospitalId: string,
    page = 1,
    limit = 20,
  ): Promise<PaginatedResult<Consultation>> {
    const skip = (page - 1) * limit;

    const query = this.consultationRepo
      .createQueryBuilder('consultation')
      .where('consultation.hospitalId = :hospitalId', { hospitalId })
      .andWhere('consultation.patientId = :patientId', { patientId })
      .orderBy('consultation.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    const [data, total] = await query.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async updateRecord(
    id: string,
    hospitalId: string,
    dto: MedicalRecordUpdateDto,
  ): Promise<Consultation> {
    const record = await this.findById(id, hospitalId);

    if (dto.diagnosis) {
      const existingDiagnoses = await this.diagnosisRepo.find({
        where: { consultationId: id },
      });
      for (const d of existingDiagnoses) {
        await this.diagnosisRepo.remove(d);
      }
      await this.diagnosisRepo.save(
        this.diagnosisRepo.create({
          consultationId: id,
          icd10Code: dto.diagnosis,
          description: dto.diagnosis,
          type: 'primary',
        }),
      );
    }

    if (dto.treatment !== undefined) {
      record.treatment = dto.treatment;
    }
    if (dto.notes !== undefined) {
      record.notes = dto.notes;
    }
    if (dto.vitalSigns !== undefined) {
      record.vitals = dto.vitalSigns as Record<string, any>;
    }
    if (dto.followUpDate !== undefined) {
      record.followUpDate = dto.followUpDate ? new Date(dto.followUpDate) : null;
    }

    return this.consultationRepo.save(record);
  }

  async addAttachment(
    id: string,
    hospitalId: string,
    fileUrl: string,
    fileType: string,
  ): Promise<Consultation> {
    const record = await this.findById(id, hospitalId);

    const attachments = Array.isArray(record.attachments) ? [...record.attachments] : [];
    attachments.push({ url: fileUrl, fileType, uploadedAt: new Date().toISOString() });

    record.attachments = attachments;
    return this.consultationRepo.save(record);
  }

  async getVitalsHistory(
    patientId: string,
    hospitalId: string,
  ): Promise<{ date: string; vitals: Record<string, any> }[]> {
    const records = await this.consultationRepo.find({
      where: { patientId, hospitalId },
      order: { createdAt: 'ASC' },
      select: ['createdAt', 'vitals'],
    });

    return records
      .filter((r) => r.vitals && Object.keys(r.vitals).length > 0)
      .map((r) => ({
        date: r.createdAt.toISOString(),
        vitals: r.vitals,
      }));
  }

  async completeConsultation(id: string, hospitalId: string): Promise<Consultation> {
    const record = await this.findById(id, hospitalId);

    if (record.status === ConsultationStatus.COMPLETED) {
      throw new BadRequestException('Consultation is already completed');
    }

    if (record.status === ConsultationStatus.CANCELLED) {
      throw new BadRequestException('Cannot complete a cancelled consultation');
    }

    record.status = ConsultationStatus.COMPLETED;
    record.endedAt = new Date();
    return this.consultationRepo.save(record);
  }

  async addDiagnosis(
    consultationId: string,
    hospitalId: string,
    icd10Code: string,
    description: string,
    type = 'secondary',
  ): Promise<Diagnosis> {
    const consultation = await this.consultationRepo.findOne({
      where: { id: consultationId, hospitalId },
    });

    if (!consultation) {
      throw new NotFoundException(`Consultation ${consultationId} not found`);
    }

    const diagnosis = this.diagnosisRepo.create({
      consultationId,
      icd10Code,
      description,
      type,
    });

    return this.diagnosisRepo.save(diagnosis);
  }

  async addPrescription(
    consultationId: string,
    hospitalId: string,
    medications: any[],
    instructions?: string,
  ): Promise<Prescription> {
    const consultation = await this.consultationRepo.findOne({
      where: { id: consultationId, hospitalId },
    });

    if (!consultation) {
      throw new NotFoundException(`Consultation ${consultationId} not found`);
    }

    const prescription = this.prescriptionRepo.create({
      hospitalId,
      consultationId,
      patientId: consultation.patientId,
      doctorId: consultation.doctorId,
      medications,
      instructions: instructions || '',
      issuedAt: new Date(),
    });

    return this.prescriptionRepo.save(prescription);
  }

  async getPatientMedicalHistory(
    patientId: string,
    hospitalId: string,
  ): Promise<{
    consultations: Consultation[];
    prescriptions: Prescription[];
    diagnoses: Diagnosis[];
  }> {
    const consultations = await this.consultationRepo.find({
      where: { patientId, hospitalId },
      order: { createdAt: 'DESC' },
    });

    const consultationIds = consultations.map((c) => c.id);

    const diagnoses = await this.diagnosisRepo.find({
      where: { consultationId: In(consultationIds) },
      order: { createdAt: 'DESC' },
    });

    const prescriptions = await this.prescriptionRepo.find({
      where: { patientId, hospitalId },
      order: { createdAt: 'DESC' },
    });

    return { consultations, prescriptions, diagnoses };
  }
}
