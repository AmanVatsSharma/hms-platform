// Database
export { DatabaseModule } from './database/src/DatabaseModule';
export { DatabaseService } from './database/src/database.service';
export { DatabaseConnectionService } from './database/src/database-connection.service';
export { databaseProviders } from './database/src/database.providers';

export { Patient } from './database/src/entities/patient.entity';
export { User } from './database/src/entities/user.entity';
export { Hospital } from './database/src/entities/hospital.entity';
export { Appointment } from './database/src/entities/appointment.entity';
export { Invoice } from './database/src/entities/invoice.entity';
export { MedicalRecord } from './database/src/entities/medical-record.entity';
export { Prescription } from './database/src/entities/prescription.entity';
export { LabResult } from './database/src/entities/lab-result.entity';
export { MedicineStock } from './database/src/entities/pharmacy.stock.entity';
export { InventoryItem } from './database/src/entities/inventory-item.entity';
export { RadiologyScan } from './database/src/entities/radiology-scan.entity';
export { AuditLog } from './database/src/entities/audit-log.entity';
export { RefreshToken } from './database/src/entities/refresh-token.entity';
export { PasswordResetToken } from './database/src/entities/password-reset-token.entity';

export { AuthModule } from './auth/src/AuthModule';
export { AuthService } from './auth/src/auth.service';
export type { AuthUser, AuthTokens, JwtPayload, ResetTokenRecord } from './auth/src/auth.service';
export { JwtStrategy } from './auth/src/strategies/jwt.strategy';
export { JwtAuthGuard } from './auth/src/guards/jwt-auth.guard';
export { TenantGuard, TENANT_KEY, Tenant } from './auth/src/guards/tenant.guard';
export { RolesGuard, ROLES_KEY, PERMISSIONS_KEY, Roles, Permissions } from './auth/src/guards/roles.guard';
export { Tenant, TENANT_KEY } from './auth/src/decorators/tenant.decorator';
export { Roles, PERMISSIONS_KEY } from './auth/src/decorators/roles.decorator';
export { CurrentUser } from './auth/src/decorators/current-user.decorator';
export { CurrentHospital } from './auth/src/decorators/current-hospital.decorator';
export { TenantInterceptor } from './auth/src/interceptors/tenant.interceptor';

// Rest of infrastructure modules
export { LoggingModule } from './logging/src/LoggingModule';
export { CacheModule } from './cache/src/CacheModule';
export { QueueModule } from './queue/src/QueueModule';
export { WebsocketModule } from './websocket/src/WebsocketModule';
export { AuditModule } from './audit/src/AuditModule';
export { EncryptionModule } from './encryption/src/EncryptionModule';
export { FileProcessorModule } from './file-processor/src/FileProcessorModule';
export { HealthCheckModule } from './health-check/src/HealthCheckModule';
export { NotificationModule } from './notification/src/NotificationModule';
export { ReportGeneratorModule } from './report-generator/src/ReportGeneratorModule';
export { StorageModule } from './storage/src/StorageModule';
