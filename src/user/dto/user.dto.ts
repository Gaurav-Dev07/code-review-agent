import {
  IsDefined,
  IsEmail,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';

export class UserDto {
  @IsString()
  @IsDefined()
  @MinLength(3)
  userName: string;

  @IsOptional()
  name?: string;

  @IsEmail()
  @IsOptional()
  email: string;

  @IsString()
  profileUrl?: string;

  @IsString()
  company?: string;

  @IsString()
  @IsDefined()
  accessToken: string;
}
