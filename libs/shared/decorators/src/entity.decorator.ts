import { SetMetadata } from '@nestjs/common';

export const ENTITY_REFERENCE_KEY = 'entityReference';

export interface EntityReferenceOptions {
  /** Name of the entity type (e.g. 'Patient', 'Appointment') for audit logging. */
  entity: string;
  /** Name of the route parameter that holds the entity ID. */
  paramName?: string;
  /** Whether to enforce ownership check (default true). */
  enforceOwnership?: boolean;
}

/**
 * Marks a route as performing soft-reference to an entity.
 * Used by EntityAccessGuard for ownership validation.
 *
 * @example
 * @EntityReference({ entity: 'Patient', paramName: 'patientId' })
 * @Get('patients/:patientId/records')
 * getRecords() {}
 */
export const EntityReference = (options: EntityReferenceOptions) =>
  SetMetadata(ENTITY_REFERENCE_KEY, options);
