import { forwardRef, Module } from '@nestjs/common';
import { GithubCodeReviewController } from './controller/code-review.controller';
import { CodeRevieService } from './providers/code-review.service';
import { GithubModule } from 'src/integrations/github/github.module';
import { PromptModule } from 'src/prompt/prompt.module';
import { OpenAPIModule } from 'src/integrations/open-api/open-api.module';
import { AgentIntegratedReposRepository } from './repositories/agent-integrated-repos.repository';

@Module({
  imports: [forwardRef(() => GithubModule), PromptModule, OpenAPIModule],
  providers: [CodeRevieService, AgentIntegratedReposRepository],
  controllers: [GithubCodeReviewController],
  exports: [AgentIntegratedReposRepository],
})
export class CodeReviewModule {}
