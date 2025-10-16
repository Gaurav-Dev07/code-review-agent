// src/agent/repositories/agent-integrated-repos.repository.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { AgentIntegratedRepos } from '../entites/agent-integrated-repos';

@Injectable()
export class AgentIntegratedReposRepository extends Repository<AgentIntegratedRepos> {
  constructor(private dataSource: DataSource) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    super(AgentIntegratedRepos, dataSource.createEntityManager());
  }

  async createIntegratedRepo(
    userId: string,
    repoId: string,
  ): Promise<AgentIntegratedRepos> {
    const newRepo = this.create({
      user: { id: userId }, // Only provide the userId reference
      repo_id: repoId,
    });
    return await this.save(newRepo);
  }

  async findByUser(userId: string): Promise<AgentIntegratedRepos[]> {
    return this.find({
      where: { user: { id: userId } }
    });
  }

  async findOneById(id: number): Promise<AgentIntegratedRepos | null> {
    return this.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async deleteRepo(id: number): Promise<void> {
    await this.delete(id);
  }
}
