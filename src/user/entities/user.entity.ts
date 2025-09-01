import { Entity, PrimaryGeneratedColumn, Column, OneToOne } from 'typeorm';
import { Auth } from './auth.entity';
import { AuditEntity } from 'src/entities/audit.entity';

@Entity('users')
export class User extends AuditEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  userName: string;

  @Column({ type: 'varchar', length: 255, unique: true, nullable: true })
  email: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  company: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  profileUrl: string;

  @OneToOne(() => Auth, (auth) => auth.user)
  auth: Auth;
}
