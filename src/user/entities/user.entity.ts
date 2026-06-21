import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  OneToMany,
} from 'typeorm';
import { Auth } from './auth.entity';
import { AuditEntity } from 'src/entities/audit.entity';
import { DB_TABLES, SCHEMAS } from 'src/utils/constants/db-constants';
import { AgentIntegratedRepos } from 'src/code-analyzer/entites/agent-integrated-repos';

@Entity({ name: DB_TABLES.user, schema: SCHEMAS.user })
export class User extends AuditEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // owner of the repo
  @Column({ type: 'varchar', length: 255 })
  userName: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name: string;

  // nullable true
  @Column({ type: 'varchar', length: 255, unique: true, nullable: true })
  email: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  company: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  profileUrl: string;

  @OneToOne(() => Auth, (auth) => auth.user)
  auth: Auth;

  // 👇 Add inverse relation here
  @OneToMany(() => AgentIntegratedRepos, (repo) => repo.user)
  agentIntegratedRepos: AgentIntegratedRepos[];
}
