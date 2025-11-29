import { HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy, StrategyOptionsWithRequest } from 'passport-jwt';

import { TokenPayload } from '@/shared/types/index.e';

import { TokenService } from '../services/token.service';
import { ERROR_CODES } from '@/common/constants/error.constant';
import { UserService } from '@/modules/users/services/user.service';
import { User } from '@/modules/users/schemas/user.schema';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly configService: ConfigService,
    private readonly tokenService: TokenService,
    private readonly usersService: UserService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: true,
      secretOrKey: configService.get<string>('JWT_ACCESS_TOKEN_SECRET'),
      passReqToCallback: true
    } as StrategyOptionsWithRequest);
  }

  async validate(req: Request, payload: TokenPayload): Promise<User> {
    const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req) || '';
    const currentTime = Date.now() / 1000;

    if (payload.exp < currentTime) {
      throw new UnauthorizedException({
        message: 'Token expired!',
        extensions: { code: ERROR_CODES.AUTH.AUTH007.code, statusCode: HttpStatus.UNAUTHORIZED }
      });
    }

    const isExistAccessToken = await this.tokenService.isExistAccessToken(token);

    if (!isExistAccessToken) {
      throw new UnauthorizedException({
        message: 'Token not found!',
        extensions: { code: ERROR_CODES.AUTH.AUTH010.code, statusCode: HttpStatus.UNAUTHORIZED }
      });
    }

    const isTokenRevoked = await this.tokenService.isAccessTokenRevoked(token);

    if (isTokenRevoked) {
      throw new UnauthorizedException({
        message: 'Token was revoked!',
        extensions: { code: ERROR_CODES.AUTH.AUTH011.code, statusCode: HttpStatus.UNAUTHORIZED }
      });
    }

    const isValidAccessToken = await this.tokenService.verifyAccessToken(token);

    if (!isValidAccessToken) {
      throw new UnauthorizedException({
        message: 'Invalid token!',
        extensions: { code: ERROR_CODES.AUTH.AUTH004.code, statusCode: HttpStatus.UNAUTHORIZED }
      });
    }

    const user = await this.usersService.findById(payload.userId, true);

    if (!user) {
      throw new UnauthorizedException({
        message: 'User not found',
        extensions: { code: ERROR_CODES.USER.USER001.code, statusCode: HttpStatus.UNAUTHORIZED }
      });
    }

    return user;
  }
}
