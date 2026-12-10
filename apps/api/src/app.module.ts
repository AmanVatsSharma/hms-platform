import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { APP_GUARD, APP_INTERCEPTOR, APP_FILTER } from '@nestjs/core';
import { ScheduleModule } from '@nestjs/schedule';
import { ValidationPipe } from '@nestjs/common';
import { UtilsModule } from '@hms/utils';
import { AuthModule } from '@hms/auth';
import { DatabaseModule } from '@hms/database';
import { CacheModule } from '@hms/cache';
import { LoggingModule } from '@hms/logging';
import { WebSocketModule } from '@hms/websocket';
import { AnalyticsModule } from '@hms/analytics';
import { AppointmentSchedulingModule } from '@hms/appointment-scheduling';
import { AuditModule } from '@hms/domain-audit';
import { BillingModule } from '@hms/billing';
import { BloodBankModule } from '@hms/blood-bank';
import { DepartmentManagementModule } from '@hms/department-management';
import { DocumentManagementModule } from '@hms/document-management';
import { EmrModule } from '@hms/emr';
import { EmergencyRoomModule } from '@hms/emergency-room';
import { InventoryModule } from '@hms/inventory';
import { LaboratoryModule } from '@hms/laboratory';
import { NotificationModule } from '@hms/domain-notification';
import { OrdersModule } from '@hms/orders';
import { PatientManagementModule } from '@hms/patient-management';
import { PharmacyModule } from '@hms/pharmacy';
import { RadiologyModule } from '@hms/radiology';
import { ReportingModule } from '@hms/domain-reporting';
import { SettingsModule } from '@hms/settings';
import { TenantManagementModule } from '@hms/tenant-management';
import { UserManagementModule } from '@hms/user-management';
import { WardManagementModule } from '@hms/ward-management';
import { GlobalExceptionFilter } from './common/filters/all-exceptions.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { RolesGuard } from './common/guards/roles.guard';
import { SeedService } from './seeds/seed.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env.local', '.env'] }),
    ScheduleModule.forRoot(),
    AuthModule,
    AnalyticsModule,
    AppointmentSchedulingModule,
    AuditModule,
    BillingModule,
    BloodBankModule,
    CacheModule,
    DatabaseModule,
    DepartmentManagementModule,
    DocumentManagementModule,
    EmrModule,
    EmergencyRoomModule,
    InventoryModule,
    LaboratoryModule,
    LoggingModule,
    NotificationModule,
    OrdersModule,
    PatientManagementModule,
    PharmacyModule,
    RadiologyModule,
    ReportingModule,
    SettingsModule,
    TenantManagementModule,
    UserManagementModule,
    UtilsModule,
    WardManagementModule,
    WebSocketModule,
  ],
  controllers: [],
  providers: [
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_FILTER, useClass: GlobalExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },
    SeedService,
  ],
})
export class AppModule {}
