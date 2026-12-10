import { PipeTransform, ArgumentMetadata, BadRequestException } from '@nestjs/common';

/**
 * Pipe that converts string-encoded inputs to their appropriate TypeScript types.
 *
 * Handles the common case where HTTP query/body values arrive as strings and need
 * to be coerced to numbers, booleans, or dates before hitting service logic.
 *
 * @example
 * @UsePipes(new TransformPipe())
 * @Get('appointments')
 * findAll(@Query('page', new TransformPipe()) page: number, ...) {
 *   page is a number.
 * }
 */
export class TransformPipe implements PipeTransform {
  transform(value: unknown, metadata: ArgumentMetadata): unknown {
    if (metadata.type === 'param' || metadata.type === 'query') {
      if (typeof value === 'string' && value.length === 0) {
        return value;
      }
      return this.coerce(value);
    }

    // For body, let the DTO / validation pipe handle types.
    // Only trim strings here.
    if (metadata.type === 'body') {
      return typeof value === 'string' ? value.trim() : value;
    }

    return value;
  }

  private coerce(value: unknown): unknown {
    if (value === null || value === undefined) {
      return value;
    }

    if (typeof value !== 'string') {
      return this.coerceObject(value);
    }

    const trimmed = value.trim();

    // Number
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
      const num = Number(trimmed);
      if (!Number.isNaN(num)) {
        return num;
      }
    }

    // Boolean
    if (/^(true|false|1|0)$/i.test(trimmed)) {
      return trimmed.toLowerCase() === 'true' || trimmed === '1';
    }

    // Date (ISO 8601)
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) {
      const date = new Date(trimmed);
      if (!Number.isNaN(date.getTime())) {
        return date;
      }
    }

    // UUID
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
      return trimmed;
    }

    return value;
  }

  private coerceObject(value: unknown): unknown {
    if (Array.isArray(value)) {
      return value.map((item) => this.coerce(item));
    }

    if (value && typeof value === 'object') {
      const result: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
        result[k] = this.coerce(v);
      }
      return result;
    }

    return value;
  }
}
