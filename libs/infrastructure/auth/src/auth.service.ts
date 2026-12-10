import { Injectable, UnauthorizedException, ConflictException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  permissions: string[];
  hospitalId: string;
  isActive: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface ResetTokenRecord {
  token: string;
  userId: string;
  expiresAt: Date;
}

@Injectable()
export class AuthService {
  private userRepository: any;
  private hospitalRepository: any;
  private refreshTokenRepository: any;
  private passwordResetRepository: any;

  constructor(private readonly jwtService: JwtService) {}

  setRepositories(options: {
    userRepository: any;
    hospitalRepository: any;
    refreshTokenRepository: any;
    passwordResetRepository: any;
  }) {
    this.userRepository = options.userRepository;
    this.hospitalRepository = options.hospitalRepository;
    this.refreshTokenRepository = options.refreshTokenRepository;
    this.passwordResetRepository = options.passwordResetRepository;
  }

  private get jwtSecret(): string {
    return process.env.JWT_SECRET || 'hms-super-secret-key-change-in-production';
  }

  private get jwtRefreshSecret(): string {
    return process.env.JWT_REFRESH_SECRET || this.jwtSecret;
  }

  private get jwtExpiresIn(): string {
    return process.env.JWT_ACCESS_EXPIRY || '15m';
  }

  private get jwtRefreshExpiresIn(): string {
    return process.env.JWT_REFRESH_EXPIRY || '7d';
  }

  async validateUser(email: string, password: string): Promise<AuthUser | null> {
    if (!this.userRepository) {
      throw new BadRequestException('User repository is not configured');
    }

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return null;
    }

    if (user.isActive === false) {
      throw new UnauthorizedException('User account is inactive');
    }

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      permissions: user.permissions || [],
      hospitalId: user.hospitalId,
      isActive: user.isActive ?? true,
    };
  }

  async login(loginDto: { email: string; password: string }): Promise<{ accessToken: string; refreshToken: string; user: AuthUser }> {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = this.generateTokens(user);
    await this.saveRefreshToken(user.id, tokens.refreshToken);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: this.sanitizeUser(user),
    };
  }

  async register(registerDto: {
    hospitalName: string;
    adminEmail: string;
    adminPassword: string;
    adminFirstName: string;
    adminLastName: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    licenseNumber: string;
  }): Promise<{ accessToken: string; refreshToken: string; user: AuthUser }> {
    if (!this.userRepository || !this.hospitalRepository) {
      throw new BadRequestException('Repositories are not configured');
    }

    const existingHospital = await this.hospitalRepository.findByLicenseNumber(registerDto.licenseNumber);
    if (existingHospital) {
      throw new ConflictException('Hospital with this license number already exists');
    }

    const existingEmail = await this.userRepository.findByEmail(registerDto.adminEmail);
    if (existingEmail) {
      throw new ConflictException('User with this email already exists');
    }

    const hospital = await this.hospitalRepository.create({
      name: registerDto.hospitalName,
      phone: registerDto.phone,
      address: registerDto.address,
      city: registerDto.city,
      state: registerDto.state,
      pincode: registerDto.pincode,
      licenseNumber: registerDto.licenseNumber,
      isActive: true,
    });

    const hashedPassword = await bcrypt.hash(registerDto.adminPassword, 12);

    const adminUser = await this.userRepository.create({
      email: registerDto.adminEmail,
      passwordHash: hashedPassword,
      firstName: registerDto.adminFirstName,
      lastName: registerDto.adminLastName,
      role: 'admin',
      permissions: ['*'],
      hospitalId: hospital.id,
      isActive: true,
    });

    const tokens = this.generateTokens({
      id: adminUser.id,
      email: adminUser.email,
      firstName: adminUser.firstName,
      lastName: adminUser.lastName,
      role: adminUser.role,
      permissions: adminUser.permissions || [],
      hospitalId: adminUser.hospitalId,
      isActive: adminUser.isActive ?? true,
    });

    await this.saveRefreshToken(adminUser.id, tokens.refreshToken);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: adminUser.id,
        email: adminUser.email,
        firstName: adminUser.firstName,
        lastName: adminUser.lastName,
        role: adminUser.role,
        permissions: adminUser.permissions || [],
        hospitalId: adminUser.hospitalId,
        isActive: adminUser.isActive ?? true,
      },
    };
  }

  async refreshToken(refreshTokenDto: { refreshToken: string }): Promise<{ accessToken: string; refreshToken: string }> {
    if (!this.refreshTokenRepository) {
      throw new BadRequestException('Refresh token repository is not configured');
    }

    const storedToken = await this.refreshTokenRepository.findByToken(refreshTokenDto.refreshToken);
    if (!storedToken) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    if (storedToken.expiresAt < new Date()) {
      await this.refreshTokenRepository.delete(storedToken.id);
      throw new UnauthorizedException('Refresh token expired');
    }

    const user = await this.userRepository.findById(storedToken.userId);
    if (!user || user.isActive === false) {
      throw new UnauthorizedException('User not found or inactive');
    }

    const userPayload = {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      permissions: user.permissions || [],
      hospitalId: user.hospitalId,
      isActive: user.isActive ?? true,
    };

    const tokens = this.generateTokens(userPayload);

    await this.refreshTokenRepository.delete(storedToken.id);
    await this.saveRefreshToken(user.id, tokens.refreshToken);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async forgotPassword(forgotPasswordDto: { email: string }): Promise<{ message: string }> {
    if (!this.userRepository || !this.passwordResetRepository) {
      throw new BadRequestException('Repositories are not configured');
    }

    const user = await this.userRepository.findByEmail(forgotPasswordDto.email);
    if (!user) {
      return { message: 'If the email exists, a reset link has been sent' };
    }

    const resetToken = this.generateSecureToken();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 1);

    await this.passwordResetRepository.create({
      token: resetToken,
      userId: user.id,
      expiresAt,
      used: false,
    });

    if (process.env.NODE_ENV !== 'production') {
      console.log(`Password reset token for ${forgotPasswordDto.email}: ${resetToken}`);
    }

    return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPassword(resetPasswordDto: { token: string; newPassword: string }): Promise<{ message: string }> {
    if (!this.passwordResetRepository || !this.userRepository) {
      throw new BadRequestException('Repositories are not configured');
    }

    const resetRecord = await this.passwordResetRepository.findByToken(resetPasswordDto.token);
    if (!resetRecord) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    if (resetRecord.used) {
      throw new BadRequestException('Reset token has already been used');
    }

    if (resetRecord.expiresAt < new Date()) {
      throw new BadRequestException('Reset token expired');
    }

    const user = await this.userRepository.findById(resetRecord.userId);
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const hashedPassword = await bcrypt.hash(resetPasswordDto.newPassword, 12);
    await this.userRepository.updatePassword(user.id, hashedPassword);
    await this.passwordResetRepository.markAsUsed(resetRecord.id);
    await this.invalidateAllRefreshTokens(user.id);

    return { message: 'Password reset successfully' };
  }

  async changePassword(changePasswordDto: { currentPassword: string; newPassword: string; confirmNewPassword: string }, userId: string): Promise<{ message: string }> {
    if (!this.userRepository) {
      throw new BadRequestException('User repository is not configured');
    }

    if (changePasswordDto.newPassword !== changePasswordDto.confirmNewPassword) {
      throw new BadRequestException('New password and confirm password do not match');
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new BadRequestException('User not found');
    }

    const isCurrentPasswordValid = await bcrypt.compare(changePasswordDto.currentPassword, user.passwordHash);
    if (!isCurrentPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 12);
    await this.userRepository.updatePassword(userId, hashedPassword);
    await this.invalidateAllRefreshTokens(userId);

    return { message: 'Password changed successfully' };
  }

  async validateToken(token: string): Promise<{ userId: string; role: string } | null> {
    try {
      const payload = await this.jwtService.verifyAsync<{ sub: string; role: string }>(token);
      return { userId: payload.sub, role: payload.role };
    } catch {
      return null;
    }
  }

  private generateTokens(user: AuthUser): AuthTokens {
    const payload = {
      sub: user.id,
      email: user.email,
      hospitalId: user.hospitalId,
      role: user.role,
      permissions: user.permissions,
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = jwt.sign(
      { ...payload, refreshTokenId: this.generateSecureToken() },
      this.jwtRefreshSecret,
      { expiresIn: this.jwtRefreshExpiresIn } as any,
    );

    return { accessToken, refreshToken };
  }

  private async saveRefreshToken(userId: string, refreshToken: string): Promise<void> {
    if (!this.refreshTokenRepository) {
      return;
    }

    const expiresInMs = this.parseExpirationToMs(this.jwtRefreshExpiresIn);
    const expiresAt = new Date();
    expiresAt.setMilliseconds(expiresAt.getMilliseconds() + expiresInMs);

    await this.refreshTokenRepository.create({
      token: refreshToken,
      userId,
      expiresAt,
    });
  }

  private async invalidateAllRefreshTokens(userId: string): Promise<void> {
    if (!this.refreshTokenRepository) {
      return;
    }
    await this.refreshTokenRepository.deleteAllForUser(userId);
  }

  private generateSecureToken(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let token = '';
    const randomBytes = new Uint8Array(32);
    crypto.getRandomValues(randomBytes);
    for (const byte of randomBytes) {
      token += chars[byte % chars.length];
    }
    return token;
  }

  private parseExpirationToMs(expiresIn: string): number {
    const unit = expiresIn.slice(-1);
    const value = parseInt(expiresIn.slice(0, -1), 10);
    switch (unit) {
      case 's':
        return value * 1000;
      case 'm':
        return value * 60 * 1000;
      case 'h':
        return value * 60 * 60 * 1000;
      case 'd':
        return value * 24 * 60 * 60 * 1000;
      default:
        return 15 * 60 * 1000;
    }
  }

  private sanitizeUser(user: AuthUser): Omit<AuthUser, 'passwordHash'> {
    return { ...user };
  }
}
