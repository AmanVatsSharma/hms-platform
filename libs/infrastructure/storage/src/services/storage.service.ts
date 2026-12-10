import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface UploadResult {
  key: string;
  url: string;
  size: number;
  contentType: string;
}

@Injectable()
export class StorageService {
  private readonly uploadDir: string;

  constructor() {
    this.uploadDir = process.env['UPLOAD_DIR'] || path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async upload(file: { originalname: string; buffer: Buffer; mimetype: string }, keyPrefix: string): Promise<UploadResult> {
    const key = `${keyPrefix}${file.originalname}`;
    const filePath = path.join(this.uploadDir, key);
    const dir = path.dirname(filePath);

    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(filePath, file.buffer);

    return {
      key,
      url: `file://${filePath}`,
      size: file.buffer.length,
      contentType: file.mimetype,
    };
  }

  async delete(key: string): Promise<void> {
    const filePath = path.join(this.uploadDir, key);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  getSignedUrl(key: string, expiresIn: number = 3600): string {
    return `file://${path.join(this.uploadDir, key)}`;
  }
}
