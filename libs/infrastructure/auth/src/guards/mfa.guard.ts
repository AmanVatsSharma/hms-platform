
import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { MfaService } from '../services/mfa.service';

const MFA_REQUIRED_KEY = 'mfa_required';

export function RequireMfa() {
  return (target: any, key?: any, descriptor?: any) => {
    if (descriptor) {
      Reflect.defineMetadata(MFA_REQUIRED_KEY, true, descriptor.value);
    }
    return descriptor || target;
  };
}

@Injectable()
export class MfaGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly mfaService: MfaService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isMfaRequired = this.reflector.getAllAndOverride<boolean>(MFA_REQUIRED_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!isMfaRequired) return true;

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const mfaToken = request.headers['x-mfa-token'];

    if (!user?.mfaEnabled) return true;
    if (!mfaToken) throw new ForbiddenException('MFA token required');

    const isValid = this.mfaService.verifyToken(user.mfaSecret, mfaToken as string);
    if (!isValid) throw new ForbiddenException('Invalid MFA token');

    return true;
  }
}
