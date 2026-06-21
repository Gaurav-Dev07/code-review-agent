import { Injectable, Logger } from '@nestjs/common';
import { UserRepository } from '../repositories/user.repository';
import { UserDto } from '../dto/user.dto';
import { decrypt, encrypt } from 'src/utils/helpers/helper';
import { GithubClientService } from 'src/integrations/github/github-client.service';
import { AgentIntegratedReposRepository } from 'src/code-analyzer/repositories/agent-integrated-repos.repository';
import { transformGetReposResponse } from 'src/utils/transformers/response-transformers';
import { Repository } from 'src/utils';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    private readonly userRepository: UserRepository,
    private readonly githubClientService: GithubClientService,
    private readonly agentIntegratedReposRepository: AgentIntegratedReposRepository,
  ) {}

  /**
   * Creates a new user along with associated auth data.
   *
   * @param user - The user DTO containing user details and access token.
   * @returns The created user with encrypted access token.
   */
  async createUser(user: UserDto) {
    this.logger.log('Starting user creation process');

    try {
      const { userName, name, email, profileUrl, company, accessToken } = user;

      // Encrypt the access token before persisting
      const encryptedToken = encrypt(accessToken);
      this.logger.debug(
        `Access token successfully encrypted for user: ${email}`,
      );

      // if user already exists, update the token
      const existingUser =
        await this.userRepository.findUserByUserName(userName);

      if (existingUser) {
        this.logger.log(
          `User with username ${userName} already exists. Updating access token.`,
        );

        existingUser.name = name ?? existingUser.name;
        existingUser.email = email ?? existingUser.email;
        existingUser.profileUrl = profileUrl ?? existingUser.profileUrl;
        existingUser.company = company ?? existingUser.company;

        // Save the encrypted token on the related Auth entity.
        // Use the actual encryptedToken variable (not the string literal)
        existingUser.auth.access_token = encryptedToken;

        await this.userRepository.save(existingUser);

        // Persist the updated auth record explicitly to ensure the token is saved.
        await this.userRepository.manager.save(existingUser.auth);

        this.logger.log(`Updated access token for user ${userName}`);
        return existingUser;
      }

      // Persist user and auth details in a transaction
      const createdUser = await this.userRepository.createUserWithAuth(
        {
          userName,
          name,
          email,
          profileUrl,
          company,
        },
        {
          access_token: encryptedToken,
        },
      );

      this.logger.log(`User created successfully with ID: ${createdUser.id}`);
      return createdUser;
    } catch (error) {
      this.logger.error('Error occurred while creating user', error);
      throw error;
    }
  }

  async getAllUserRepos(userName: string) {
    const userData = await this.userRepository.findUserByUserName(userName);
    console.log('userData', userData);
    if (!userData) {
      throw new Error(`User with username ${userName} not found`);
    }
    this.logger.log(`Fetching all repos for user: ${userName}`);

    const userRepos = await this.githubClientService.getAllUserRepos(
      userData?.auth?.access_token,
    );

    const integratedRepos =
      await this.agentIntegratedReposRepository.findByUser(userData.id);

    return transformGetReposResponse(
      userRepos as Repository[],
      integratedRepos,
    );
  }
}
