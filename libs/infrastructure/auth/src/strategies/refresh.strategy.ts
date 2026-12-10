import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-http-bearer';

export interface RefreshTokenPayload {
  sub: string;
  hospitalId: string;
  email: string;
  role: string;
  permissions: string[];
  refreshTokenId?: string;
}

@Injectable()
export class RefreshStrategy extends PassportStrategy(Strategy, 'refresh-token') {
  validate(token: string): RefreshTokenPayload {
    if (!token || token.trim().length === 0) {
      throw new UnauthorizedException('Refresh token is required');
    }

    // The actual token validation happens in the auth service
    // This strategy simply extracts the raw token and lets the guard/service validate it.
    // We return a placeholder payload; downstream validation should be performed by AuthService.
    return {
      sub: '',
      hospitalId: '',
      email: '',
      role: '',
      permissions: [],
      refreshTokenId: token,
    };
  }
}
