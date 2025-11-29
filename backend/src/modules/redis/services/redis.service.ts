import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis';

import { ETokenType } from '@/common/enums/auth.enum';
import { JwtConfigKey } from '@/common/constants/auth.constant';
import { convertExpirationTimeToSeconds } from '@/common/utils/date.util';

@Injectable()
export class RedisService {
  constructor(
    @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
    private readonly configService: ConfigService
  ) {}

  async setPasswordToken(token: string, userId: string, tokenType: ETokenType): Promise<void> {
    const expirationTimeKey =
      tokenType === ETokenType.RESET_PASSWORD
        ? JwtConfigKey.JWT_RESET_PASSWORD_TOKEN_EXPIRATION_TIME
        : JwtConfigKey.JWT_VERIFY_ACCOUNT_TOKEN_EXPIRATION_TIME;

    const expirationTime = this.configService.get<string>(expirationTimeKey);
    if (!expirationTime) {
      throw new Error(`Configuration key ${expirationTimeKey} is not defined`);
    }
    const expirationInSeconds = convertExpirationTimeToSeconds(expirationTime);
    const prefix = this.getTokenPrefix(tokenType);

    await this.deletePasswordToken(userId, tokenType);

    await this.redisClient.set(`${prefix}:${userId}`, token, 'EX', expirationInSeconds);
  }

  async getPasswordToken(userId: string, tokenType: ETokenType): Promise<string | null> {
    const prefix = this.getTokenPrefix(tokenType);
    return this.redisClient.get(`${prefix}:${userId}`);
  }

  async deletePasswordToken(userId: string, tokenType: ETokenType): Promise<void> {
    const prefix = this.getTokenPrefix(tokenType);
    await this.redisClient.del(`${prefix}:${userId}`);
  }

  // Generic Redis methods for OTP functionality
  async setEx(key: string, expiry: number, value: string): Promise<void> {
    await this.redisClient.setex(key, expiry, value);
  }

  async get(key: string): Promise<string | null> {
    return this.redisClient.get(key);
  }

  async del(key: string): Promise<void> {
    await this.redisClient.del(key);
  }

  private getTokenPrefix(tokenType: ETokenType): string {
    switch (tokenType) {
      case ETokenType.VERIFY_ACCOUNT:
        return 'verify-account';
      case ETokenType.RESET_PASSWORD:
        return 'reset-password';
      default:
        throw new Error('Invalid token type');
    }
  }
}
