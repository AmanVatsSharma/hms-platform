import { Test, TestingModule } from '@nestjs/testing';
import { Repository, DataSource } from 'typeorm';
import { PatientsService } from './patients.service';
import { Patient } from '../dto/patient.dto';

describe('PatientsService', () => {
  let service: PatientsService;
  let repo: jest.Mocked<Repository<Patient>>;

  const mockPatient: Partial<Patient> = {
    id: '11111111-1111-1111-1111-111111111111',
    hospitalId: '22222222-2222-2222-2222-222222222222',
    firstName: 'John',
    lastName: 'Doe',
    dob: '1990-01-15',
    gender: 'male',
    contact: '+919876543210',
    email: 'john@example.com',
    bloodGroup: 'O+',
    isActive: true,
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
  };

  beforeEach(async () => {
    const mockDataSource = { createQueryBuilder: jest.fn() } as unknown as DataSource;
    const mockRepo = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      createQueryBuilder: jest.fn(),
    } as unknown as jest.Mocked<Repository<Patient>>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientsService,
        { provide: 'PatientRepository', useValue: mockRepo },
      ],
    })
      .overrideProvider('PatientRepository')
      .useValue(mockRepo)
      .compile();

    service = module.get<PatientsService>(PatientsService);
    repo = module.get('PatientRepository') as jest.Mocked<Repository<Patient>>;
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new patient and return it', async () => {
      const dto = {
        firstName: 'John',
        lastName: 'Doe',
        dob: '1990-01-15',
        gender: 'male' as const,
        contact: '+919876543210',
        email: 'john@example.com',
      };
      const saved = { ...mockPatient, id: 'new-patient-id' } as Patient;
      repo.create.mockReturnValue(saved as Patient);
      repo.save.mockResolvedValue(saved as Patient);

      const result = await service.create(dto, '22222222-2222-2222-2222-222222222222');

      expect(repo.create).toHaveBeenCalledWith({
        ...dto,
        hospitalId: '22222222-2222-2222-2222-222222222222',
        isActive: true,
        dateOfBirth: new Date('1990-01-15'),
      });
      expect(repo.save).toHaveBeenCalledWith(saved);
      expect(result).toEqual(saved);
    });

    it('should throw ConflictException on duplicate key (23505)', async () => {
      const dto = {
        firstName: 'Jane',
        lastName: 'Doe',
        dob: '1985-05-20',
        gender: 'female' as const,
        contact: '+919876543211',
      };
      repo.create.mockReturnValue({} as Patient);
      repo.save.mockRejectedValue({ code: '23505', message: 'duplicate key' });

      await expect(service.create(dto, '22222222-2222-2222-2222-222222222222')).rejects.toThrow(
        'Patient with this MRN already exists',
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated patients for a hospital', async () => {
      const patients = [mockPatient as Patient];
      repo.createQueryBuilder.mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockResolvedValue([patients, 1]),
      } as any);

      const result = await service.findAll(
        { page: 1, limit: 20 },
        '22222222-2222-2222-2222-222222222222',
      );

      expect(result).toEqual({ data: patients, total: 1 });
    });
  });

  describe('findOne', () => {
    it('should return a patient by id', async () => {
      repo.findOne.mockResolvedValue(mockPatient as Patient);

      const result = await service.findOne(
        '11111111-1111-1111-1111-111111111111',
        '22222222-2222-2222-2222-222222222222',
      );

      expect(result).toEqual(mockPatient);
    });

    it('should throw NotFoundException when patient not found', async () => {
      repo.findOne.mockResolvedValue(null);

      await expect(
        service.findOne('nonexistent', '22222222-2222-2222-2222-222222222222'),
      ).rejects.toThrow('Patient with ID nonexistent not found');
    });
  });

  describe('findByMrn', () => {
    it('should return patient by MRN', async () => {
      repo.findOne.mockResolvedValue(mockPatient as Patient);

      const result = await service.findByMrn('MRN001', '22222222-2222-2222-2222-222222222222');

      expect(repo.findOne).toHaveBeenCalledWith({ where: { mrn: 'MRN001', hospitalId: '22222222-2222-2222-2222-222222222222' } });
      expect(result).toEqual(mockPatient);
    });

    it('should throw NotFoundException when MRN not found', async () => {
      repo.findOne.mockResolvedValue(null);

      await expect(
        service.findByMrn('UNKNOWN', '22222222-2222-2222-2222-222222222222'),
      ).rejects.toThrow('Patient with MRN UNKNOWN not found');
    });
  });

  describe('update', () => {
    it('should update patient fields and save', async () => {
      const existing = { ...mockPatient } as Patient;
      repo.findOne.mockResolvedValue(existing);
      repo.save.mockResolvedValue({ ...existing, email: 'newemail@example.com' } as Patient);

      const result = await service.update(
        '11111111-1111-1111-1111-111111111111',
        { email: 'newemail@example.com' },
        '22222222-2222-2222-2222-222222222222',
      );

      expect(existing.email).toBe('newemail@example.com');
      expect(repo.save).toHaveBeenCalledWith(existing);
      expect(result.email).toBe('newemail@example.com');
    });
  });

  describe('remove', () => {
    it('should soft-delete a patient', async () => {
      const existing = { ...mockPatient, isActive: true, deletedAt: undefined } as Patient;
      repo.findOne.mockResolvedValue(existing);
      repo.save.mockResolvedValue(existing);

      await service.remove('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');

      expect(existing.isActive).toBe(false);
      expect(existing.deletedAt).toBeDefined();
      expect(repo.save).toHaveBeenCalledWith(existing);
    });
  });

  describe('restore', () => {
    it('should restore a soft-deleted patient', async () => {
      const deleted = { ...mockPatient, isActive: false, deletedAt: '2024-01-02' } as Patient;
      repo.findOne.mockResolvedValue(deleted);
      repo.save.mockResolvedValue({ ...deleted, isActive: true, deletedAt: undefined } as Patient);

      const result = await service.restore('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222');

      expect(result.isActive).toBe(true);
      expect(result.deletedAt).toBeUndefined();
    });
  });
});
