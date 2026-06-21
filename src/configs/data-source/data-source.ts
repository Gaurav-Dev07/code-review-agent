import { DataSource } from 'typeorm';
import { SnakeNamingStrategy } from './naming-strategy';
import * as dotenv from 'dotenv';
import { User } from 'src/user/entities/user.entity';
import { Auth } from 'src/user/entities/auth.entity';
import { AgentIntegratedRepos } from 'src/code-analyzer/entites/agent-integrated-repos';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
  username: process.env.DB_USERNAME || 'test',
  password: process.env.DB_PASSWORD || 'test',
  database: process.env.DB_NAME || 'test',
  synchronize: true,
  entities: [User, Auth, AgentIntegratedRepos],
  // logging: true,
  namingStrategy: new SnakeNamingStrategy(),
});
