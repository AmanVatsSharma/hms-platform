export const database = () => ({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'hms',
  password: process.env.DB_PASSWORD || 'hms123',
  database: process.env.DB_NAME || 'hms_platform',
});

export const redis = () => ({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
});

export const jwt = () => ({
  secret: process.env.JWT_SECRET || 'change-me-in-production',
  expiresIn: '15m',
  refreshSecret: process.env.JWT_REFRESH_SECRET || 'change-me-refresh',
  refreshExpiresIn: '7d',
});

export const mfa = () => ({
  appName: process.env.MFA_APP_NAME || 'HMS Platform',
  issuer: process.env.MFA_ISSUER || 'HMS',
});

export const app = () => ({
  port: parseInt(process.env.PORT || '3000'),
  environment: process.env.NODE_ENV || 'development',
});

export const storage = () => ({
  bucket: process.env.S3_BUCKET || 'hms-documents',
  region: process.env.S3_REGION || 'us-east-1',
});

export const sms = () => ({
  provider: process.env.SMS_PROVIDER || 'twilio',
  accountSid: process.env.SMS_ACCOUNT_SID || '',
  authToken: process.env.SMS_AUTH_TOKEN || '',
  fromNumber: process.env.SMS_FROM_NUMBER || '',
});

export const email = () => ({
  provider: process.env.EMAIL_PROVIDER || 'smtp',
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '587'),
  user: process.env.EMAIL_USER || '',
  password: process.env.EMAIL_PASSWORD || '',
  from: process.env.EMAIL_FROM || 'noreply@hms.com',
});

export default () => ({
  database: database(),
  redis: redis(),
  jwt: jwt(),
  mfa: mfa(),
  app: app(),
  storage: storage(),
  sms: sms(),
  email: email(),
});
