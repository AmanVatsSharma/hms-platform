
import { Injectable, Logger, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

const AUDIT_KEY = 'audit';

export function Audit(action?: string) {
  return (target: any, key?: any, descriptor?: any) => {
    const metaKey = AUDIT_KEY;
    if (descriptor) {
      const existing = Reflect.getMetadata(metaKey, descriptor.value) || [];
      Reflect.defineMetadata(metaKey, [...existing, action || 'view'], descriptor.value);
    }
    return descriptor || target;
  };
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  private readonly logger = new Logger(AuditInterceptor.name);

  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const actions = this.reflector.getAllAndOverride<string[]>(AUDIT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!actions || actions.length === 0) return next.handle();

    return next.handle().pipe(
      tap(() => {
        const hospitalId = request.hospitalId || request.user?.hospitalId;
        this.logger.log(
          `[AUDIT] hospital=${hospitalId} user=${user?.userId} action=${actions.join(',')} method=${request.method} url=${request.url}`
        );
      }),
    );
  }
}
