export const EMAIL_EVENTS_SQS_CLIENT = Symbol('EMAIL_EVENTS_SQS_CLIENT');

export interface WebhookRegisteredEmailEvent {
  version: 1;
  eventType: 'webhook.registered';
  eventId: string;
  occurredAt: string;
  recipientEmail: string;
  owner: string;
  repo: string;
  webhookUrl: string;
  userId: string;
}
