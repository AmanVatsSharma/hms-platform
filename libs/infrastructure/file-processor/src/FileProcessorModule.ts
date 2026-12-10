
import { Module } from '@nestjs/common';
import { FileProcessorService } from './services/file-processor.service';
@Module({ providers: [FileProcessorService], exports: [FileProcessorService] })
export class FileProcessorModule {}
