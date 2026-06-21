import {
  BadRequestException,
  Body,
  Controller,
  Logger,
  Post,
  Req,
  Version,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { Request } from 'express';
import {
  CODE_REVIEW_CONTROLLER_BASE_ROUTE,
  GITHUB_CODE_REVIEW_ROUTE,
} from '../../utils/constants';
import { CodeRevieService } from '../providers/code-review.service';
import { PullRequestEvent } from '@octokit/webhooks-types';
import { ApiResponse } from 'src/utils/api-responses/api-response';
import { SUCCESS_RESPONSE } from 'src/utils/constants/app-response';

@Controller(CODE_REVIEW_CONTROLLER_BASE_ROUTE)
export class GithubCodeReviewController {
  private readonly logger: Logger = new Logger(GithubCodeReviewController.name);
  constructor(private readonly codeReviewService: CodeRevieService) {}
  @Post(GITHUB_CODE_REVIEW_ROUTE)
  @Version('1')
  async reviewPullRequest(
    @Body() payload: PullRequestEvent,
    @Req() request: Request & { rawBody?: Buffer },
  ) {
    this.validateGithubWebhookSignature(request);

    const { WEB_HOOK_REGISTERED_PING } = SUCCESS_RESPONSE;
    console.log('Received payload:', payload);
    if (payload && Object.prototype.hasOwnProperty.call(payload, 'zen')) {
      this.logger.log('Received a ping event, skipping code review.');
      return new ApiResponse(
        WEB_HOOK_REGISTERED_PING.status,
        WEB_HOOK_REGISTERED_PING.message,
        null,
        WEB_HOOK_REGISTERED_PING.httpStatusCode,
      );
    }
    await this.codeReviewService.reviewPullRequestCode(payload);

    return;
  }

  private validateGithubWebhookSignature(
    request: Request & { rawBody?: Buffer },
  ) {
    const webhookSecret = process.env.GITHUB_WEBHOOK_SECRET;
    const signature = this.getHeaderValue(
      request.headers['x-hub-signature-256'],
    );

    if (!webhookSecret || !signature || !request.rawBody) {
      throw new BadRequestException('Invalid GitHub webhook signature');
    }

    const expectedSignature = `sha256=${createHmac('sha256', webhookSecret)
      .update(request.rawBody)
      .digest('hex')}`;

    const signatureBuffer = Buffer.from(signature);
    const expectedSignatureBuffer = Buffer.from(expectedSignature);

    if (
      signatureBuffer.length !== expectedSignatureBuffer.length ||
      !timingSafeEqual(signatureBuffer, expectedSignatureBuffer)
    ) {
      throw new BadRequestException('Invalid GitHub webhook signature');
    }
  }

  private getHeaderValue(header: string | string[] | undefined) {
    return Array.isArray(header) ? header[0] : header;
  }
}
