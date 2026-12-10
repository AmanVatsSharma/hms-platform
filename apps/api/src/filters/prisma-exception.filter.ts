import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';

// Placeholder for Prisma error handling.
// Once @prisma/client is added, replace the loose error matching below
// with @Catch(Prisma.PrismaClientKnownRequestError) and Prisma-specific helpers.
@Catch()
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isPrismaError = (err: unknown): boolean =>
      !!err && typeof err === 'object' && 'code' in err && 'name' in err;

    if (!isPrismaError(exception)) {
      return;
    }

    const code = (exception as { code: string }).code;
    const statusCode = this.mapPrismaErrorCode(code);

    response.status(statusCode).json({
      statusCode,
      message: this.mapPrismaErrorMessage(code),
      error: 'Database Error',
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }

  private mapPrismaErrorCode(code: string): number {
    switch (code) {
      case 'P2002':
        return HttpStatus.CONFLICT;
      case 'P2025':
        return HttpStatus.NOT_FOUND;
      default:
        return HttpStatus.INTERNAL_SERVER_ERROR;
    }
  }

  private mapPrismaErrorMessage(code: string): string {
    switch (code) {
      case 'P2002':
        return 'A record with this value already exists.';
      case 'P2025':
        return 'The requested record was not found.';
      default:
        return 'A database error occurred. Please try again later.';
    }
  }
}
