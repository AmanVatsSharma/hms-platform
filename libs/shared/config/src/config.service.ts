import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import { ConfigType } from '@nestjs/config';
import config from './config';

export interface DatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  ssl: boolean;
  poolMax: number;
}

export interface JwtConfig {
  secret: string;
  expiresIn: string;
  refreshSecret: string;
  refreshExpiresIn: string;
}

export interface AwsConfig {
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
  s3Bucket: string;
}

export interface AppConfig {
  isDevelopment: boolean;
  port: number;
  database: DatabaseConfig;
  jwt: JwtConfig;
  aws: AwsConfig;
}

@Injectable()
export class ConfigService implements OnModuleInit {
  constructor(
    @Inject('config') private readonly config: ConfigType<AppConfig>,
  ) {}

  onModuleInit(): void {
    this.validate();
  }

  private validate(): void {
    const required: [string, string][] = [
      ['DB_HOST', this.config.database.host],
      ['DB_PORT', String(this.config.database.port)],
      ['DB_USERNAME', this.config.database.username],
      ['DB_PASSWORD', this.config.database.password],
      ['DB_DATABASE', this.config.database.database],
      ['JWT_SECRET', this.config.jwt.secret],
      ['JWT_REFRESH_SECRET', this.config.jwt.refreshSecret],
      ['AWS_REGION', this.config.aws.region],
      ['AWS_ACCESS_KEY_ID', this.config.aws.accessKeyId],
      ['AWS_SECRET_ACCESS_KEY', this.config.aws.secretAccessKey],
    ];

    const missing = required.filter(([, value]) => !value || value.trim() === '');
    if (missing.length > 0) {
      const keys = missing.map(([key]) => key).join(', ');
      throw new Error(`Missing required environment variables: ${keys}`);
    }
  }

  get isDevelopment(): boolean {
    return this.config.isDevelopment;
  }

  get port(): number {
    return this.config.port;
  }

  get database(): DatabaseConfig {
    return this.config.database;
  }

  get jwt(): JwtConfig {
    return this.config.jwt;
  }

  get aws(): AwsConfig {
    return this.config.aws;
  }

  get<T = string>(key: string): T {
    return this.config[key];
  }
}
