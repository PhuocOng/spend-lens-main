import { FactoryProvider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

const redisClientFactory: FactoryProvider<Redis> = {
  provide: 'REDIS_CLIENT',
  useFactory: async (configService: ConfigService) => {
    // const logger = new Logger('RedisClient');

    const redisInstance = new Redis({
      host: configService.get<string>('REDIS_HOST'),
      port: configService.get<number>('REDIS_PORT'),
      username: configService.get<string>('REDIS_USERNAME'),
      password: configService.get<string>('REDIS_PASSWORD'),
      lazyConnect: true
    });

    redisInstance.on('error', (error) => {
      // logger.error(`Redis connection error: ${error.message}`);
      console.log(`Redis connection error: ${error.message}`);
    });

    redisInstance.on('connect', () => {
      // logger.log('Successfully connected to Redis');
      console.log('Successfully connected to Redis');
    });

    try {
      await redisInstance.connect();
    } catch (error) {
      // logger.error(`Failed to connect to Redis: ${error.message}`);
      throw error;
    }

    return redisInstance;
  },
  inject: [ConfigService]
};

export { redisClientFactory as RedisClientFactory };
