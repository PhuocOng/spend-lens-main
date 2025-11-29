import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '@/modules/redis/services/redis.service';
import * as crypto from 'crypto';

@Injectable()
export class OtpService {
  private readonly OTP_LENGTH = 6;
  private readonly OTP_EXPIRY_MINUTES = 5; // 5 minutes

  constructor(
    private readonly redisService: RedisService,
    private readonly configService: ConfigService
  ) {}

  /**
   * Generates a 6-digit OTP code
   * @returns {string} 6-digit OTP
   */
  generateOtp(): string {
    return crypto.randomInt(100000, 999999).toString();
  }

  /**
   * Stores OTP in Redis with expiration
   * @param {string} userId - User ID
   * @param {string} otp - Generated OTP
   * @param {string} type - Type of OTP (VERIFY_ACCOUNT, RESET_PASSWORD, etc.)
   * @returns {Promise<void>}
   */
  async storeOtp(userId: string, otp: string, type: string): Promise<void> {
    const key = `otp:${type}:${userId}`;
    const expiryInSeconds = this.OTP_EXPIRY_MINUTES * 60;

    await this.redisService.setEx(key, expiryInSeconds, otp);
  }

  /**
   * Retrieves OTP from Redis
   * @param {string} userId - User ID
   * @param {string} type - Type of OTP
   * @returns {Promise<string | null>} Stored OTP or null if not found/expired
   */
  async getOtp(userId: string, type: string): Promise<string | null> {
    const key = `otp:${type}:${userId}`;
    return await this.redisService.get(key);
  }

  /**
   * Verifies if provided OTP matches the stored OTP
   * @param {string} userId - User ID
   * @param {string} type - Type of OTP
   * @param {string} providedOtp - OTP provided by user
   * @returns {Promise<boolean>} True if OTP is valid
   */
  async verifyOtp(userId: string, type: string, providedOtp: string): Promise<boolean> {
    const storedOtp = await this.getOtp(userId, type);

    if (!storedOtp) {
      return false; // OTP not found or expired
    }

    return storedOtp === providedOtp;
  }

  /**
   * Deletes OTP from Redis after successful verification
   * @param {string} userId - User ID
   * @param {string} type - Type of OTP
   * @returns {Promise<void>}
   */
  async deleteOtp(userId: string, type: string): Promise<void> {
    const key = `otp:${type}:${userId}`;
    await this.redisService.del(key);
  }

  /**
   * Generates and stores OTP for account verification
   * @param {string} userId - User ID
   * @returns {Promise<string>} Generated OTP
   */
  async generateVerifyAccountOtp(userId: string): Promise<string> {
    const otp = this.generateOtp();
    await this.storeOtp(userId, otp, 'VERIFY_ACCOUNT');
    return otp;
  }
}
