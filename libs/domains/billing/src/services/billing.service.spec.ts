import { Test, TestingModule } from '@nestjs/testing';
import { BillingService } from './billing.service';
import { Invoice, InvoiceCreateDto, PaymentDto } from '../dto/billing.dto';

describe('BillingService', () => {
  let service: BillingService;
  let invoiceRepo: jest.Mocked<any>;
  let patientRepo: jest.Mocked<any>;

  const mockPatient = {
    id: '33333333-3333-3333-3333-333333333333',
    hospitalId: '22222222-2222-2222-2222-222222222222',
    firstName: 'Alice',
  };

  const mockInvoice: Partial<Invoice> = {
    id: 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    hospitalId: '22222222-2222-2222-2222-222222222222',
    patientId: '33333333-3333-3333-3333-333333333333',
    invoiceNumber: 'INV-2024-000001',
    items: [{ description: 'Consultation', quantity: 1, unitPrice: 500, amount: 500 }],
    subtotal: 500,
    tax: 25,
    discount: 0,
    total: 525,
    status: 'draft',
    payments: [],
    paymentStatus: 'draft',
    dueDate: '2024-07-15',
    createdAt: new Date('2024-06-01'),
    updatedAt: new Date('2024-06-01'),
  };

  beforeEach(async () => {
    invoiceRepo = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
      createQueryBuilder: jest.fn(),
      count: jest.fn(),
    };
    patientRepo = { findOne: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BillingService,
        { provide: 'InvoiceRepository', useValue: invoiceRepo },
        { provide: 'PatientRepository', useValue: patientRepo },
      ],
    })
      .overrideProvider('InvoiceRepository')
      .useValue(invoiceRepo)
      .overrideProvider('PatientRepository')
      .useValue(patientRepo)
      .compile();

    service = module.get<BillingService>(BillingService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createInvoice', () => {
    it('should create an invoice with calculated totals', async () => {
      const dto: InvoiceCreateDto = {
        patientId: '33333333-3333-3333-3333-333333333333',
        items: [{ description: 'Consultation', quantity: 2, unitPrice: 500, amount: 1000 }],
        dueDate: '2024-07-15',
      };
      patientRepo.findOne.mockResolvedValue(mockPatient);
      invoiceRepo.count.mockResolvedValue(1);
      invoiceRepo.create.mockReturnValue(mockInvoice as Invoice);
      invoiceRepo.save.mockResolvedValue({ ...mockInvoice, invoiceNumber: 'INV-2024-000002' } as Invoice);

      const result = await service.createInvoice(
        dto,
        '22222222-2222-2222-2222-222222222222',
        'user-1',
      );

      expect(patientRepo.findOne).toHaveBeenCalledWith({
        where: { id: dto.patientId, hospitalId: '22222222-2222-2222-2222-222222222222' },
      });
      expect(result.subtotal).toBe(1000);
      expect(result.tax).toBeCloseTo(50, 1);
      expect(result.total).toBe(1050);
      expect(result.status).toBe('draft');
    });

    it('should throw NotFoundException when patient does not exist', async () => {
      const dto: InvoiceCreateDto = {
        patientId: 'nonexistent',
        items: [{ description: 'Consultation', quantity: 1, unitPrice: 500, amount: 500 }],
        dueDate: '2024-07-15',
      };
      patientRepo.findOne.mockResolvedValue(null);

      await expect(
        service.createInvoice(dto, '22222222-2222-2222-2222-222222222222', 'user-1'),
      ).rejects.toThrow('Patient not found');
    });
  });

  describe('findInvoices', () => {
    it('should return paginated invoices', async () => {
      invoiceRepo.createQueryBuilder.mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockResolvedValue([[mockInvoice], 1]),
      } as any);

      const result = await service.findInvoices(
        { page: 1, limit: 20 },
        '22222222-2222-2222-2222-222222222222',
      );

      expect(result).toEqual({ data: [mockInvoice], total: 1 });
    });
  });

  describe('findOneInvoice', () => {
    it('should return invoice by id', async () => {
      invoiceRepo.findOne.mockResolvedValue(mockInvoice as Invoice);

      const result = await service.findOneInvoice(
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        '22222222-2222-2222-2222-222222222222',
      );

      expect(result).toEqual(mockInvoice);
    });

    it('should throw NotFoundException for missing invoice', async () => {
      invoiceRepo.findOne.mockResolvedValue(null);

      await expect(
        service.findOneInvoice('nonexistent', '22222222-2222-2222-2222-222222222222'),
      ).rejects.toThrow('Invoice nonexistent not found');
    });
  });

  describe('makePayment', () => {
    it('should mark invoice as paid when full payment made', async () => {
      invoiceRepo.findOne.mockResolvedValue({
        ...mockInvoice,
        payments: [],
      } as Invoice);

      const result = await service.makePayment(
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        { method: 'cash', amount: 525 },
        '22222222-2222-2222-2222-222222222222',
      );

      expect(result.invoice.status).toBe('paid');
      expect(result.paymentId).toMatch(/^pay-\d+/);
    });

    it('should mark invoice as partial when underpaid', async () => {
      invoiceRepo.findOne.mockResolvedValue({
        ...mockInvoice,
        payments: [],
      } as Invoice);
      invoiceRepo.save.mockResolvedValue({} as Invoice);

      const result = await service.makePayment(
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        { method: 'upi', amount: 200 },
        '22222222-2222-2222-2222-222222222222',
      );

      expect(result.invoice.status).toBe('partial');
    });

    it('should throw BadRequestException on cancelled invoice', async () => {
      invoiceRepo.findOne.mockResolvedValue({
        ...mockInvoice,
        status: 'cancelled',
      } as Invoice);

      await expect(
        service.makePayment(
          'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
          { method: 'cash', amount: 100 },
          '22222222-2222-2222-2222-222222222222',
        ),
      ).rejects.toThrow('Cannot pay a cancelled invoice');
    });
  });

  describe('cancelInvoice', () => {
    it('should cancel an invoice', async () => {
      invoiceRepo.findOne.mockResolvedValue(mockInvoice as Invoice);
      invoiceRepo.save.mockResolvedValue({ ...mockInvoice, status: 'cancelled' } as Invoice);

      const result = await service.cancelInvoice(
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
        '22222222-2222-2222-2222-222222222222',
      );

      expect(result.status).toBe('cancelled');
      expect(result.paymentStatus).toBe('cancelled');
    });
  });
});
