import { Module } from '@nestjs/common';
import { ZodValidationPipe } from './validation.pipe.js';
import { TrimPipe } from './trim.pipe.js';
import { TransformPipe } from './transform.pipe.js';
import { ExcludeFieldsPipe } from './exclude.pipe.js';

@Module({
  providers: [ZodValidationPipe, TrimPipe, TransformPipe, ExcludeFieldsPipe],
  exports: [ZodValidationPipe, TrimPipe, TransformPipe, ExcludeFieldsPipe],
})
export class PipesModule {}
