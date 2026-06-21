import { IsString, IsUrl, Length } from 'class-validator';

export class CreateWebhookDTO {
  @IsString()
  @Length(1, 50)
  owner: string;

  @IsString()
  @Length(1, 100)
  repo: string;

  @IsString()
  @Length(20, 255)
  token: string;

  @IsUrl()
  webhookUrl: string;
}
