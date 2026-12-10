import { Injectable } from '@nestjs/common';
import { Patient } from '../entities/patient.entity';
import { PatientResponseDto, PatientListResponseDto } from '../dto/patient.dto';

@Injectable()
export class PatientMapper {
  toResponseDto(entity: Patient): PatientResponseDto {
    return {
      id: entity.id,
      hospitalId: entity.hospitalId,
      mrn: entity.mrn,
      firstName: entity.firstName,
      lastName: entity.lastName,
      dateOfBirth: entity.dateOfBirth?.toISOString()?.split('T')[0] ?? entity.dateOfBirth,
      gender: entity.gender,
      phone: entity.phone,
      email: entity.email ?? undefined,
      bloodGroup: entity.bloodGroup ?? undefined,
      address: entity.address ?? undefined,
      city: entity.city ?? undefined,
      state: entity.state ?? undefined,
      pincode: entity.pincode ?? undefined,
      emergencyContact: entity.emergencyContact ?? undefined,
      emergencyPhone: entity.emergencyPhone ?? undefined,
      insuranceProvider: entity.insuranceProvider ?? undefined,
      insuranceNumber: entity.insuranceNumber ?? undefined,
      allergies: entity.allergies ?? [],
      chronicConditions: entity.chronicConditions ?? [],
      isActive: entity.isActive,
      createdAt: entity.createdAt?.toISOString() ?? entity.createdAt,
      updatedAt: entity.updatedAt?.toISOString() ?? entity.updatedAt,
    };
  }

  toListItemDto(entity: Patient): PatientListResponseDto {
    return {
      id: entity.id,
      mrn: entity.mrn,
      firstName: entity.firstName,
      lastName: entity.lastName,
      dateOfBirth: entity.dateOfBirth?.toISOString()?.split('T')[0] ?? entity.dateOfBirth,
      gender: entity.gender,
      phone: entity.phone,
      email: entity.email ?? undefined,
      bloodGroup: entity.bloodGroup ?? undefined,
      isActive: entity.isActive,
      createdAt: entity.createdAt?.toISOString() ?? entity.createdAt,
    };
  }

  toResponseDtoList(entities: Patient[]): PatientResponseDto[] {
    return entities.map((e) => this.toResponseDto(e));
  }

  toListItemDtoList(entities: Patient[]): PatientListResponseDto[] {
    return entities.map((e) => this.toListItemDto(e));
  }
}
