
import { Injectable } from '@nestjs/common';
import * as sharp from 'sharp';

@Injectable()
export class FileProcessorService {
  async processImage(buffer: Buffer, options?: { width?: number; height?: number }): Promise<Buffer> {
    let pipeline = sharp(buffer);
    if (options?.width || options?.height) {
      pipeline = pipeline.resize(options.width, options.height, { fit: 'inside' });
    }
    return pipeline.jpeg({ quality: 80 }).toBuffer();
  }

  async generateThumbnail(buffer: Buffer, size: number = 200): Promise<Buffer> {
    return sharp(buffer).resize(size, size, { fit: 'cover' }).jpeg({ quality: 70 }).toBuffer();
  }
}
