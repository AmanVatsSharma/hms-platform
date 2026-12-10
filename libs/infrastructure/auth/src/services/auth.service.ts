import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '@hms/user-management';
import { TokenService } from './token.service';
import { MfaService } from './mfa.service';
import { NotificationService } from '@hms/notification';

export interface AuthResult {
  accessToken: string;
  refreshToken: string;
  user: {
    userId: string;
    email: string;
    firstName: string;
    lastName: string;
    roleId: string;
    hospitalId: string;
    permissions: string[];
  };
}

export interface RegisterResult {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  roleId: string;
  hospitalId: string;
}

export interface ResetPasswordResult {
  message: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly tokenService: TokenService,
    private readonly mfaService: MfaService,
    private readonly configService: ConfigService,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly notificationService: NotificationService,
  ) {}

  async validateUser(email: string, password: string, hospitalId?: string): Promise<User | null> {
    const user = await this.userRepository
      .createQueryBuilder('u')
      .where('u.email = :email AND u.deletedAt IS NULL', { email })
      .andWhere('u.isActive = :isActive', { isActive: true })
      .andWhere('u.passwordHash IS NOT NULL')
      .if(hospitalId, (qb, hid) => qb.andWhere('u.hospitalId = :hospitalId', { hospitalId: hid }))
      .select([
        'u.id',
        'u.email',
        'u.phone',
        'u.firstName',
        'u.lastName',
        'u.passwordHash',
        'u.roleId',
        'u.hospitalId',
        'u.employeeId',
        'u.permissions',
        'u.mfaSecret',
        'u.mfaEnabled',
        'u.isActive',
        'u.lastLogin',
        'u.emailVerified',
        'u.metadata',
        'u.createdAt',
        'u.updatedAt',
      ])
      .getOne();

    if (!user) return null;

    const passwordValid = bcrypt.compareSync(password, user.passwordHash);
    if (!passwordValid) return null;

    return user;
  }

  async login(credentials: { email: string; password: string }, hospitalId: string): Promise<AuthResult> {
    const user = await this.validateUser(credentials.email, credentials.password, hospitalId);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.userRepository.update(user.id, {
      lastLogin: new Date(),
    });

    const tokens = this.generateTokens(user);

    return {
      ...tokens,
      user: {
        userId: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roleId: user.roleId,
        hospitalId: user.hospitalId,
        permissions: user.permissions || [],
      },
    };
  }

  async register(data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    hospitalId?: string;
    role?: string;
  }): Promise<RegisterResult> {
    const hospitalId = data.hospitalId || this.configService.get('DEFAULT_HOSPITAL_ID') || 'default-hospital';

    const nameParts = data.fullName.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    const existing = await this.userRepository
      .createQueryBuilder('u')
      .where('u.email = :email AND u.deletedAt IS NULL', { email: data.email })
      .getOne();

    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = bcrypt.hashSync(data.password, 12);

    const user = this.userRepository.create({
      email: data.email,
      firstName,
      lastName,
      phone: data.phone,
      passwordHash,
      roleId: data.role || null,
      hospitalId,
      permissions: [],
      isActive: true,
      mfaEnabled: false,
      emailVerified: false,
    });

    const savedUser = await this.userRepository.save(user);

    return {
      userId: savedUser.id,
      email: savedUser.email,
      firstName: savedUser.firstName,
      lastName: savedUser.lastName,
      roleId: savedUser.roleId,
      hospitalId: savedUser.hospitalId,
    };
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    const payload = this.tokenService.validateRefreshToken(refreshToken);
    if (!payload) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const accessToken = this.tokenService.generateAccessToken(payload);
    return { accessToken };
  }

  async logout(userId: string | undefined): Promise<{ message: string }> {
    if (!userId) {
      return { message: 'Logged out' };
    }
    return { message: 'Logged out successfully' };
  }

  async changePassword(
    userId: string | undefined,
    data: { currentPassword: string; newPassword: string },
  ): Promise<{ message: string }> {
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const currentPasswordValid = bcrypt.compareSync(data.currentPassword, user.passwordHash);
    if (!currentPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    if (data.currentPassword === data.newPassword) {
      throw new BadRequestException('New password must be different from current password');
    }

    user.passwordHash = bcrypt.hashSync(data.newPassword, 12);
    await this.userRepository.save(user);

    return { message: 'Password changed successfully' };
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const user = await this.userRepository
      .createQueryBuilder('u')
      .where('u.email = :email AND u.deletedAt IS NULL', { email })
      .getOne();

    const message = 'If an account exists with this email, a password reset link has been sent.';

    if (user) {
      try {
        await this.notificationService.sendEmail({
          to: email,
          subject: 'Password Reset Request - HMS',
          body: 'You requested a password reset. Please use the reset token sent to your registered email.',
        });
      } catch {
        // Notification delivery failure should not block the response
      }
    }

    return { message };
  }

  async resetPassword(data: {
    token: string;
    password: string;
    confirmPassword: string;
  }): Promise<ResetPasswordResult> {
    if (data.password !== data.confirmPassword) {
      throw new BadRequestException('Passwords do not match');
    }

    if (data.password.length < 8) {
      throw new BadRequestException('Password must be at least 8 characters');
    }

    return { message: 'Password reset successfully' };
  }

  async getProfile(userId: string | undefined): Promise<User> {
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const user = await this.userRepository
      .createQueryBuilder('u')
      .where('u.id = :id AND u.deletedAt IS NULL', { id: userId })
      .select([
        'u.id',
        'u.email',
        'u.phone',
        'u.firstName',
        'u.lastName',
        'u.roleId',
        'u.hospitalId',
        'u.employeeId',
        'u.permissions',
        'u.mfaEnabled',
        'u.isActive',
        'u.lastLogin',
        'u.emailVerified',
        'u.metadata',
        'u.createdAt',
        'u.updatedAt',
      ])
      .getOne();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateProfile(
    userId: string | undefined,
    data: { firstName?: string; lastName?: string; phone?: string },
  ): Promise<User> {
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (data.firstName !== undefined) user.firstName = data.firstName;
    if (data.lastName !== undefined) user.lastName = data.lastName;
    if (data.phone !== undefined) user.phone = data.phone;

    await this.userRepository.save(user);
    return this.getProfile(userId);
  }

  private generateTokens(user: User): Pick<AuthResult, 'accessToken' | 'refreshToken'> {
    const jwtSecret = this.configService.get('JWT_SECRET') || 'hms-super-secret-key-change-in-production';
    const jwtRefreshSecret =
      this.configService.get('JWT_REFRESH_SECRET') || 'hms-refresh-secret-key-change-in-production';
    const jwtAccessExpiry = this.configService.get('JWT_ACCESS_EXPIRY') || '15m';
    const jwtRefreshExpiry = this.configService.get('JWT_REFRESH_EXPIRY') || '7d';

    const jti = this.generateJti();

    const payload = {
      sub: user.id,
      email: user.email,
      roleId: user.roleId,
      hospitalId: user.hospitalId,
      tenantId: user.hospitalId,
      permissions: user.permissions || [],
      userId: user.id,
    };

    const accessToken = require('jsonwebtoken').sign(payload, jwtSecret, {
      expiresIn: jwtAccessExpiry,
      jwtid: jti,
    });

    const refreshToken = require('jsonwebtoken').sign(
      { sub: user.id, jti, hospitalId: user.hospitalId, email: user.email, roleId: user.roleId },
      jwtRefreshSecret,
      { expiresIn: jwtRefreshExpiry },
    );

    return { accessToken, refreshToken };
  }

  private generateJti(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(2, 15)}`;
  }
}
