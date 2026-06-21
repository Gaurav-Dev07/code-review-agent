import { Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export class AuditEntity {
  @Column({ type: 'varchar', length: 255, default: 'user' })
  createdBy: string;

  @CreateDateColumn({ type: 'timestamp' })
  createdTime: Date;

  @Column({ type: 'varchar', length: 255, default: 'user' })
  updatedBy: string;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
