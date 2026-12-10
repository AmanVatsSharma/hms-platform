
import { Injectable } from '@nestjs/common';

@Injectable()
export class LocalProvider {
  async upload(file: Buffer, key: string): Promise<string> {
    return key;
  }
}
