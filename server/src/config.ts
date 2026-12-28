import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(3),
  SESSION_SECRET: z.string().min(16),
  COOKIE_SECURE: z.enum(['true', 'false']).default('false'),
  PUBLIC_BASE_URL: z.string().url().default('http://localhost:3300'),
  ADMIN_SETUP_TOKEN: z.string().optional(),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration:');
  for (const issue of parsed.error.issues) {
    console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const config = {
  ...parsed.data,
  cookieSecure: parsed.data.COOKIE_SECURE === 'true',
};
