import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Brackets } from 'typeorm';
import { Appointment, AppointmentCreateDto, AppointmentUpdateDto, AppointmentSearchDto } from '../dto/appointment.dto';
import { Appointment as AppointmentResult } from '../interfaces/appointment.interface';
import { Patient } from '@hms/patient-management/src/entities/patient.entity';

interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

@Injectable()
export class AppointmentSchedulingService {
  constructor(
    @InjectRepository(Appointment)
    private readonly aptRepo: Repository<Appointment>,
    @InjectRepository(Patient)
    private readonly patientRepo: Repository<Patient>,
  ) {}

  async create(dto: AppointmentCreateDto, hospitalId: string, doctorId: string): Promise<Appointment> {
    const patient = await this.patientRepo.findOne({
      where: { id: dto.patientId, hospitalId },
    });

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    const duration = dto.duration || 30;
    const endTime = dto.endTime || this.addMinutes(dto.startTime, duration);

    const appointmentDate = new Date(dto.appointmentDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (appointmentDate < today) {
      throw new BadRequestException('Appointment date cannot be in the past');
    }

    const overlapping = await this.aptRepo
      .createQueryBuilder('apt')
      .where('apt.hospitalId = :hospitalId', { hospitalId })
      .andWhere('apt.doctorId = :doctorId', { doctorId: dto.doctorId })
      .andWhere('apt.appointmentDate = :date', { date: dto.appointmentDate })
      .andWhere('apt.status NOT IN (:...statuses)', {
        statuses: ['cancelled', 'no-show'],
      })
      .andWhere(
        new Brackets((qb) => {
          qb.where('apt.startTime < :endTime', { endTime })
            .andWhere('apt.endTime > :startTime', { startTime: dto.startTime });
        }),
      )
      .getOne();

    if (overlapping) {
      throw new ConflictException(
        `Time slot already booked. Doctor is unavailable from ${overlapping.startTime} to ${overlapping.endTime}`,
      );
    }

    const apt = this.aptRepo.create({
      ...dto,
      hospitalId,
      doctorId: dto.doctorId,
      endTime,
      duration,
      status: 'scheduled',
    });

    try {
      return await this.aptRepo.save(apt);
    } catch (err: any) {
      if (err.code === '23505') {
        throw new ConflictException('Time slot already booked');
      }
      throw err;
    }
  }

  async findAll(search: AppointmentSearchDto, hospitalId: string): Promise<PaginatedResult<Appointment>> {
    const page = search.page || 1;
    const limit = search.limit || 20;
    const skip = (page - 1) * limit;

    const query = this.aptRepo
      .createQueryBuilder('apt')
      .where('apt.hospitalId = :hospitalId', { hospitalId });

    if (search.doctorId) {
      query.andWhere('apt.doctorId = :doctorId', { doctorId: search.doctorId });
    }

    if (search.patientId) {
      query.andWhere('apt.patientId = :patientId', { patientId: search.patientId });
    }

    if (search.dateFrom && search.dateTo) {
      query.andWhere('apt.appointmentDate BETWEEN :from AND :to', {
        from: search.dateFrom,
        to: search.dateTo,
      });
    } else if (search.dateFrom) {
      query.andWhere('apt.appointmentDate >= :from', { from: search.dateFrom });
    }

    if (search.status) {
      query.andWhere('apt.status = :status', { status: search.status });
    }

    if (search.type) {
      query.andWhere('apt.type = :type', { type: search.type });
    }

    query.orderBy('apt.appointmentDate', 'ASC').addOrderBy('apt.startTime', 'ASC').skip(skip).take(limit);
    const [data, total] = await query.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string, hospitalId: string): Promise<Appointment> {
    const apt = await this.aptRepo.findOne({
      where: { id, hospitalId },
    });

    if (!apt) {
      throw new NotFoundException(`Appointment ${id} not found`);
    }

    return apt;
  }

  async findByDateRange(
    hospitalId: string,
    startDate: string,
    endDate: string,
    doctorId?: string,
  ): Promise<Appointment[]> {
    const query = this.aptRepo
      .createQueryBuilder('apt')
      .where('apt.hospitalId = :hospitalId', { hospitalId })
      .andWhere('apt.appointmentDate BETWEEN :start AND :end', { start: startDate, end: endDate })
      .orderBy('apt.appointmentDate', 'ASC')
      .addOrderBy('apt.startTime', 'ASC');

    if (doctorId) {
      query.andWhere('apt.doctorId = :doctorId', { doctorId });
    }

    return query.getMany();
  }

  async update(id: string, dto: AppointmentUpdateDto, hospitalId: string): Promise<Appointment> {
    const apt = await this.findById(id, hospitalId);

    if (dto.status) {
      const validTransitions: Record<string, string[]> = {
        scheduled: ['confirmed', 'cancelled', 'no-show'],
        confirmed: ['checked-in', 'cancelled', 'no-show'],
        'checked-in': ['in-progress', 'cancelled'],
        'in-progress': ['completed', 'cancelled'],
        completed: [],
        cancelled: [],
        'no-show': [],
      };

      const currentStatus = apt.status.toLowerCase();
      const newStatus = dto.status.toLowerCase();
      const allowed = validTransitions[currentStatus] || [];

      if (!allowed.includes(newStatus)) {
        throw new BadRequestException(
          `Cannot transition from ${apt.status} to ${dto.status}`,
        );
      }
    }

    if (dto.startTime && dto.endTime && !dto.appointmentDate) {
      const overlapping = await this.aptRepo
        .createQueryBuilder('apt')
        .where('apt.hospitalId = :hospitalId', { hospitalId })
        .andWhere('apt.doctorId = :doctorId', { doctorId: apt.doctorId })
        .andWhere('apt.id != :id', { id })
        .andWhere('apt.appointmentDate = :date', { date: apt.appointmentDate })
        .andWhere('apt.status NOT IN (:...statuses)', {
          statuses: ['cancelled', 'no-show'],
        })
        .andWhere('apt.startTime < :endTime', { endTime: dto.endTime })
        .andWhere('apt.endTime > :startTime', { startTime: dto.startTime })
        .getOne();

      if (overlapping) {
        throw new ConflictException('Updated time slot conflicts with another appointment');
      }
    }

    Object.assign(apt, dto);
    return this.aptRepo.save(apt);
  }

  async updateStatus(id: string, hospitalId: string, status: string): Promise<Appointment> {
    const validStatuses = ['scheduled', 'confirmed', 'checked-in', 'in-progress', 'completed', 'cancelled', 'no-show'];

    if (!validStatuses.includes(status)) {
      throw new BadRequestException(`Invalid status: ${status}`);
    }

    return this.update(id, { status } as AppointmentUpdateDto, hospitalId);
  }

  async cancel(id: string, hospitalId: string, reason?: string): Promise<Appointment> {
    const apt = await this.findById(id, hospitalId);

    if (apt.status === 'cancelled') {
      throw new BadRequestException('Appointment is already cancelled');
    }

    if (apt.status === 'completed') {
      throw new BadRequestException('Cannot cancel a completed appointment');
    }

    apt.status = 'cancelled';
    if (reason) {
      apt.notes = apt.notes ? `${apt.notes}\nCancellation: ${reason}` : `Cancellation: ${reason}`;
    }

    return this.aptRepo.save(apt);
  }

  async getDoctorSchedule(doctorId: string, hospitalId: string, date: string): Promise<Appointment[]> {
    return this.aptRepo.find({
      where: {
        doctorId,
        hospitalId,
        appointmentDate: date,
      },
      order: { startTime: 'ASC' },
    });
  }

  async checkAvailability(
    doctorId: string,
    hospitalId: string,
    date: string,
    time: string,
    duration: number,
  ): Promise<{ available: boolean; conflictingAppointment?: Appointment }> {
    const endTime = this.addMinutes(time, duration);

    const conflicting = await this.aptRepo
      .createQueryBuilder('apt')
      .where('apt.hospitalId = :hospitalId', { hospitalId })
      .andWhere('apt.doctorId = :doctorId', { doctorId })
      .andWhere('apt.appointmentDate = :date', { date })
      .andWhere('apt.status NOT IN (:...statuses)', {
        statuses: ['cancelled', 'no-show'],
      })
      .andWhere('apt.startTime < :endTime', { endTime })
      .andWhere('apt.endTime > :startTime', { startTime: time })
      .getOne();

    if (conflicting) {
      return { available: false, conflictingAppointment: conflicting };
    }

    return { available: true };
  }

  async getUpcoming(hospitalId: string, limit = 10): Promise<Appointment[]> {
    const today = new Date().toISOString().split('T')[0];
    return this.aptRepo.find({
      where: {
        hospitalId,
        appointmentDate: today,
        status: 'scheduled',
      },
      order: { startTime: 'ASC' },
      take: limit,
    });
  }

  private addMinutes(time: string, minutes: number): string {
    const [h, m] = time.split(':').map(Number);
    const total = h * 60 + m + minutes;
    const nh = Math.floor(total / 60) % 24;
    const nm = total % 60;
    return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
  }
}
