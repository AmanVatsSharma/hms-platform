
import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ConfigModule } from '@hms/config';

@Module({
  imports: [
    BullModule.registerQueueAsync({
      name: 'notifications',
      imports: [ConfigModule],
      useFactory: (cs: any) => ({
        redis: { host: cs.redis.host, port: cs.redis.port },
      }),
      inject: [ConfigModule],
    }),
    BullModule.registerQueueAsync({
      name: 'reports',
      imports: [ConfigModule],
      useFactory: (cs: any) => ({
        redis: { host: cs.redis.host, port: cs.redis.port },
      }),
      inject: [ConfigModule],
    }),
    BullModule.registerQueueAsync({
      name: 'billing',
      imports: [ConfigModule],
      useFactory: (cs: any) => ({
        redis: { host: cs.redis.host, port: cs.redis.port },
      }),
      inject: [ConfigModule],
    }),
  ],
  exports: [BullModule],
})
export class QueueModule {}
