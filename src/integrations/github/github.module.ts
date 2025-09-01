import { Module } from '@nestjs/common';
import { GithubService } from './github.service';
import { GithubClientService } from './github-client.service';
import { GithubController } from './controller/github.controller';

@Module({
  controllers: [GithubController],
  providers: [GithubService, GithubClientService],
  exports: [GithubService, GithubClientService],
})
export class GithubModule {}
