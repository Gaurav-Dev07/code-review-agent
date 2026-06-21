import { AgentIntegratedRepos } from 'src/code-analyzer/entites/agent-integrated-repos';
import { Repository } from '../interfaces';

export const transformGetReposResponse = (
  userRepos: Repository[],
  integratedRepose: AgentIntegratedRepos[],
) => {
  const integratedRepoIds = new Set(
    integratedRepose.map((repo) => repo.repo_id),
  );

  const transformedResponse: Repository[] = userRepos?.map(
    (repo: Repository) => ({
      owner: repo.owner,
      id: repo.id,
      name: repo.name,
      full_name: repo.full_name,
      description: repo.description,
      stargazers_count: repo.stargazers_count,
      forks_count: repo.forks_count,
      language: repo.language,
      private: repo.private,
      updated_at: repo.updated_at,
      isIntegrated: integratedRepoIds.has(repo.name),
    }),
  );

  return transformedResponse;
};
