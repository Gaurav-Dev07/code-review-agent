import { SQSClient } from '@aws-sdk/client-sqs';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EmailEventsService } from './email-events.service';
import { EMAIL_EVENTS_SQS_CLIENT } from './email-events.constants';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: EMAIL_EVENTS_SQS_CLIENT,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const region = configService.get<string>('AWS_REGION') ?? 'us-east-1';
        const accessKeyId = configService.get<string>('AWS_ACCESS_KEY_ID');
        const secretAccessKey = configService.get<string>(
          'AWS_SECRET_ACCESS_KEY',
        );

        if (accessKeyId && secretAccessKey) {
          return new SQSClient({
            region,
            credentials: {
              accessKeyId,
              secretAccessKey,
            },
          });
        }

        return new SQSClient({ region });
      },
    },
    EmailEventsService,
  ],
  exports: [EmailEventsService],
})
export class EmailEventsModule {}
