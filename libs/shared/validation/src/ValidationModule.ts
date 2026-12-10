import { Module } from '@nestjs/common';
import { ValidationPipe, INestApplication } from '@nestjs/common';
import { ZodValidationPipe } from './zod-validation.pipe.js';

export { ValidationModule };

export function setupValidation(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalPipes(new ZodValidationPipe());
}
