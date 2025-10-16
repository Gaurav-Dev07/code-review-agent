import { User } from 'src/user/entities/user.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
// adjust the path to your User entity

@Entity({ name: 'agent_integrated_repos', schema: 'agent' })
export class AgentIntegratedRepos {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  repo_id: string;

  @ManyToOne(() => User, (user) => user.agentIntegratedRepos, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;
}

