/**
 * Encryption service — AES-256-GCM for data at rest, bcrypt for passwords.
 */

import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;
const TAG_LENGTH = 16;
const KEY_LENGTH = 32; // 256 bits
const SALT_LENGTH = 16;
const ITERATIONS = 100_000;

/**
 * Encryption service interface
 */
export interface EncryptionService {
  /**
   * Encrypt a string value
   */
  encrypt(plaintext: string): string;

  /**
   * Decrypt an encrypted value
   */
  decrypt(ciphertext: string): string;

  /**
   * Hash a password (one-way)
   */
  hashPassword(password: string): Promise<string>;

  /**
   * Verify a password against a hash
   */
  verifyPassword(password: string, hash: string): Promise<boolean>;

  /**
   * Hash sensitive data (e.g., Aadhaar, PAN) for lookup
   */
  hashSensitive(value: string): string;

  /**
   * Verify sensitive data against a hash
   */
  verifySensitive(value: string, hash: string): boolean;

  /**
   * Generate a random secret key
   */
  generateKey(): string;

  /**
   * Generate a random token
   */
  generateToken(length?: number): string;
}

/**
 * Encryption service using AES-256-GCM
 */
export class AesEncryptionService implements EncryptionService {
  private readonly key: Buffer;

  constructor(secretKey?: string) {
    if (secretKey) {
      this.key = Buffer.from(secretKey, 'hex');
      if (this.key.length !== KEY_LENGTH) {
        throw new Error(`Encryption key must be ${KEY_LENGTH} bytes (64 hex characters)`);
      }
    } else {
      this.key = crypto.randomBytes(KEY_LENGTH);
    }
  }

  encrypt(plaintext: string): string {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv(ALGORITHM, this.key, iv);
    let encrypted = cipher.update(plaintext, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const tag = cipher.getAuthTag();
    return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted}`;
  }

  decrypt(ciphertext: string): string {
    const [ivHex, tagHex, encrypted] = ciphertext.split(':');
    if (!ivHex || !tagHex || !encrypted) {
      throw new Error('Invalid encrypted data format');
    }
    const iv = Buffer.from(ivHex, 'hex');
    const tag = Buffer.from(tagHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, this.key, iv);
    decipher.setAuthTag(tag);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }

  async hashPassword(password: string): Promise<string> {
    return new Promise((resolve, reject) => {
      crypto.pbkdf2(password, crypto.randomBytes(SALT_LENGTH), ITERATIONS, KEY_LENGTH, 'sha256', (err, derivedKey) => {
        if (err) return reject(err);
        resolve(`${derivedKey.toString('hex')}:${ITERATIONS}`);
      });
    });
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    const [keyHex, iterationsStr] = hash.split(':');
    if (!keyHex) return false;
    const iterations = parseInt(iterationsStr || String(ITERATIONS), 10);
    const storedKey = Buffer.from(keyHex, 'hex');

    return new Promise((resolve) => {
      crypto.pbkdf2(password, storedKey, iterations, KEY_LENGTH, 'sha256', (err, derivedKey) => {
        resolve(!err && crypto.timingSafeEqual(storedKey, derivedKey));
      });
    });
  }

  hashSensitive(value: string): string {
    const hash = crypto.createHash('sha256').update(value).digest('hex');
    return hash;
  }

  verifySensitive(value: string, hash: string): boolean {
    return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(this.hashSensitive(value)));
  }

  generateKey(): string {
    return crypto.randomBytes(KEY_LENGTH).toString('hex');
  }

  generateToken(length = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }
}
