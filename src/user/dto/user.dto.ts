import { IsEmail, IsOptional, IsString } from 'class-validator';

export class UserDto {
  @IsString()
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
}
