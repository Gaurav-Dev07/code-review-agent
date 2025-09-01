import { Body, Controller, Logger, Post, Req, Version } from '@nestjs/common';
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
  async reviewPullRequest(@Body() payload: PullRequestEvent) {
    const { WEB_HOOK_REGISTERED_PING } = SUCCESS_RESPONSE;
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
}
