import { jwtConfig } from '@/config/jwt.config';
import { forwardRef, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './services/auth.service';
import { BcryptService } from './services/bcrypt.service';
import { TokenService } from './services/token.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../users/schemas/user.schema';
import { AccessToken, AccessTokenSchema } from './schemas/access-token.schema';
import { RefreshToken, RefreshTokenSchema } from './schemas/refresh-token.schema';
import { RedisModule } from '../redis/redis.module';
import { OtpService } from './services/otp.service';
import { EmailsModule } from '../emails/emails.module';

@Module({
  imports: [
    JwtModule.registerAsync(jwtConfig),
    forwardRef(() => UsersModule),
    forwardRef(() => RedisModule),
    forwardRef(() => EmailsModule),
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: AccessToken.name, schema: AccessTokenSchema },
      { name: RefreshToken.name, schema: RefreshTokenSchema }
    ])
  ],
  controllers: [AuthController],
  providers: [TokenService, JwtStrategy, BcryptService, AuthService, OtpService],
  exports: [BcryptService]
})
export class AuthModule {}
