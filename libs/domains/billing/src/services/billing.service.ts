import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, ILike, Brackets } from 'typeorm';
import { Invoice, InvoiceItem, PaymentDto, InvoiceSearchDto } from '../dto/billing.dto';
import { Payment, PaymentStatus, PaymentMethod } from '@hms/types';

interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class BillingService {
  constructor(
    @InjectRepository(Invoice)
    private readonly invoiceRepo: Repository<Invoice>,
    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,
  ) {}

  async createInvoice(hospitalId: string, patientId: string, items: InvoiceItem[]): Promise<Invoice> {
    const invoiceNumber = await this.generateInvoiceNumber(hospitalId);

    const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
    const tax = parseFloat((subtotal * 0.18).toFixed(2));
    const discount = 0;
    const total = subtotal + tax - discount;

    const invoice = this.invoiceRepo.create({
      hospitalId,
      patientId,
      invoiceNumber,
      lineItems: items,
      subTotal: subtotal,
      taxAmount: tax,
      discount,
      totalAmount: total,
      currency: 'INR',
      status: 'draft',
    });

    return this.invoiceRepo.save(invoice);
  }

  async addItem(invoiceId: string, hospitalId: string, item: InvoiceItem): Promise<Invoice> {
    const invoice = await this.getInvoiceOrFail(invoiceId, hospitalId);

    if (['paid', 'cancelled', 'refunded'].includes(invoice.status)) {
      throw new BadRequestException(`Cannot modify invoice with status: ${invoice.status}`);
    }

    const lineItems = [...(invoice.lineItems || []), item];
    const subtotal = lineItems.reduce((sum, i) => sum + i.amount, 0);
    const tax = parseFloat((subtotal * 0.18).toFixed(2));
    const discount = invoice.discount || 0;
    const total = subtotal + tax - discount;

    invoice.lineItems = lineItems;
    invoice.subTotal = subtotal;
    invoice.taxAmount = tax;
    invoice.totalAmount = total;

    return this.invoiceRepo.save(invoice);
  }

  async removeItem(invoiceId: string, hospitalId: string, itemIndex: number): Promise<Invoice> {
    const invoice = await this.getInvoiceOrFail(invoiceId, hospitalId);

    if (['paid', 'cancelled', 'refunded'].includes(invoice.status)) {
      throw new BadRequestException(`Cannot modify invoice with status: ${invoice.status}`);
    }

    if (itemIndex < 0 || itemIndex >= invoice.lineItems.length) {
      throw new BadRequestException('Invalid item index');
    }

    const lineItems = invoice.lineItems.filter((_: any, idx: number) => idx !== itemIndex);
    const subtotal = lineItems.reduce((sum, i) => sum + i.amount, 0);
    const tax = parseFloat((subtotal * 0.18).toFixed(2));
    const discount = invoice.discount || 0;
    const total = subtotal + tax - discount;

    invoice.lineItems = lineItems;
    invoice.subTotal = subtotal;
    invoice.taxAmount = tax;
    invoice.totalAmount = total;

    return this.invoiceRepo.save(invoice);
  }

  async calculateTotal(invoiceId: string, hospitalId: string) {
    const invoice = await this.getInvoiceOrFail(invoiceId, hospitalId);

    const subtotal = invoice.subTotal || 0;
    const tax = invoice.taxAmount || 0;
    const discount = invoice.discount || 0;
    const total = subtotal + tax - discount;

    const payments = await this.paymentRepo.find({
      where: { invoiceId, hospitalId, status: PaymentStatus.COMPLETED },
    });

    const paid = payments.reduce((sum, p) => sum + p.amount, 0);
    const outstanding = total - paid;

    return { subtotal, tax, discount, total, paid, outstanding };
  }

  async markAsPaid(
    invoiceId: string,
    hospitalId: string,
    paymentMethod: string,
    transactionId?: string,
    amount?: number,
  ): Promise<{ invoice: Invoice; payment: Payment }> {
    const invoice = await this.getInvoiceOrFail(invoiceId, hospitalId);

    if (['cancelled', 'refunded'].includes(invoice.status)) {
      throw new BadRequestException(`Cannot pay invoice with status: ${invoice.status}`);
    }

    const total = invoice.totalAmount || 0;
    const existingPayments = await this.paymentRepo.find({
      where: { invoiceId, hospitalId, status: PaymentStatus.COMPLETED },
    });
    const alreadyPaid = existingPayments.reduce((sum, p) => sum + p.amount, 0);
    const remaining = total - alreadyPaid;

    if (remaining <= 0) {
      throw new BadRequestException('Invoice is already fully paid');
    }

    const paymentAmount = amount || remaining;

    if (paymentAmount > remaining) {
      throw new BadRequestException(`Payment amount exceeds outstanding balance of ${remaining}`);
    }

    const validMethods = ['cash', 'card', 'upi', 'net_banking', 'insurance'];
    if (!validMethods.includes(paymentMethod)) {
      throw new BadRequestException(`Invalid payment method: ${paymentMethod}`);
    }

    const payment = this.paymentRepo.create({
      hospitalId,
      invoiceId,
      amount: paymentAmount,
      currency: 'INR',
      method: paymentMethod as PaymentMethod,
      status: PaymentStatus.COMPLETED,
      transactionId: transactionId || null,
      paidAt: new Date(),
    });
    const savedPayment = await this.paymentRepo.save(payment);

    const newPaidTotal = alreadyPaid + paymentAmount;
    if (newPaidTotal >= total) {
      invoice.status = 'paid';
    } else {
      invoice.status = 'partially_paid';
    }
    invoice.paidAt = new Date();
    await this.invoiceRepo.save(invoice);

    return { invoice, payment: savedPayment };
  }

  async getPatientBills(patientId: string, hospitalId: string): Promise<Invoice[]> {
    return this.invoiceRepo.find({
      where: { patientId, hospitalId },
      order: { createdAt: 'DESC' },
    });
  }

  async getOutstandingBills(hospitalId: string): Promise<Invoice[]> {
    return this.invoiceRepo
      .createQueryBuilder('invoice')
      .where('invoice.hospitalId = :hospitalId', { hospitalId })
      .andWhere(
        new Brackets((qb) => {
          qb.where('invoice.status IN (:...statuses)', {
            statuses: ['pending', 'partially_paid', 'overdue'],
          });
        }),
      )
      .orderBy('invoice.createdAt', 'ASC')
      .getMany();
  }

  async findById(id: string, hospitalId: string): Promise<Invoice> {
    const invoice = await this.invoiceRepo.findOne({ where: { id, hospitalId } });
    if (!invoice) throw new NotFoundException(`Invoice ${id} not found`);
    return invoice;
  }

  async findAll(search: InvoiceSearchDto, hospitalId: string): Promise<PaginatedResult<Invoice>> {
    const page = search.page || 1;
    const limit = search.limit || 20;
    const skip = (page - 1) * limit;

    const query = this.invoiceRepo
      .createQueryBuilder('invoice')
      .where('invoice.hospitalId = :hospitalId', { hospitalId });

    if (search.patientId) {
      query.andWhere('invoice.patientId = :patientId', { patientId: search.patientId });
    }
    if (search.status) {
      query.andWhere('invoice.status = :status', { status: search.status });
    }
    if (search.dateFrom && search.dateTo) {
      query.andWhere('invoice.createdAt BETWEEN :from AND :to', {
        from: search.dateFrom, to: search.dateTo,
      });
    }

    query.orderBy('invoice.createdAt', 'DESC').skip(skip).take(limit);
    const [data, total] = await query.getManyAndCount();

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async refund(invoiceId: string, hospitalId: string, amount?: number): Promise<Invoice> {
    const invoice = await this.getInvoiceOrFail(invoiceId, hospitalId);

    if (!['paid', 'partially_paid'].includes(invoice.status)) {
      throw new BadRequestException(`Cannot refund invoice with status: ${invoice.status}`);
    }

    const existingPayments = await this.paymentRepo.find({
      where: { invoiceId, hospitalId, status: PaymentStatus.COMPLETED },
    });
    const totalPaid = existingPayments.reduce((sum, p) => sum + p.amount, 0);

    const refundAmount = amount || totalPaid;
    if (refundAmount > totalPaid) {
      throw new BadRequestException(`Refund amount exceeds total paid: ${totalPaid}`);
    }

    invoice.status = 'refunded';
    await this.invoiceRepo.save(invoice);

    const refundPayment = this.paymentRepo.create({
      hospitalId,
      invoiceId,
      amount: -refundAmount,
      currency: 'INR',
      method: PaymentMethod.CASH,
      status: PaymentStatus.REFUNDED,
      paidAt: new Date(),
    });
    await this.paymentRepo.save(refundPayment);

    return invoice;
  }

  private async getInvoiceOrFail(invoiceId: string, hospitalId: string): Promise<Invoice> {
    const invoice = await this.invoiceRepo.findOne({ where: { id: invoiceId, hospitalId } });
    if (!invoice) throw new NotFoundException(`Invoice ${invoiceId} not found`);
    return invoice;
  }

  private async generateInvoiceNumber(hospitalId: string): Promise<string> {
    const now = new Date();
    const prefix = `INV-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;

    const lastInvoice = await this.invoiceRepo
      .createQueryBuilder('invoice')
      .where('invoice.hospitalId = :hospitalId', { hospitalId })
      .andWhere('invoice.invoiceNumber LIKE :prefix', { prefix: `${prefix}%` })
      .orderBy('invoice.invoiceNumber', 'DESC')
      .getOne();

    let sequence = 1;
    if (lastInvoice) {
      const parts = lastInvoice.invoiceNumber.split('-');
      const lastSeq = parseInt(parts[parts.length - 1], 10);
      sequence = lastSeq + 1;
    }

    return `${prefix}-${String(sequence).padStart(5, '0')}`;
  }
}
