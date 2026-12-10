import { SetMetadata } from '@nestjs/common';

export const AUDIT_ACTION = 'audit_action';
export const AUDIT_ENTITY = 'audit_entity';

export interface AuditMetadata {
  action: string;
  entityType: string;
}

/**
 * Decorator to mark a controller method for audit logging
 * Usage: @Audit(AuditAction.CREATE, 'Patient')
 */
export function Audit(action: string, entityType: string) {
  return SetMetadata(AUDIT_ACTION, action) && SetMetadata(AUDIT_ENTITY, entityType);
}
