import { Controller, Post, Version } from '@nestjs/common';
import { UserDto } from './dto/user.dto';

@Controller('user')
export class UserController {
  @Post()
  @Version('1')
  saveUser(user: UserDto) {
    const { userName, name, email, profileUrl } = user;
    // Logic to save user details to the database or perform other actions
    console.log('User details received:', {
      userName,
      name,
      email,
      profileUrl,
    });
  }
}
