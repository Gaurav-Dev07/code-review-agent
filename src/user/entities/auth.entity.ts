import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { AuthStatus } from 'src/utils/enums/enums';
import { AuditEntity } from 'src/entities/audit.entity';
import { DB_TABLES, SCHEMAS } from 'src/utils/constants/db-constants';

@Entity({ name: DB_TABLES.auth, schema: SCHEMAS.user })
export class Auth extends AuditEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @OneToOne(() => User, (user) => user.auth, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'text' })
  access_token: string;

  @Column({ type: 'enum', enum: AuthStatus, default: AuthStatus.ACTIVE })
  status: AuthStatus;
}
