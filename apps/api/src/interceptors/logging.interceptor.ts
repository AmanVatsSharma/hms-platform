import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body, ip } = request;
    const userAgent = request.headers?.['user-agent'] ?? 'unknown';
    const userId = request['user']?.id ?? 'anonymous';

    this.logger.log(
      JSON.stringify({
        type: 'request',
        method,
        url,
        ip,
        userAgent,
        userId,
        body: body ?? undefined,
      }),
    );

    const now = Date.now();

    return next.handle().pipe(
      tap({
        next: (data) => {
          const response = context.switchToHttp().getResponse();
          const statusCode = response?.statusCode ?? 200;
          this.logger.log(
            JSON.stringify({
              type: 'response',
              method,
              url,
              statusCode,
              userId,
              durationMs: Date.now() - now,
            }),
          );
        },
        error: (error) => {
          this.logger.error(
            JSON.stringify({
              type: 'response_error',
              method,
              url,
              userId,
              durationMs: Date.now() - now,
              message: error?.message,
            }),
          );
        },
      }),
    );
  }
}
