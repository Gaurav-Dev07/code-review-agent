import { BadRequestException } from '@nestjs/common';
import { PullRequestEvent } from '@octokit/webhooks-types';
import { createHmac } from 'crypto';
import { Request } from 'express';
import { GithubCodeReviewController } from './code-review.controller';
import { CodeRevieService } from '../providers/code-review.service';

type RawBodyRequest = Request & { rawBody?: Buffer };

describe('GithubCodeReviewController', () => {
  let controller: GithubCodeReviewController;
  let codeReviewService: { reviewPullRequestCode: jest.Mock };
  const previousWebhookSecret = process.env.GITHUB_WEBHOOK_SECRET;

  beforeEach(() => {
    process.env.GITHUB_WEBHOOK_SECRET = 'test-webhook-secret';
    codeReviewService = {
      reviewPullRequestCode: jest.fn().mockResolvedValue(undefined),
    };
    controller = new GithubCodeReviewController(
      codeReviewService as unknown as CodeRevieService,
    );
  });

  afterAll(() => {
    process.env.GITHUB_WEBHOOK_SECRET = previousWebhookSecret;
  });

  it('processes a pull request webhook with a valid signature', async () => {
    const payload = {
      action: 'opened',
      pull_request: { number: 1 },
    } as PullRequestEvent;
    const request = createSignedRequest(payload);

    await controller.reviewPullRequest(payload, request);

    expect(codeReviewService.reviewPullRequestCode).toHaveBeenCalledWith(
      payload,
    );
  });

  it('rejects a webhook with an invalid signature', async () => {
    const payload = {
      action: 'opened',
      pull_request: { number: 1 },
    } as PullRequestEvent;
    const rawBody = Buffer.from(JSON.stringify(payload));
    const request = {
      rawBody,
      headers: {
        'x-hub-signature-256': 'sha256=invalid',
      },
    } as unknown as RawBodyRequest;

    await expect(controller.reviewPullRequest(payload, request)).rejects.toThrow(
      BadRequestException,
    );
    expect(codeReviewService.reviewPullRequestCode).not.toHaveBeenCalled();
  });

  it('rejects a webhook without the raw request body', async () => {
    const payload = {
      action: 'opened',
      pull_request: { number: 1 },
    } as PullRequestEvent;
    const request = {
      headers: {
        'x-hub-signature-256': signPayload(payload),
      },
    } as unknown as RawBodyRequest;

    await expect(controller.reviewPullRequest(payload, request)).rejects.toThrow(
      BadRequestException,
    );
    expect(codeReviewService.reviewPullRequestCode).not.toHaveBeenCalled();
  });

  it('accepts a signed GitHub ping without starting code review', async () => {
    const payload = {
      zen: 'Keep it logically awesome.',
    } as unknown as PullRequestEvent;
    const request = createSignedRequest(payload);

    const response = await controller.reviewPullRequest(payload, request);

    expect(response).toBeDefined();
    expect(codeReviewService.reviewPullRequestCode).not.toHaveBeenCalled();
  });

  function createSignedRequest(payload: PullRequestEvent) {
    const rawBody = Buffer.from(JSON.stringify(payload));

    return {
      rawBody,
      headers: {
        'x-hub-signature-256': signRawBody(rawBody),
      },
    } as unknown as RawBodyRequest;
  }

  function signPayload(payload: PullRequestEvent) {
    return signRawBody(Buffer.from(JSON.stringify(payload)));
  }

  function signRawBody(rawBody: Buffer) {
    return `sha256=${createHmac(
      'sha256',
      process.env.GITHUB_WEBHOOK_SECRET as string,
    )
      .update(rawBody)
      .digest('hex')}`;
  }
});
