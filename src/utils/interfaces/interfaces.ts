import { AgentIntegratedRepos } from 'src/code-analyzer/entites/agent-integrated-repos';

export interface IPullRequestFile {
  sha: string;
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  changes: number;
  blob_url: string;
  raw_url: string;
  contents_url: string;
  patch: string;
}

export interface ICodeReviewResponse {
  comments: ICodeReviewComment[]; // Array of comments for the code review
}
export interface ICodeReviewComment {
  file: string; // The file path in the code diff
  comment: string; // The review comment
  lineNo: number;
  position?: number; // Optional: if you want to target a specific position in the diff
}

export interface IGithubOAuthResponse {
  access_token: string;
  token_type: string;
  scope: string;
}

export interface Repository {
  owner: {
    login: string;
    id: number;
  };
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  private: boolean;
  updated_at: string;
  isIntegrated?: boolean; // Optional field to indicate if the repo is integrated
}

export interface AgentIntegratedRepose {
  id: number;
  repo_id: string;
}
