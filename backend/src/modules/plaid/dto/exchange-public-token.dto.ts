import { IsNotEmpty, IsString, IsObject } from 'class-validator';

export class ExchangePublicTokenDto {
  @IsNotEmpty()
  @IsString()
  public_token: string;

  @IsObject()
  metadata: {
    institution?: {
      institution_id: string;
      name: string;
    };
    accounts?: Array<{
      id: string;
      name: string;
      type: string;
      subtype: string;
    }>;
    link_session_id?: string;
  };
}
