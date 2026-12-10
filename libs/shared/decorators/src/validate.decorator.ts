import { applyDecorators } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';

/**
 * Adds @ApiBearerAuth() to the Swagger documentation for this route.
 *
 * @example
 * @Get('profile')
 * @ApiSecurity()
 * getProfile() {}
 */
export const ApiSecurity = () => applyDecorators(ApiBearerAuth());

/**
 * Decorator factory that trims all string inputs on the target parameter or class property.
 * Applied as a class-level decorator for class-transformer compatibility.
 *
 * @example
 * @Trim()
 * class CreatePatientDto {
 *   @IsString()
 *   name: string;
 * }
 */
export const Trim = () => {
  return (target: any, key?: string) => {
    if (key) {
      Object.defineProperty(target, key, {
        set(value: string) {
          if (typeof value === 'string') {
            Reflect.set(target, key, value.trim());
          }
        },
      });
    }
  };
};
