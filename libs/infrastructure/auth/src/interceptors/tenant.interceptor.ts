import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  BadRequestException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Reflector } from '@nestjs/core';
import { TENANT_KEY } from '../decorators/tenant.decorator';

@Injectable()
export class TenantInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const isTenantProtected = this.reflector.getAllAndOverride<boolean>(TENANT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!isTenantProtected) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const hospitalId = request['hospitalId'] || request['user']?.hospitalId;

    if (!hospitalId) {
      throw new BadRequestException('Hospital context is missing');
    }

    if (!request['query']) {
      request['query'] = {};
    }

    request['query']['hospitalId'] = hospitalId;

    return next.handle().pipe(
      map((data) => {
        if (Array.isArray(data)) {
          return data.filter((item) => item?.hospitalId === hospitalId);
        }
        if (data && typeof data === 'object' && data.hospitalId !== hospitalId) {
          throw new BadRequestException('Hospital context mismatch');
        }
        return data;
      }),
    );
  }
}
