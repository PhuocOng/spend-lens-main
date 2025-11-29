import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { User } from '@/modules/users/schemas/user.schema';
import { OtpService } from './otp.service';

import { AccessToken, AccessTokenDocument } from '../schemas/access-token.schema';
import { RefreshToken, RefreshTokenDocument } from '../schemas/refresh-token.schema';
import { ETokenType } from '@/common/enums/auth.enum';
import { TokenPayload } from '@/shared/types/index.e';
import { JwtConfigKey, UNAUTHORIZED_CAUSE } from '@/common/constants/auth.constant';
import { isUniqueConstraintViolation } from '@/common/utils/auth.util';
import ms from 'ms';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly otpService: OtpService,
    @InjectModel(AccessToken.name) private readonly accessTokenModel: Model<AccessTokenDocument>,
    @InjectModel(RefreshToken.name) private readonly refreshTokenModel: Model<RefreshTokenDocument>
  ) {}

  /**
   * Checks if the given access token exists in the database.
   * @param {string} token - The access token to check.
   * @returns {Promise<boolean>} - Returns `true` if the token exists, otherwise `false`.
   */
  async isExistAccessToken(token: string): Promise<boolean> {
    const accessToken = await this.accessTokenModel.findOne({ value: token }).exec();
    return !!accessToken;
  }

  /**
   * Checks if the given access token has been revoked.
   * @param {string} token - The access token to check.
   * @returns {Promise<boolean>} - Returns `true` if the token is revoked, otherwise `false`.
   */
  async isAccessTokenRevoked(token: string): Promise<boolean> {
    const accessToken = await this.accessTokenModel.findOne({ value: token, revoked: true }).exec();
    return !!accessToken;
  }

  /**
   * Checks if the given refresh token has been revoked.
   * @param {string} token - The refresh token to check.
   * @returns {Promise<boolean>} - Returns `true` if the token is revoked, otherwise `false`.
   */
  async isRefreshTokenRevoked(token: string): Promise<boolean> {
    const refreshToken = await this.refreshTokenModel.findOne({ value: token, revoked: true }).exec();
    return !!refreshToken;
  }

  /**
   * Verifies the provided access token, ensuring it is valid and not revoked.
   * @param {string} token - The access token to verify.
   * @throws {UnauthorizedException} - Throws an exception if the token is invalid or revoked.
   * @returns {Promise<TokenPayload>} - Returns the decoded token payload if valid.
   */
  async verifyAccessToken(token: string): Promise<TokenPayload> {
    if (!token) {
      throw new UnauthorizedException('Unauthorized.', {
        cause: UNAUTHORIZED_CAUSE.ACCESS_TOKEN.INVALID
      });
    }

    const isRevoked = await this.isAccessTokenRevoked(token);
    if (isRevoked) {
      throw new UnauthorizedException('Unauthorized.', {
        cause: UNAUTHORIZED_CAUSE.ACCESS_TOKEN.INVALID
      });
    }

    return await this.jwtService.verifyAsync(token, {
      secret: this.configService.get<string>(JwtConfigKey.JWT_ACCESS_TOKEN_SECRET)
    });
  }

  /**
   * Generates a unique refresh token for the given user.
   *
   * This function performs the following steps:
   * - Constructs a payload containing the user's ID and a token type of REFRESH.
   * - Uses the jwtService to asynchronously sign the token with a secret and expiration time retrieved from the configuration.
   * - Calculates the token's expiration date based on the configured expiration time.
   * - Creates a RefreshToken entity with the user, token value, and expiration date.
   * - Attempts to save the refresh token in the repository. If a unique constraint violation occurs,
   *   it continues the loop to generate a new token until a unique token is saved.
   *
   * @param {User} user - The user object for whom the refresh token is generated.
   * @returns {Promise<RefreshToken>} A Promise that resolves to the generated refresh token.
   * @throws {Error} Throws an error if saving the token fails for reasons other than a unique constraint violation.
   */
  async generateRefreshToken(user: User): Promise<RefreshToken> {
    const payload = { userId: user.id, tokenType: ETokenType.REFRESH };
    let token: string;
    let isUnique = false;
    let refreshToken: RefreshTokenDocument | null = null;

    while (!isUnique) {
      token = await this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>(JwtConfigKey.JWT_REFRESH_TOKEN_SECRET),
        expiresIn: this.configService.get<string>(JwtConfigKey.JWT_REFRESH_TOKEN_EXPIRATION_TIME)
      });
      const expiresAt = new Date(
        Date.now() +
          ms(this.configService.get<string>(JwtConfigKey.JWT_REFRESH_TOKEN_EXPIRATION_TIME) as ms.StringValue)
      );

      refreshToken = new this.refreshTokenModel({ user, value: token, expiredAt: expiresAt });

      try {
        await refreshToken.save();
        isUnique = true;
      } catch (error) {
        if (isUniqueConstraintViolation(error)) {
          continue;
        } else {
          throw error;
        }
      }
    }

    return refreshToken!;
  }

  /**
   * Generates a unique access token for the given user based on an existing refresh token.
   *
   * This function performs the following steps:
   * - Constructs a payload containing the user's ID and a token type of ACCESS.
   * - Uses the jwtService to asynchronously sign the token with a secret and expiration time retrieved from the configuration.
   * - Calculates the token's expiration date based on the configured expiration time.
   * - Creates an AccessToken entity associated with the provided refresh token, token value, and expiration date.
   * - Attempts to save the access token in the repository. If a unique constraint violation occurs,
   *   it continues the loop to generate a new token until a unique token is saved.
   *
   * @param {User} user - The user object for whom the access token is generated.
   * @param {RefreshToken} refreshToken - The refresh token associated with the access token.
   * @returns {Promise<AccessToken>} A Promise that resolves to the generated access token.
   * @throws {Error} Throws an error if saving the token fails for reasons other than a unique constraint violation.
   */
  async generateAccessToken(user: User, refreshToken: RefreshToken): Promise<AccessToken> {
    const payload = { userId: user.id, tokenType: ETokenType.ACCESS };
    let token: string;
    let isUnique = false;
    let accessToken: AccessTokenDocument | null = null;

    while (!isUnique) {
      token = await this.jwtService.signAsync(payload, {
        secret: this.configService.get<string>(JwtConfigKey.JWT_ACCESS_TOKEN_SECRET),
        expiresIn: this.configService.get<string>(JwtConfigKey.JWT_ACCESS_TOKEN_EXPIRATION_TIME)
      });

      const expiresAt = new Date(
        Date.now() + ms(this.configService.get<string>(JwtConfigKey.JWT_ACCESS_TOKEN_EXPIRATION_TIME) as ms.StringValue)
      );

      accessToken = new this.accessTokenModel({
        refreshToken,
        value: token,
        expiredAt: expiresAt
      });

      try {
        await accessToken.save();
        isUnique = true;
      } catch (error) {
        if (isUniqueConstraintViolation(error)) {
          continue;
        } else {
          throw error;
        }
      }
    }

    return accessToken!;
  }

  async generatePasswordToken(
    user: User,
    tokenType: ETokenType.RESET_PASSWORD | ETokenType.VERIFY_ACCOUNT
  ): Promise<string> {
    const payload = { userId: user.id, tokenType };

    let secretKey: string;
    let expirationTime: string;

    if (tokenType === ETokenType.RESET_PASSWORD) {
      secretKey = JwtConfigKey.JWT_RESET_PASSWORD_TOKEN_SECRET;
      expirationTime = JwtConfigKey.JWT_RESET_PASSWORD_TOKEN_EXPIRATION_TIME;
    } else {
      secretKey = JwtConfigKey.JWT_VERIFY_ACCOUNT_TOKEN_SECRET;
      expirationTime = JwtConfigKey.JWT_VERIFY_ACCOUNT_TOKEN_EXPIRATION_TIME;
    }

    return this.jwtService.signAsync(payload, {
      secret: this.configService.get<string>(secretKey),
      expiresIn: this.configService.get<string>(expirationTime)
    });
  }

  async generateVerifyAccountToken(user: User): Promise<string> {
    return await this.otpService.generateVerifyAccountOtp(user.id);
  }

  /**
   * Verifies the account using OTP.
   *
   * @param {string} userId - The user ID.
   * @param {string} otp - The OTP provided by user.
   * @returns {Promise<boolean>} True if OTP is valid.
   */
  async verifyAccountOtp(userId: string, otp: string): Promise<boolean> {
    const isValid = await this.otpService.verifyOtp(userId, 'VERIFY_ACCOUNT', otp);
    if (isValid) {
      // Delete OTP after successful verification
      await this.otpService.deleteOtp(userId, 'VERIFY_ACCOUNT');
    }
    return isValid;
  }
}
