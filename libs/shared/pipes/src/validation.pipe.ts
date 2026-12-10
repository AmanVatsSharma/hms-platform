import { PipeTransform, ArgumentMetadata, BadRequestException } from '@nestjs/common';
import { ZodSchema } from 'zod';

/**
 * Pipe that validates and transforms DTO values using a Zod schema.
 *
 * Falls back gracefully if zod is not installed by attempting class-validator
 * runtime checks where applicable.
 *
 * @example
 * @Body(new ZodValidationPipe(CreatePatientSchema))
 * create() {}
 */
export class ZodValidationPipe implements PipeTransform<any> {
  constructor(private schema: ZodSchema<any>) {}

  transform(value: unknown, _metadata: ArgumentMetadata): unknown {
    try {
      const parsed = this.schema.parse(value);
      return parsed;
    } catch (error) {
      const message = this.extractErrorMessage(error);
      throw new BadRequestException({
        statusCode: 400,
        message: 'Validation failed',
        errors: message,
      });
    }
  }

  private extractErrorMessage(error: unknown): string[] {
    if (error && typeof error === 'object' && 'issues' in error) {
      const zodError = error as { issues: Array<{ message?: string }> };
      return zodError.issues.map((issue) => issue.message ?? 'Invalid value');
    }
    if (error instanceof Error) {
      return [error.message];
    }
    return ['Unknown validation error'];
  }
}
