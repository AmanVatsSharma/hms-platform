
import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const hospitalId = request.headers['x-hospital-id'] || request.headers['X-Hospital-Id'];

    if (!hospitalId) {
      throw new BadRequestException('Missing x-hospital-id header');
    }

    request.hospitalId = hospitalId;
    return true;
  }
}
