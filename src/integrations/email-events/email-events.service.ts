import { SendMessageCommand, SQSClient } from '@aws-sdk/client-sqs';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import {
  EMAIL_EVENTS_SQS_CLIENT,
  WebhookRegisteredEmailEvent,
} from './email-events.constants';

@Injectable()
export class EmailEventsService {
  private readonly logger = new Logger(EmailEventsService.name);

  constructor(
    private readonly configService: ConfigService,
    @Inject(EMAIL_EVENTS_SQS_CLIENT) private readonly sqsClient: SQSClient,
  ) {}

  async publishWebhookRegisteredEvent(params: {
    recipientEmail: string;
    owner: string;
    repo: string;
    webhookUrl: string;
    userId: string;
  }): Promise<void> {
    const queueUrl = this.configService.get<string>('EMAIL_EVENTS_QUEUE_URL');

    if (!queueUrl) {
      this.logger.warn(
        'Skipping webhook registered event because EMAIL_EVENTS_QUEUE_URL is not configured',
      );
      return;
    }

    const event: WebhookRegisteredEmailEvent = {
      version: 1,
      eventType: 'webhook.registered',
      eventId: randomUUID(),
      occurredAt: new Date().toISOString(),
      recipientEmail: params.recipientEmail,
      owner: params.owner,
      repo: params.repo,
      webhookUrl: params.webhookUrl,
      userId: params.userId,
    };

    await this.sqsClient.send(
      new SendMessageCommand({
        QueueUrl: queueUrl,
        MessageBody: JSON.stringify(event),
      }),
    );

    this.logger.log(
      `Published webhook.registered event ${event.eventId} for ${params.owner}/${params.repo}`,
    );
  }
}
