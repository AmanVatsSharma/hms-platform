import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserStatus } from '@hms/user-management';

export interface JwtPayload {
  sub: string;
  email: string;
  hospitalId: string;
  role: string;
  permissions: string[];
  iat?: number;
  exp?: number;
}

export interface JwtUser {
  userId: string;
  hospitalId: string;
  email: string;
  role: string;
  permissions: string[];
  fullName: string;
  isActive: boolean;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'hms-super-secret-key-change-in-production',
    });
  }

  async validate(payload: JwtPayload): Promise<JwtUser> {
    if (!payload?.sub) {
      throw new UnauthorizedException('Invalid token payload');
    }

    const user = await this.userRepository
      .createQueryBuilder('u')
      .where('u.id = :id AND u.deleted_at IS NULL', { id: payload.sub })
      .andWhere('u.status = :status', { status: UserStatus.ACTIVE })
      .select([
        'u.id',
        'u.email',
        'u.full_name',
        'u.role',
        'u.hospital_id',
        'u.permissions',
        'u.is_active',
      ])
      .getOne();

    if (!user) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return {
      userId: user.id,
      hospitalId: user.hospitalId,
      email: user.email,
      role: user.role,
      permissions: user.permissions || [],
      fullName: user.fullName,
      isActive: user.isActive,
    };
  }
}
