import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { Auth } from '../entities/auth.entity';
import { GithubClientService } from 'src/integrations/github/github-client.service';

@Injectable()
export class UserRepository extends Repository<User> {
  constructor(private readonly dataSource: DataSource) {
    super(User, dataSource.createEntityManager());
  }

  /**
   * Save user and auth data in a single transaction
   */
  async createUserWithAuth(
    userData: Partial<User>,
    authData: Partial<Auth>,
  ): Promise<User> {
    return this.dataSource.transaction(async (manager) => {
      // Step 1: Save the User
      const user = manager.create(User, userData);
      await manager.save(User, user);

      // Step 2: Save Auth linked to the user
      const auth = manager.create(Auth, { ...authData, user });
      await manager.save(Auth, auth);

      // Attach auth relation before returning
      user.auth = auth;
      return user;
    });
  }

  async findUserByUserName(userName: string): Promise<User | null> {
    return this.findOne({ where: { userName }, relations: ['auth'] });
  }

  async getAllUserRepos(accessToken: string) {
    // call all repos from github
    return [];
  }

  // async getIntegratedUserRepos(userId: string) {
  //   const user = await this.findOne({
  //     where: { id: userId },
  //     relations: ['agent_integrated_repos'],
  //   });
  //   return [];
  // }
  // need to save user repos somewhere, then only we can fetch user repos data.
}
