import { Body, ConflictException, Controller, Post, BadRequestException, NotFoundException } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './services/auth.service';
import { SignInRequestDto, SignUpRequestDto } from './dto/auth-request.dto';
import { VerifyOtpRequestDto } from './dto/verify-otp-request.dto';
import { Public } from '@/common/guards/public.guard';
import { UserService } from '../users/services/user.service';
import { TokenService } from './services/token.service';
import { EmailsService } from '../emails/services/email.service';
import { EUserStatus } from '@/common/enums/user.enum';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
    private readonly tokenService: TokenService,
    private readonly emailsService: EmailsService
  ) {}

  @Post('signin')
  @Public()
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // 5 attempts per minute
  async signin(@Body() input: SignInRequestDto) {
    const { email, password } = input;

    // 1. Validate user credentials
    const user = await this.authService.validateUserCredentials(email, password);

    // 2. Generate tokens
    const { accessToken, refreshToken } = await this.authService.generateAuthTokens(user);

    return {
      token: {
        accessToken,
        refreshToken
      },
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName
      }
    };
  }

  @Post('signup')
  @Public()
  @Throttle({ default: { limit: 3, ttl: 3600000 } }) // 3 signups per hour
  async signup(@Body() input: SignUpRequestDto) {
    const { email } = input;

    // 1. Check if user already exists
    const existingUser = await this.userService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // 2. Create new user with inactive status
    const newUser = await this.userService.create(input);

    // 3. Generate OTP and send verification email
    const otpCode = await this.tokenService.generateVerifyAccountToken(newUser);
    await this.emailsService.sendVerifyAccountOtpEmail(newUser, otpCode);

    return {
      message: 'User created successfully. Please check your email for the verification code.',
      success: true
    };
  }

  @Post('verify-otp')
  @Public()
  async verifyOtp(@Body() input: VerifyOtpRequestDto) {
    const { email, otp } = input;

    // 1. Find user by email
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // 2. Check if user is already active
    if (user.status === EUserStatus.ACTIVE) {
      throw new BadRequestException('User account is already verified');
    }

    // 3. Verify OTP
    const isOtpValid = await this.tokenService.verifyAccountOtp(user.id, otp);
    if (!isOtpValid) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    // 4. Activate user account
    await this.userService.updateUserStatus(user.id, EUserStatus.ACTIVE);

    return {
      message: 'Account verified successfully',
      success: true
    };
  }
}
