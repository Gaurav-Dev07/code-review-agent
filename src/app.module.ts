import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { CodeReviewModule } from './code-analyzer/code-review.module';
import { OctokitModule } from 'nestjs-octokit';
import { GithubModule } from './integrations/github/github.module';
import { UserModule } from './user/user.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppDataSource } from './configs/data-source/data-source';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      ...AppDataSource.options,
      autoLoadEntities: true,
    }),
    OctokitModule.forRoot({
      isGlobal: true, // Makes OctokitService available globally
      octokitOptions: {
        auth: process.env.GITHUB_TOKEN, // Replace with your actual GitHub token
      },
    }),
    CodeReviewModule,
    GithubModule,
    UserModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
