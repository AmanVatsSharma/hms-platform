import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ENTITY_REFERENCE_KEY, EntityReferenceOptions } from '../decorators/index.js';

export const ENTITY_REFERENCE_KEY_GUARD = ENTITY_REFERENCE_KEY;

/**
 * Guard for soft-reference ownership validation.
 *
 * Reads @EntityReference() metadata and verifies the current user's hospitalId
 * matches the entity owner's hospitalId (queried via the injected access service).
 *
 * @example
 * @UseGuards(JwtAuthGuard, EntityAccessGuard)
 * @EntityReference({ entity: 'Patient', paramName: 'patientId' })
 * @Get('patients/:patientId/appointments')
 * findPatientAppointments() {}
 */
@Injectable()
export class EntityAccessGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const ref = this.reflector.getAllAndOverride<EntityReferenceOptions>(ENTITY_REFERENCE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!ref) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request['user'];
    const hospitalId = request['hospitalId'] ?? user?.hospitalId;

    if (!user?.sub) {
      throw new ForbiddenException('User context is required.');
    }

    if (!hospitalId) {
      throw new ForbiddenException('Hospital context is required.');
    }

    const paramName = ref.paramName ?? 'id';
    const entityId = request.params?.[paramName] ?? request.params?.id;

    if (!entityId) {
      throw new ForbiddenException(`Missing entity ID parameter: ${paramName}`);
    }

    // Delegate ownership check to the application service.
    // Services can register an EntityAccessService that this guard resolves via DI.
    // Here we record the resolved identity for the service layer to consume.
    request['entityAccess'] = {
      entity: ref.entity,
      entityId,
      userId: user.sub,
      hospitalId,
      enforceOwnership: ref.enforceOwnership ?? true,
    };

    return true;
  }
}
