
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';

// User domain
import { User } from '@hms/user-management';

// Strategies
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtRefreshStrategy } from './strategies/jwt-refresh.strategy';
import { LocalStrategy } from './strategies/local.strategy';

// Services
import { AuthService } from './services/auth.service';
import { TokenService } from './services/token.service';
import { MfaService } from './services/mfa.service';

// Guards
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { MfaGuard } from './guards/mfa.guard';
import { TenantGuard } from './guards/tenant.guard';
import { RolesGuard } from './guards/roles.guard';
import { PermissionsGuard } from './guards/permissions.guard';

// Decorators
import { CurrentUser } from './decorators/current-user.decorator';
import { Tenant } from './decorators/tenant.decorator';
import { Public } from './decorators/public.decorator';
import { RequireRole } from './decorators/roles.decorator';
import { RequirePermission } from './decorators/permissions.decorator';

// Controllers
import { AuthController } from './controllers/auth.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    PassportModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: process.env.JWT_SECRET || 'hms-super-secret-key-change-in-production',
        signOptions: {
          expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m',
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    TokenService,
    MfaService,
    JwtStrategy,
    JwtRefreshStrategy,
    LocalStrategy,
    JwtAuthGuard,
    MfaGuard,
    TenantGuard,
    RolesGuard,
    PermissionsGuard,
  ],
  exports: [
    AuthService,
    TokenService,
    MfaService,
    JwtStrategy,
    JwtRefreshStrategy,
    LocalStrategy,
    JwtAuthGuard,
    MfaGuard,
    TenantGuard,
    RolesGuard,
    PermissionsGuard,
    CurrentUser,
    Tenant,
    Public,
    RequireRole,
    RequirePermission,
    JwtModule,
  ],
})
export class AuthModule {}
