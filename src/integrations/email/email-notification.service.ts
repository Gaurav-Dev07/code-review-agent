import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class EmailNotificationService {
  private readonly logger = new Logger(EmailNotificationService.name);
  private readonly httpClient: AxiosInstance;

  constructor(private readonly configService: ConfigService) {
    this.httpClient = axios.create({
      timeout: 10000,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });
  }

  async sendWebhookRegisteredEmail(params: {
    to: string;
    owner: string;
    repo: string;
    webhookUrl: string;
  }): Promise<boolean> {
    const sendApiUrl = this.configService.get<string>(
      'EMAIL_SERVICE_SEND_API_URL',
    );
    const from = this.configService.get<string>('EMAIL_SERVICE_FROM');

    if (!sendApiUrl) {
      this.logger.warn(
        'Skipping webhook registration email because EMAIL_SERVICE_SEND_API_URL is not configured',
      );
      return false;
    }

    if (!from) {
      this.logger.warn(
        'Skipping webhook registration email because EMAIL_SERVICE_FROM is not configured',
      );
      return false;
    }

    const { owner, repo, to, webhookUrl } = params;

    try {
      await this.httpClient.post(sendApiUrl, {
        to: [to],
        from,
        subject: `Webhook registered for ${owner}/${repo}`,
        template: this.buildWebhookRegisteredTemplate({
          owner,
          repo,
          webhookUrl,
        }),
      });

      this.logger.log(
        `Webhook registration email sent to ${to} for ${owner}/${repo}`,
      );
      return true;
    } catch (error) {
      this.logger.warn(
        `Failed to send webhook registration email for ${owner}/${repo}: ${error}`,
      );
      return false;
    }
  }

  private buildWebhookRegisteredTemplate(params: {
    owner: string;
    repo: string;
    webhookUrl: string;
  }): string {
    const { repo } = params;

    return `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <style>
        body {
            margin: 0;
            padding: 0;
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #0f172a;
            color: #ffffff;
        }
        .container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #1e293b;
            border-radius: 12px;
            overflow: hidden;
            border: 1px solid #334155;
        }
        .header {
            padding: 30px;
            text-align: left;
            background: linear-gradient(90deg, #1e293b 0%, #334155 100%);
        }
        .logo-box {
            display: inline-block;
            background: #8b5cf6;
            padding: 8px;
            border-radius: 8px;
            margin-right: 10px;
            vertical-align: middle;
        }
        .brand-name {
            font-size: 24px;
            font-weight: bold;
            color: #d8b4fe;
            vertical-align: middle;
        }
        .content {
            padding: 40px 30px;
            text-align: center;
        }
        .welcome-text {
            color: #94a3b8;
            font-size: 16px;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-bottom: 10px;
        }
        h1 {
            font-size: 28px;
            margin: 10px 0 20px 0;
            color: #f8fafc;
        }
        .repo-badge {
            display: inline-block;
            background-color: #312e81;
            color: #c4b5fd;
            padding: 6px 16px;
            border-radius: 20px;
            font-family: monospace;
            font-size: 18px;
            margin: 10px 0;
            border: 1px solid #4338ca;
        }
        p {
            line-height: 1.6;
            color: #cbd5e1;
            font-size: 16px;
        }
        .footer {
            padding: 20px;
            text-align: center;
            font-size: 12px;
            color: #64748b;
            border-top: 1px solid #334155;
        }
        .btn {
            display: inline-block;
            margin-top: 25px;
            padding: 12px 24px;
            background-color: #8b5cf6;
            color: #ffffff;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo-box">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
            </div>
            <span class="brand-name">CodeReview AI</span>
        </div>
        
        <div class="content">
            <div class="welcome-text">Welcome aboard</div>
            <h1>Subscription Confirmed</h1>
            <p>Thank you for subscribing your repository to the <strong>Code Review Assistant</strong>. We are excited to help you maintain high-quality code standards.</p>
            
            <div class="repo-badge">
                ${repo}
            </div>
            
            <p style="margin-top: 20px;">Our intelligent agent will now begin analyzing your codebase to provide valuable insights and automated pull request feedback.</p>
            
            <a href="https://review-agent-ui.vercel.app/" class="btn">View Dashboard</a>
        </div>
        
        <div class="footer">
            &copy; 2026 CodeReview AI. All rights reserved.<br>
            Automating excellence, one commit at a time.
        </div>
    </div>
</body>
</html>`;
  }
}
