import { Test, TestingModule } from '@nestjs/testing';
import { EmrService } from './emr.service';
import { MedicalRecord, MedicalRecordCreateDto, MedicalRecordUpdateDto } from '../dto/emr.dto';

describe('EmrService', () => {
  let service: EmrService;
  let emrRepo: jest.Mocked<any>;
  let patientRepo: jest.Mocked<any>;

  const mockMedicalRecord: Partial<MedicalRecord> = {
    id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
    hospitalId: '22222222-2222-2222-2222-222222222222',
    patientId: '33333333-3333-3333-3333-333333333333',
    visitId: 'visit-001',
    doctorId: '44444444-4444-4444-4444-444444444444',
    diagnosis: 'Hypertension',
    symptoms: ['headache', 'dizziness'],
    vitalSigns: { bpSystolic: 140, bpDiastolic: 90, heartRate: 72 },
    icdCodes: ['I10'],
    treatment: 'ACE inhibitors',
    prescription: [],
    notes: 'Follow up in 2 weeks',
    status: 'draft',
    createdAt: new Date('2024-06-01'),
    updatedAt: new Date('2024-06-01'),
  };

  beforeEach(async () => {
    emrRepo = { create: jest.fn(), save: jest.fn(), findOne: jest.fn(), findAndCount: jest.fn(), find: jest.fn() };
    patientRepo = { findOne: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmrService,
        { provide: 'MedicalRecordRepository', useValue: emrRepo },
        { provide: 'PatientRepository', useValue: patientRepo },
      ],
    })
      .overrideProvider('MedicalRecordRepository').useValue(emrRepo)
      .overrideProvider('PatientRepository').useValue(patientRepo)
      .compile();

    service = module.get<EmrService>(EmrService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createRecord', () => {
    it('should create a new medical record with draft status', async () => {
      const dto: MedicalRecordCreateDto = {
        patientId: '33333333-3333-3333-3333-333333333333',
        visitId: 'visit-001',
        doctorId: '44444444-4444-4444-4444-444444444444',
        diagnosis: 'Hypertension',
        symptoms: ['headache'],
        treatment: 'ACE inhibitors',
        notes: 'Follow up',
        vitalSigns: { bpSystolic: 140 },
      };
      patientRepo.findOne.mockResolvedValue({ id: dto.patientId } as any);
      emrRepo.create.mockReturnValue({ ...mockMedicalRecord, ...dto } as MedicalRecord);
      emrRepo.save.mockResolvedValue({ ...mockMedicalRecord, id: 'new-emr-id' } as MedicalRecord);

      const result = await service.createRecord(dto, '22222222-2222-2222-2222-222222222222', 'doc-1');

      expect(patientRepo.findOne).toHaveBeenCalledWith({ where: { id: dto.patientId, hospitalId: '22222222-2222-2222-2222-222222222222' } });
      expect(result.status).toBe('draft');
      expect(result.diagnosis).toBe('Hypertension');
    });

    it('should throw NotFoundException when patient does not exist', async () => {
      const dto: MedicalRecordCreateDto = {
        patientId: 'nonexistent', visitId: 'visit-001', doctorId: 'doc-1',
        diagnosis: 'Cold', symptoms: ['cough'], treatment: 'Rest', notes: '', vitalSigns: {},
      };
      patientRepo.findOne.mockResolvedValue(null);

      await expect(service.createRecord(dto, '22222222-2222-2222-2222-222222222222', 'doc-1')).rejects.toThrow('Patient not found');
    });
  });

  describe('findByPatient', () => {
    it('should return paginated records for a patient', async () => {
      emrRepo.findAndCount.mockResolvedValue([[mockMedicalRecord] as MedicalRecord[], 1]);

      const result = await service.findByPatient('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', 1, 20);

      expect(result).toEqual({ data: [mockMedicalRecord], total: 1 });
      expect(emrRepo.findAndCount).toHaveBeenCalledWith({
        where: { patientId: '33333333-3333-3333-3333-333333333333', hospitalId: '22222222-2222-2222-2222-222222222222' },
        order: { createdAt: 'DESC' }, skip: 0, take: 20,
      });
    });
  });

  describe('findOne', () => {
    it('should return a medical record by id', async () => {
      emrRepo.findOne.mockResolvedValue(mockMedicalRecord as MedicalRecord);
      const result = await service.findOne('cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-2222-2222-2222-222222222222');
      expect(result).toEqual(mockMedicalRecord);
    });

    it('should throw NotFoundException for missing record', async () => {
      emrRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne('nonexistent', '22222222-2222-2222-2222-222222222222')).rejects.toThrow('EMR record nonexistent not found');
    });
  });

  describe('update', () => {
    it('should update a medical record', async () => {
      const existing = { ...mockMedicalRecord } as MedicalRecord;
      emrRepo.findOne.mockResolvedValue(existing);
      emrRepo.save.mockResolvedValue(existing);

      const result = await service.update(
        'cccccccc-cccc-cccc-cccc-cccccccccccc',
        { diagnosis: 'Hypertension Stage 2' } as MedicalRecordUpdateDto,
        '22222222-2222-2222-2222-222222222222',
      );

      expect(result.diagnosis).toBe('Hypertension Stage 2');
      expect(emrRepo.save).toHaveBeenCalled();
    });
  });

  describe('finalize', () => {
    it('should change record status to final', async () => {
      const existing = { ...mockMedicalRecord, status: 'draft' } as MedicalRecord;
      emrRepo.findOne.mockResolvedValue(existing);
      emrRepo.save.mockResolvedValue({ ...existing, status: 'final' } as MedicalRecord);

      const result = await service.finalize('cccccccc-cccc-cccc-cccc-cccccccccccc', '22222222-2222-2222-2222-222222222222');

      expect(result.status).toBe('final');
    });
  });

  describe('getPatientHistory', () => {
    it('should return patient history summary', async () => {
      emrRepo.find.mockResolvedValue([
        { ...mockMedicalRecord, id: 'rec-1', createdAt: new Date('2024-01-01'), diagnosis: 'Flu', doctorId: 'doc-1', visitId: 'v1', status: 'final' },
        { ...mockMedicalRecord, id: 'rec-2', createdAt: new Date('2024-03-01'), diagnosis: 'BP Check', doctorId: 'doc-2', visitId: 'v2', status: 'final' },
      ] as MedicalRecord[]);

      const result = await service.getPatientHistory('33333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222');

      expect(result).toHaveLength(2);
      expect(result[0]).toMatchObject({ id: 'rec-1', diagnosis: 'Flu', status: 'final' });
    });
  });
});
