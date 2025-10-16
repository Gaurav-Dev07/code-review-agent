import { forwardRef, Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './providers/user.service';
import { UserRepository } from './repositories/user.repository';
import { GithubModule } from 'src/integrations/github/github.module';
import { AgentIntegratedRepos } from 'src/code-analyzer/entites/agent-integrated-repos';
import { CodeReviewModule } from 'src/code-analyzer/code-review.module';

@Module({
  imports: [forwardRef(() => GithubModule), forwardRef(() => CodeReviewModule)],  
  controllers: [UserController],
  providers: [UserService, UserRepository],
  exports: [UserRepository],
})
export class UserModule {}
