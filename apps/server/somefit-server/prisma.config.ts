import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

config({ path: '.env.development' });

/**
 * # databaseUrl
 * ---
 * - 간단설명: 마이그레이션/스튜디오 명령에서만 필요한 DB 접속 URL
 * - 제약사항 및 특이사항:
 *   - `prisma/config`의 `env()`는 값이 없으면 즉시 throw 한다. 이 설정 파일은
 *     `prisma generate`(postinstall)에서도 읽히므로, DATABASE_URL이 없는 환경에서는
 *     `pnpm install`이 통째로 실패해버린다
 *   - `generate`는 datasource가 필요 없고 `datasource` 자체가 optional이므로,
 *     값이 있을 때만 넘겨서 install이 비밀값에 의존하지 않게 한다
 *   - 값이 없는 채로 `migrate`/`studio`를 돌리면 prisma가 datasource 누락을 알려준다
 */
const databaseUrl = process.env.DATABASE_URL;

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  ...(databaseUrl ? { datasource: { url: databaseUrl } } : {}),
});
