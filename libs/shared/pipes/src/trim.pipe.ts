import { PipeTransform, ArgumentMetadata, BadRequestException } from '@nestjs/common';

/**
 * Pipe that trims all string values within a DTO body/query/param.
 *
 * Recursively traverses plain objects and arrays to trim every string field,
 * preventing accidental whitespace from polluting database fields.
 *
 * @example
 * @UsePipes(new TrimPipe())
 * @Post('patients')
 * create(@Body() dto: CreatePatientDto) {
 *   dto.name is now trimmed.
 * }
 */
export class TrimPipe implements PipeTransform {
  transform(value: unknown, _metadata: ArgumentMetadata): unknown {
    if (typeof value === 'string') {
      return value.trim();
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.transform(item, _metadata));
    }

    if (value && typeof value === 'object') {
      return this.trimObject(value as Record<string, unknown>);
    }

    return value;
  }

  private trimObject(obj: Record<string, unknown>): Record<string, unknown> {
    const result: Record<string, unknown> = {};

    for (const key of Object.keys(obj)) {
      const raw = obj[key];

      if (raw === null || raw === undefined) {
        result[key] = raw;
        continue;
      }

      if (typeof raw === 'string') {
        result[key] = raw.trim();
        continue;
      }

      if (Array.isArray(raw)) {
        result[key] = raw.map((item) =>
          typeof item === 'string' ? item.trim() : item,
        );
        continue;
      }

      if (typeof raw === 'object') {
        result[key] = this.trimObject(raw as Record<string, unknown>);
        continue;
      }

      result[key] = raw;
    }

    return result;
  }
}
