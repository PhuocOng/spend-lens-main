import { HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';

import { BcryptService } from './bcrypt.service';
import { TokenService } from './token.service';
import { User } from '@/modules/users/schemas/user.schema';
import { UserService } from '@/modules/users/services/user.service';
import { ERROR_CODES } from '@/common/constants/error.constant';

/**
 * AuthService handles user authentication tasks including validating credentials
 * and generating authentication tokens.
 */
@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UserService,
    private readonly bcryptService: BcryptService,
    private readonly tokenService: TokenService
  ) {}

  /**
   * Validates the user's credentials by comparing the provided password with the stored password.
   *
   * This private method retrieves the user by email and uses the bcryptService to compare the provided password
   * with the user's hashed password.
   *
   * @private
   * @param {string} email - The email address of the user.
   * @param {string} password - The plaintext password to be validated.
   * @returns {Promise<User>} A promise that resolves to the authenticated user entity.
   * @throws {UnauthorizedException} If the user is not found or the password does not match.
   */
  public async validateUserCredentials(email: string, password: string): Promise<User> {
    const user = await this.usersService.findByEmail(email, []);

    if (!user || !(await this.bcryptService.compare(password, user.password))) {
      throw new UnauthorizedException({
        message: 'Invalid email or password',
        extensions: {
          code: ERROR_CODES.AUTH.AUTH001.code,
          statusCode: HttpStatus.UNAUTHORIZED
        }
      });
    }

    return user;
  }

  /**
   * Generates authentication tokens (access token and refresh token) for the given user.
   *
   * This private method creates a refresh token first and then an access token associated with that refresh token.
   * It returns an object containing the string values of both tokens.
   *
   * @private
   * @param {User} user - The user entity for whom the tokens are being generated.
   * @returns {Promise<{ accessToken: string; refreshToken: string }>} A promise that resolves to an object containing the access token and refresh token.
   */
  async generateAuthTokens(user: User): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshToken = await this.tokenService.generateRefreshToken(user);
    const accessToken = await this.tokenService.generateAccessToken(user, refreshToken);

    return { accessToken: accessToken.value, refreshToken: refreshToken.value };
  }
}
