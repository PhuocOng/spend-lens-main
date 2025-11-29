import { IsOptional, IsString } from 'class-validator';

export class CreateLinkTokenDto {
  @IsOptional()
  @IsString()
  sessionId?: string;

  @IsOptional()
  @IsString()
  redirectUri?: string;
}
