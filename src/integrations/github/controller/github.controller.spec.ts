import { GithubController } from './github.controller';
import { GithubClientService } from '../github-client.service';
import { UserRepository } from 'src/user/repositories/user.repository';
import { AgentIntegratedReposRepository } from 'src/code-analyzer/repositories/agent-integrated-repos.repository';
import { EmailEventsService } from 'src/integrations/email-events/email-events.service';

describe('GithubController', () => {
  let controller: GithubController;
  let githubClientService: { createWebhook: jest.Mock };
  let userRepository: { findUserByUserName: jest.Mock };
  let agentIntegratedReposRepository: { createIntegratedRepo: jest.Mock };
  let emailEventsService: { publishWebhookRegisteredEvent: jest.Mock };

  beforeEach(() => {
    githubClientService = {
      createWebhook: jest.fn().mockResolvedValue(undefined),
    };
    userRepository = {
      findUserByUserName: jest.fn(),
    };
    agentIntegratedReposRepository = {
      createIntegratedRepo: jest.fn().mockResolvedValue(undefined),
    };
    emailEventsService = {
      publishWebhookRegisteredEvent: jest.fn().mockResolvedValue(undefined),
    };

    controller = new GithubController(
      githubClientService as unknown as GithubClientService,
      userRepository as unknown as UserRepository,
      agentIntegratedReposRepository as unknown as AgentIntegratedReposRepository,
      emailEventsService as unknown as EmailEventsService,
    );
  });

  it('publishes a webhook.registered event when the user has an email', async () => {
    userRepository.findUserByUserName.mockResolvedValue({
      id: 'user-1',
      email: 'dev@example.com',
    });

    await expect(
      controller.createWebhook({
        owner: 'octo',
        repo: 'repo',
        token: '12345678901234567890',
        webhookUrl: 'https://example.com/webhook',
      }),
    ).resolves.toEqual({
      message: 'Webhook created and repository registered successfully',
    });

    expect(emailEventsService.publishWebhookRegisteredEvent).toHaveBeenCalledWith(
      {
        recipientEmail: 'dev@example.com',
        owner: 'octo',
        repo: 'repo',
        webhookUrl: 'https://example.com/webhook',
        userId: 'user-1',
      },
    );
  });

  it('does not publish an event when the user has no email address', async () => {
    userRepository.findUserByUserName.mockResolvedValue({
      id: 'user-1',
      email: null,
    });

    await controller.createWebhook({
      owner: 'octo',
      repo: 'repo',
      token: '12345678901234567890',
      webhookUrl: 'https://example.com/webhook',
    });

    expect(emailEventsService.publishWebhookRegisteredEvent).not.toHaveBeenCalled();
  });

  it('still succeeds when event publishing fails', async () => {
    userRepository.findUserByUserName.mockResolvedValue({
      id: 'user-1',
      email: 'dev@example.com',
    });
    emailEventsService.publishWebhookRegisteredEvent.mockRejectedValue(
      new Error('SQS unavailable'),
    );

    await expect(
      controller.createWebhook({
        owner: 'octo',
        repo: 'repo',
        token: '12345678901234567890',
        webhookUrl: 'https://example.com/webhook',
      }),
    ).resolves.toEqual({
      message: 'Webhook created and repository registered successfully',
    });
  });
});
