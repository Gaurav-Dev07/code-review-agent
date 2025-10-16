import { Controller, Post, Body, Logger, Inject, forwardRef } from '@nestjs/common';
import { GithubClientService } from '../github-client.service';
import { GITHUB_CONTROLLER_ROUTES } from 'src/utils';
import { CreateWebhookDTO } from '../dtos/create-webhook.dto';
import { UserRepository } from 'src/user/repositories/user.repository';
import { AgentIntegratedReposRepository } from 'src/code-analyzer/repositories/agent-integrated-repos.repository';

const { exchangeCode, createWebhook } = GITHUB_CONTROLLER_ROUTES;

@Controller('github')
export class GithubController {
  private readonly logger = new Logger(GithubController.name);
  constructor(
    private readonly githubClientService: GithubClientService,
    private readonly userRepository: UserRepository,
    // @Inject(forwardRef(() => AgentIntegratedReposRepository))
    private readonly agentIntegratedReposRepository: AgentIntegratedReposRepository,
  ) {}

  /**
   * @param code The OAuth code received from GitHub after user authorization
   * This endpoint exchanges the OAuth code for an access token.
   * It should be called after the user has authorized the application.
   * The client_id and client_secret should be stored in environment variables.
   * @returns IGithubOAuthResponse
   */
  @Post(exchangeCode)
  async exchangeCodeForToken(@Body() payload: { code: string }) {
    console.log('Exchanging code for token:', payload.code);
    return this.githubClientService.exchangeCodeForToken(payload.code);
  }
  /**
   * @param body Contains owner, repo, and token for creating a webhook
   * This endpoint creates a webhook for the specified repository for code review.
   * The webhook URL should be stored in an environment variable.
   */
  @Post(createWebhook)
  async createWebhook(@Body() body: CreateWebhookDTO) {
    const { owner, repo, token, webhookUrl } = body;
    try {
      await this.githubClientService.createWebhook(
        owner,
        repo,
        token,
        webhookUrl,
      );
      this.logger.log(
        `Webhook created successfully for ${body.owner}/${body.repo}`,
      );
      // move the user save process in a different function
      // if error comes from any function it should be handled there only, and we should undo the repo webhook creation
      // and should not affect the other process
      const user = await this.userRepository.findUserByUserName(owner);
      if (!user) {
        throw new Error(`User with username ${owner} not found`);
      }
      await this.agentIntegratedReposRepository.createIntegratedRepo(
        user.id,
        repo,
      );
      this.logger.log(
        `Repository ${repo} registered successfully for user ${owner}`,
      );
      return {
        message: 'Webhook created and repository registered successfully',
      };
    } catch (error) {
      console.error('Error creating webhook:', error);
      throw error;
    }
  }
}
