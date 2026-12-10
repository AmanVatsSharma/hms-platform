
import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';

@Injectable()
export class ConfigService {
  constructor(private readonly config: NestConfigService) {}

  get(key: string, defaultValue?: any): any {
    return this.config.get(key, defaultValue);
  }

  getString(key: string, defaultValue?: string): string {
    return this.config.get(key, defaultValue) as string;
  }

  getNumber(key: string, defaultValue?: number): number {
    return this.config.get(key, defaultValue) as number;
  }

  getBoolean(key: string, defaultValue?: boolean): boolean {
    return this.config.get(key, defaultValue) as boolean;
  }

  get tenantId(): string | undefined {
    return this.get('DEFAULT_TENANT_ID');
  }

  get isDevelopment(): boolean {
    return this.getString('NODE_ENV') === 'development';
  }

  get isProduction(): boolean {
    return this.getString('NODE_ENV') === 'production';
  }

  get database(): Record<string, any> {
    return {
      host: this.getString('DB_HOST', 'localhost'),
      port: this.getNumber('DB_PORT', 5432),
      username: this.getString('DB_USERNAME', 'hms_admin'),
      password: this.getString('DB_PASSWORD'),
      database: this.getString('DB_DATABASE', 'hms_platform'),
      ssl: this.getBoolean('DB_SSL', false),
      poolMax: this.getNumber('DB_POOL_MAX', 20),
    };
  }

  get redis(): Record<string, any> {
    return {
      host: this.getString('REDIS_HOST', 'localhost'),
      port: this.getNumber('REDIS_PORT', 6379),
      password: this.getString('REDIS_PASSWORD'),
      db: this.getNumber('REDIS_DB', 0),
    };
  }

  get jwt(): Record<string, any> {
    return {
      secret: this.getString('JWT_SECRET'),
      accessExpiry: this.getString('JWT_ACCESS_EXPIRY', '15m'),
      refreshExpiry: this.getString('JWT_REFRESH_EXPIRY', '7d'),
    };
  }

  get aws(): Record<string, any> {
    return {
      region: this.getString('AWS_REGION', 'ap-south-1'),
      accessKeyId: this.getString('AWS_ACCESS_KEY_ID'),
      secretAccessKey: this.getString('AWS_SECRET_ACCESS_KEY'),
      s3Bucket: this.getString('AWS_S3_BUCKET'),
      s3Region: this.getString('AWS_S3_REGION', 'ap-south-1'),
    };
  }

  get cors(): Record<string, any> {
    return {
      origin: this.getString('CORS_ORIGIN', '*'),
      credentials: this.getBoolean('CORS_CREDENTIALS', true),
    };
  }
}
