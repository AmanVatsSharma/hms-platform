import { PipeTransform, ArgumentMetadata, BadRequestException } from '@nestjs/common';

/**
 * Pipe that removes specified fields from a response object before it is returned.
 *
 * Useful for stripping sensitive fields (password hash, internal IDs) from
 * outgoing responses without manually constructing DTOs for every endpoint.
 *
 * @example
 * @UsePipes(new ExcludeFieldsPipe(['password', 'salt']))
 * @Get('users/:id')
 * findOne() {
 *   return this.userService.findById(id);
 * }
 */
export class ExcludeFieldsPipe implements PipeTransform {
  constructor(private readonly fieldsToExclude: string[]) {}

  transform(value: unknown, _metadata: ArgumentMetadata): unknown {
    if (value === null || value === undefined) {
      return value;
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.filterObject(item));
    }

    return this.filterObject(value);
  }

  private filterObject(value: unknown): unknown {
    if (typeof value !== 'object' || value === null) {
      return value;
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.filterObject(item));
    }

    const result: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (this.fieldsToExclude.includes(key)) {
        continue;
      }
      result[key] = this.filterObject(val);
    }

    return result;
  }
}
