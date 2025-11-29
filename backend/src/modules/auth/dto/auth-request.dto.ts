import { ERROR_CODES } from '@/common/constants/error.constant';
import { IsEmail, IsNotEmpty, MinLength, Matches, MaxLength, IsString } from 'class-validator';

export class SignInRequestDto {
  @IsEmail({}, { message: 'Invalid email format', context: { code: ERROR_CODES.USER.USER002.code } })
  @IsNotEmpty({ message: 'Email is required', context: { code: ERROR_CODES.USER.USER003.code } })
  readonly email: string;

  @IsNotEmpty({ message: 'Password is required', context: { code: ERROR_CODES.USER.USER006.code } })
  readonly password: string;
}

export class SignUpRequestDto {
  @IsEmail({}, { message: 'Invalid email format', context: { code: ERROR_CODES.USER.USER002.code } })
  @IsNotEmpty({ message: 'Email is required', context: { code: ERROR_CODES.USER.USER003.code } })
  @MaxLength(255, { message: 'Email is too long', context: { code: ERROR_CODES.USER.USER002.code } })
  readonly email: string;

  @IsString({ message: 'Password must be a string', context: { code: ERROR_CODES.USER.USER006.code } })
  @IsNotEmpty({ message: 'Password is required', context: { code: ERROR_CODES.USER.USER006.code } })
  @MinLength(8, {
    message: 'Password must be at least 8 characters long',
    context: { code: ERROR_CODES.AUTH.AUTH006.code }
  })
  @MaxLength(100, { message: 'Password is too long', context: { code: ERROR_CODES.AUTH.AUTH006.code } })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character (@$!%*?&)',
    context: { code: ERROR_CODES.AUTH.AUTH006.code }
  })
  readonly password: string;

  @IsString({ message: 'First name must be a string', context: { code: ERROR_CODES.USER.USER004.code } })
  @IsNotEmpty({ message: 'First name is required', context: { code: ERROR_CODES.USER.USER004.code } })
  @MinLength(2, {
    message: 'First name must be at least 2 characters',
    context: { code: ERROR_CODES.USER.USER004.code }
  })
  @MaxLength(50, { message: 'First name is too long', context: { code: ERROR_CODES.USER.USER004.code } })
  readonly firstName: string;

  @IsString({ message: 'Last name must be a string', context: { code: ERROR_CODES.USER.USER005.code } })
  @IsNotEmpty({ message: 'Last name is required', context: { code: ERROR_CODES.USER.USER005.code } })
  @MinLength(2, {
    message: 'Last name must be at least 2 characters',
    context: { code: ERROR_CODES.USER.USER005.code }
  })
  @MaxLength(50, { message: 'Last name is too long', context: { code: ERROR_CODES.USER.USER005.code } })
  readonly lastName: string;
}
