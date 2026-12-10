import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  hospitalId: string;
  tenantId: string;
  permissions: string[];
  iat?: number;
  exp?: number;
}

@Injectable()
export class TokenService {
  private jwtSecret: string;
  private jwtRefreshSecret: string;
  private jwtAccessExpiry: string;
  private jwtRefreshExpiry: string;

  constructor() {
    this.jwtSecret = process.env.JWT_SECRET || 'hms-super-secret-key-change-in-production';
    this.jwtRefreshSecret = process.env.JWT_REFRESH_SECRET || 'hms-refresh-secret-key-change-in-production';
    this.jwtAccessExpiry = process.env.JWT_ACCESS_EXPIRY || '15m';
    this.jwtRefreshExpiry = process.env.JWT_REFRESH_EXPIRY || '7d';
  }

  generateAccessToken(payload: TokenPayload): string {
    const jwt = require('jsonwebtoken');
    return jwt.sign(
      {
        sub: payload.userId,
        email: payload.email,
        role: payload.role,
        hospitalId: payload.hospitalId,
        tenantId: payload.tenantId,
        permissions: payload.permissions,
      },
      this.jwtSecret,
      { expiresIn: this.jwtAccessExpiry },
    );
  }

  generateRefreshToken(userId: string, jti: string): string {
    const jwt = require('jsonwebtoken');
    return jwt.sign(
      { sub: userId, jti },
      this.jwtRefreshSecret,
      { expiresIn: this.jwtRefreshExpiry },
    );
  }

  validateToken(token: string): TokenPayload | null {
    try {
      const jwt = require('jsonwebtoken');
      const payload = jwt.verify(token, this.jwtSecret) as TokenPayload;
      return payload;
    } catch {
      return null;
    }
  }

  hashPassword(password: string): string {
    return bcrypt.hashSync(password, 12);
  }

  compareHash(password: string, hash: string): boolean {
    return bcrypt.compareSync(password, hash);
  }

  validateRefreshToken(token: string): TokenPayload | null {
    try {
      const jwt = require('jsonwebtoken');
      const payload = jwt.verify(token, this.jwtRefreshSecret) as TokenPayload;
      return payload;
    } catch {
      return null;
    }
  }
}
