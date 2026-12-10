import { DocumentBuilder, SwaggerDocumentOptions } from '@nestjs/swagger';

export const SWAGGER_TAG_ORDER: Record<string, number> = {
  Authentication: 1,
  Patients: 2,
  Appointments: 3,
  EMR: 4,
  Billing: 5,
  Pharmacy: 6,
  Laboratory: 7,
  Radiology: 8,
  Inventory: 9,
  Staff: 10,
  Reports: 11,
  Notifications: 12,
};

export const SWAGGER_GLOBAL_PREFIX = 'api/v1';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('HMS Platform API')
  .setDescription(
    "India's most advanced Hospital Management System - multi-tenant, multi-hospital, full-stack clinical + administrative platform.",
  )
  .setVersion('1.0.0')
  .addBearerAuth(
    {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'Authorization',
      in: 'header',
    },
    'JWT-auth',
  )
  .addTag('Authentication')
  .addTag('Patients')
  .addTag('Appointments')
  .addTag('EMR')
  .addTag('Billing')
  .addTag('Pharmacy')
  .addTag('Laboratory')
  .addTag('Radiology')
  .addTag('Inventory')
  .addTag('Staff')
  .addTag('Reports')
  .addTag('Notifications')
  .build();

export const swaggerOptions: SwaggerDocumentOptions = {
  operationIdFactory: (controllerKey: string, methodKey: string) =>
    `${controllerKey}_${methodKey}`,
  include: [],
  deepScanRoutes: true,
};

export function getSwaggerPath(): string {
  return 'api/docs';
}
