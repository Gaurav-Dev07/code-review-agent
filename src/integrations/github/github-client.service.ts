import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { IPullRequestFile } from '../../utils/interfaces';
import { GITHUB_API_URLS } from '../../utils/constants';
import * as querystring from 'querystring';
import { decrypt } from '../../utils/helpers/helper';

@Injectable()
export class GithubClientService {
  private readonly logger: Logger = new Logger(GithubClientService.name);
  constructor() {}
  private readonly github = axios.create({
    baseURL: GITHUB_API_URLS.BASE_URL,
    headers: {
      // Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github.v3+json',
      'Content-Type': 'application/json',
    },
  });

  /**
   *
   * @param owner name of the repo owner
   * @param repo name of the repo
   * @param prNumber pull request number
   * @returns the array of github files which has code differences
   */
  async getPullRequestFiles(
    owner: string,
    repo: string,
    prNumber: number,
  ): Promise<IPullRequestFile[]> {
    try {
      this.logger.log(
        `calling the github api to get pr files for owner: ${owner}, repo: ${repo} and prNumber: ${prNumber}`,
      );
      const res = await this.github.get<IPullRequestFile[]>(
        `/repos/${owner}/${repo}/pulls/${prNumber}/files`,
      );
      return res.data;
    } catch (error) {
      this.logger.error(`Error while calling the github API: error: ${error}`);
      throw error;
    }
  }

  async createReviewComment(
    owner: string,
    repo: string,
    pullNumber: number,
    body: string,
    path: string,
    position: number,
    commitId: string, // Optional: if you want to target a specific commit
  ) {
    try {
      this.logger.log(
        `Posting review comment to PR #${pullNumber} on ${owner}/${repo} at ${path} (position ${position})`,
      );
      const res = await this.github.post(
        `/repos/${owner}/${repo}/pulls/${pullNumber}/comments`,
        {
          body,
          commit_id: commitId, // Optional: set if you want to target a specific commit
          path,
          position,
        },
      );
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      return res.data;
    } catch (error) {
      this.logger.error(`Error posting review comment: ${error}`);
      throw error;
    }
  }

  async exchangeCodeForToken(code: string): Promise<string> {
    const client_id = process.env.GITHUB_OAUTH_CLIENT_ID;
    const client_secret = process.env.GITHUB_OAUTH_CLIENT_SECRET;
    if (!client_id || !client_secret) {
      const log = `GitHub client ID/secret not configured`;
      this.logger.error(log);
      throw new Error(log);
    }
    try {
      this.logger.log(`Exchanging code for token with client_id: ${client_id}`);
      const response = await axios.post(GITHUB_API_URLS.ACCESS_TOKEN_URL, {
        client_id,
        client_secret,
        code,
      });
      const parsed = querystring.parse(response?.data as string);
      const accessToken = parsed.access_token as string;
      if (!accessToken) {
        this.logger.error('Access token not found in response');
        throw new Error('Access token not found in response');
      }
      return accessToken;
    } catch (error) {
      this.logger.error(`Error exchanging code for token: ${error}`);
      throw error;
    }
  }

  // TODO: check if the webhook already exists before creating a new one
  async createWebhook(
    owner: string,
    repo: string,
    accessToken: string,
    webhookUrl: string,
  ) {
    const url = `/repos/${owner}/${repo}/hooks`;

    const body = {
      name: 'web',
      active: true,
      events: ['pull_request', 'push'],
      config: {
        url: webhookUrl,
        content_type: 'json',
        secret: process.env.GITHUB_WEBHOOK_SECRET,
        insecure_ssl: '0',
      },
    };

    try {
      await this.github.post(url, body, {
        headers: {
          Authorization: `token ${accessToken}`,
          Accept: 'application/vnd.github+json',
        },
      });
      this.logger.log(
        `Webhook created for ${owner}/${repo} at ${webhookUrl} with secret ${process.env.GITHUB_WEBHOOK_SECRET}`,
      );
      return { message: 'Webhook created successfully' };
    } catch (error) {
      this.logger.error(
        `Error creating webhook for ${owner}/${repo}: ${error}`,
      );
      throw error;
    }
  }

  async getAllUserRepos(accessToken: string): Promise<unknown[]> {
    const decryptedToken = decrypt(accessToken);
    try {
      const res = await this.github.get<unknown[]>('/user/repos', {
        headers: {
          Authorization: `token ${decryptedToken}`,
        },
      });
      return res.data;
    } catch (error) {
      this.logger.error(`Error fetching user repositories: ${error}`);
      throw error;
    }
  }
}
