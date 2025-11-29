import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RedisClientFactory } from './redis-client.factory';
import { RedisService } from './services/redis.service';

@Module({
  imports: [ConfigModule],
  controllers: [],
  providers: [RedisService, RedisClientFactory],
  exports: ['REDIS_CLIENT', RedisService]
})
export class RedisModule {}
