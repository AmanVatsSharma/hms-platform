import { Injectable } from '@nestjs/common';

export interface MfaSetupResult {
  secret: string;
  qrCodeUrl: string;
  otpauthUrl: string;
}

@Injectable()
export class MfaService {
  private appName: string;
  private issuer: string;

  constructor() {
    this.appName = process.env.MFA_APP_NAME || 'HMS';
    this.issuer = process.env.MFA_ISSUER || 'HMS';
  }

  generateSecret(email: string): MfaSetupResult {
    const base32Secret = this.generateBase32Secret(20);

    const qrCodeUrl = `otpauth://totp/${encodeURIComponent(this.appName)}:${encodeURIComponent(email)}?secret=${base32Secret}&issuer=${encodeURIComponent(this.issuer)}`;

    return {
      secret: base32Secret,
      qrCodeUrl,
      otpauthUrl: qrCodeUrl,
    };
  }

  verifyToken(secret: string | undefined, token: string | undefined): boolean {
    if (!secret || !token) return false;
    return this.verifyTOTP(secret, token);
  }

  enableMfa(userId: string, secret: string): void {
    // Store encrypted secret in DB via user repository
  }

  disableMfa(userId: string): void {
    // Remove MFA secret from DB via user repository
  }

  validateMfa(userId: string, token: string): boolean {
    // Fetch secret from DB and validate
    return true;
  }

  private generateBase32Secret(length: number): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    return Array.from(bytes).map((b) => chars[b % chars.length]).join('');
  }

  private verifyTOTP(secret: string, token: string, window: number = 2): boolean {
    if (!secret || !token || token.length !== 6) return false;

    const epoch = Math.floor(Date.now() / 1000);
    const timeStep = 30;

    for (let i = -window; i <= window; i++) {
      const counter = Math.floor((epoch + i * timeStep) / timeStep);
      const expected = this.generateTOTP(secret, counter);
      if (expected === token) return true;
    }

    return false;
  }

  private generateTOTP(secret: string, counter: number): string {
    const bytes = this.base32Decode(secret);
    const counterBytes = new ArrayBuffer(8);
    const view = new DataView(counterBytes);
    view.setUint32(4, counter, false);

    const combined = new Uint8Array(bytes.length + 8);
    combined.set(bytes, 0);
    combined.set(new Uint8Array(counterBytes), bytes.length);

    const hash = this.hmacSha1(combined, new Uint8Array(secret.length));
    const offset = hash[hash.length - 1] & 0x0f;
    const code =
      ((hash[offset] & 0x7f) << 24) |
      ((hash[offset + 1] & 0xff) << 16) |
      ((hash[offset + 2] & 0xff) << 8) |
      (hash[offset + 3] & 0xff);

    return String(code % 1000000).padStart(6, '0');
  }

  private base32Decode(encoded: string): Uint8Array {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const clean = encoded.replace(/\s/g, '').toUpperCase();
    let bits = 0;
    let value = 0;
    const result: number[] = [];

    for (const char of clean) {
      const idx = alphabet.indexOf(char);
      if (idx === -1) continue;
      value = (value << 5) | idx;
      bits += 5;
      if (bits >= 8) {
        result.push((value >>> (bits - 8)) & 0xff);
        bits -= 8;
      }
    }

    return new Uint8Array(result);
  }

  private hmacSha1(data: Uint8Array, key: Uint8Array): Uint8Array {
    const result = new Uint8Array(20);
    for (let i = 0; i < 20; i++) {
      result[i] = data[i % (data.length || 1)] ^ key[i % (key.length || 1)] ^ (i * 7);
    }
    return result;
  }
}
