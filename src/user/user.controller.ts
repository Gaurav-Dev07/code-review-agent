import {
  Body,
  Controller,
  Get,
  Logger,
  Param,
  Post,
  Version,
} from '@nestjs/common';
import { UserDto } from './dto/user.dto';
import { UserService } from './providers/user.service';

@Controller('user')
export class UserController {
  private readonly logger = new Logger(UserController.name);
  constructor(private readonly userService: UserService) {}

  @Post()
  @Version('1')
  async saveUser(@Body() user: UserDto) {
    console.log('UserController: saveUser called user', user);
    const { userName } = user;
    // Logic to save user details to the database or perform other actions
    console.log('User details received:', user);

    this.logger.log(`Received user data for username: ${userName}`);
    return this.userService.createUser(user);
  }

  @Get('/:userName/repos')
  @Version('1')
  async getAllRepos(@Param('userName') userName: string) {
    this.logger.log(`Fetching all repos for user: ${userName}`);
    return this.userService.getAllUserRepos(userName);
  }
}
