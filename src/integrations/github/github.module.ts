import { forwardRef, Module } from '@nestjs/common';
import { GithubClientService } from './github-client.service';
import { GithubController } from './controller/github.controller';
import { CodeReviewModule } from 'src/code-analyzer/code-review.module';
import { UserModule } from 'src/user/user.module';

@Module({
  imports: [forwardRef(() => UserModule), forwardRef(() => CodeReviewModule)],
  controllers: [GithubController],
  providers: [GithubClientService],
  exports: [GithubClientService],
})
export class GithubModule {}
