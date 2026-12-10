/**
 * Base entity interfaces for all HMS entities.
 */

export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  isDeleted?: boolean;
}

export interface TenantEntity extends BaseEntity {
  hospitalId: string;
  tenantId?: string;
}

export interface AuditableEntity extends TenantEntity {
  createdBy?: string;
  updatedBy?: string;
  deletedBy?: string;
  deletedAt?: string;
}

export interface SoftDeletable {
  isDeleted: boolean;
  deletedAt?: string;
  deletedBy?: string;
}

export interface HasStatus {
  status: string;
}

export interface HasVersion {
  version: number;
}

export type EntityId = string | number;
