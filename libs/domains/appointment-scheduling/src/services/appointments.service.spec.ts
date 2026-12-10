import { Test, TestingModule } from '@nestjs/testing';
import { AppointmentsService } from './appointments.service';
import { Appointment, AppointmentCreateDto } from '../dto/appointment.dto';

describe('AppointmentsService', () => {
  let service: AppointmentsService;
  let aptRepo: jest.Mocked<any>;
  let patientRepo: jest.Mocked<any>;
  let userRepo: jest.Mocked<any>;

  const mockAppointment: Partial<Appointment> = {
    id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    hospitalId: '22222222-2222-2222-2222-222222222222',
    patientId: '33333333-3333-3333-3333-333333333333',
    doctorId: '44444444-4444-4444-4444-444444444444',
    departmentId: 'cardiology',
    appointmentDate: '2024-06-15',
    startTime: '09:00',
    endTime: '09:30',
    duration: 30,
    type: 'outpatient',
    status: 'scheduled',
    createdAt: new Date('2024-06-01'),
    updatedAt: new Date('2024-06-01'),
  };

  const mockPatient = { id: '33333333-3333-3333-3333-333333333333', hospitalId: '22222222-2222-2222-2222-222222222222', firstName: 'Alice' };
  const mockDoctor = { id: '44444444-4444-4444-4444-444444444444', hospitalId: '22222222-2222-2222-2222-222222222222', firstName: 'Dr. Smith' };

  beforeEach(async () => {
    aptRepo = { create: jest.fn(), save: jest.fn(), findOne: jest.fn(), find: jest.fn() };
    patientRepo = { findOne: jest.fn() };
    userRepo = { findOne: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentsService,
        { provide: 'AppointmentRepository', useValue: aptRepo },
        { provide: 'PatientRepository', useValue: patientRepo },
        { provide: 'UserRepository', useValue: userRepo },
      ],
    })
      .overrideProvider('AppointmentRepository').useValue(aptRepo)
      .overrideProvider('PatientRepository').useValue(patientRepo)
      .overrideProvider('UserRepository').useValue(userRepo)
      .compile();

    service = module.get<AppointmentsService>(AppointmentsService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should book a new appointment successfully', async () => {
      const dto: AppointmentCreateDto = {
        patientId: '33333333-3333-3333-3333-333333333333',
        doctorId: '44444444-4444-4444-4444-444444444444',
        departmentId: 'cardiology',
        appointmentDate: '2024-06-15',
        startTime: '09:00',
        duration: 30,
        type: 'outpatient',
        notes: 'Regular checkup',
      };
      patientRepo.findOne.mockResolvedValue(mockPatient);
      userRepo.findOne.mockResolvedValue(mockDoctor);
      aptRepo.create.mockReturnValue({ ...mockAppointment, ...dto } as Appointment);
      aptRepo.save.mockResolvedValue({ ...mockAppointment, id: 'new-apt-id' } as Appointment);

      const result = await service.create(dto, '22222222-2222-2222-2222-222222222222');

      expect(patientRepo.findOne).toHaveBeenCalledWith({ where: { id: dto.patientId, hospitalId: '22222222-2222-2222-2222-222222222222' } });
      expect(result.status).toBe('scheduled');
    });

    it('should throw NotFoundException when patient does not exist', async () => {
      const dto: AppointmentCreateDto = {
        patientId: 'nonexistent', doctorId: 'doc-1', departmentId: 'cardiology',
        appointmentDate: '2024-06-15', startTime: '09:00', duration: 30, type: 'outpatient',
      };
      patientRepo.findOne.mockResolvedValue(null);

      await expect(service.create(dto, '22222222-2222-2222-2222-222222222222')).rejects.toThrow('Patient not found');
    });

    it('should throw NotFoundException when doctor does not exist', async () => {
      const dto: AppointmentCreateDto = {
        patientId: '33333333-3333-3333-3333-333333333333', doctorId: 'nonexistent',
        departmentId: 'cardiology', appointmentDate: '2024-06-15', startTime: '09:00',
        duration: 30, type: 'outpatient',
      };
      patientRepo.findOne.mockResolvedValue(mockPatient);
      userRepo.findOne.mockResolvedValue(null);

      await expect(service.create(dto, '22222222-2222-2222-2222-222222222222')).rejects.toThrow('Doctor not found');
    });
  });

  describe('findAll', () => {
    it('should return paginated appointments', async () => {
      aptRepo.createQueryBuilder.mockReturnValue({
        where: jest.fn().mockReturnThis(), leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(), orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(), take: jest.fn().mockResolvedValue([[mockAppointment], 1]),
      } as any);

      const result = await service.findAll({ page: 1, limit: 20 }, '22222222-2222-2222-2222-222222222222');
      expect(result).toEqual({ data: [mockAppointment], total: 1 });
    });
  });

  describe('findOne', () => {
    it('should return appointment by id', async () => {
      aptRepo.findOne.mockResolvedValue(mockAppointment as Appointment);
      const result = await service.findOne('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222');
      expect(result).toEqual(mockAppointment);
    });

    it('should throw NotFoundException for missing appointment', async () => {
      aptRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne('nonexistent', '22222222-2222-2222-2222-222222222222')).rejects.toThrow('Appointment nonexistent not found');
    });
  });

  describe('cancel', () => {
    it('should cancel an appointment and append reason to notes', async () => {
      const existing = { ...mockAppointment, notes: 'Regular checkup' } as Appointment;
      aptRepo.findOne.mockResolvedValue(existing);
      aptRepo.save.mockResolvedValue(existing);

      const result = await service.cancel('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 'Patient requested');

      expect(result.status).toBe('cancelled');
      expect(result.notes).toContain('Cancellation: Patient requested');
    });
  });

  describe('getDoctorSchedule', () => {
    it('should return schedule for a doctor on a date', async () => {
      aptRepo.find.mockResolvedValue([mockAppointment] as Appointment[]);

      const result = await service.getDoctorSchedule('doc-1', '2024-06-15', '22222222-2222-2222-2222-222222222222');

      expect(aptRepo.find).toHaveBeenCalledWith({
        where: { doctorId: 'doc-1', hospitalId: '22222222-2222-2222-2222-222222222222', appointmentDate: '2024-06-15' },
        order: { startTime: 'ASC' },
      });
      expect(result).toHaveLength(1);
    });
  });

  describe('getUpcoming', () => {
    it('should return upcoming appointments for today', async () => {
      const today = new Date().toISOString().split('T')[0];
      aptRepo.find.mockResolvedValue([mockAppointment] as Appointment[]);

      const result = await service.getUpcoming('22222222-2222-2222-2222-222222222222', 10);

      expect(aptRepo.find).toHaveBeenCalledWith({
        where: { hospitalId: '22222222-2222-2222-2222-222222222222', appointmentDate: today, status: expect.any(Array) },
        order: { startTime: 'ASC' }, take: 10,
      });
      expect(result).toHaveLength(1);
    });
  });
});
