import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserStatus } from '@hms/user-management';

interface RefreshPayload {
  sub: string;
  jti: string;
  hospitalId: string;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface RefreshJwtUser {
  userId: string;
  jti: string;
  hospitalId: string;
  email: string;
  role: string;
}

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromBodyField('refreshToken'),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_REFRESH_SECRET || 'hms-refresh-secret-key-change-in-production',
      passReqToCallback: false,
    });
  }

  async validate(payload: RefreshPayload): Promise<RefreshJwtUser> {
    if (!payload?.sub) {
      throw new UnauthorizedException('Invalid refresh token payload');
    }

    const user = await this.userRepository
      .createQueryBuilder('u')
      .where('u.id = :id AND u.deleted_at IS NULL', { id: payload.sub })
      .andWhere('u.status = :status', { status: UserStatus.ACTIVE })
      .getOne();

    if (!user) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return {
      userId: user.id,
      jti: payload.jti,
      hospitalId: user.hospitalId,
      email: user.email,
      role: user.role,
    };
  }
}
