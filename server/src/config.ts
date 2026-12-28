import { z } from 'zod';

const schema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(3),
  SESSION_SECRET: z.string().min(16),
  // 'auto' → the session cookie gets the Secure flag whenever the request arrived
  // over HTTPS (X-Forwarded-Proto from nginx / Cloudflare Tunnel), and stays usable
  // on plain-HTTP LAN access.
  COOKIE_SECURE: z.enum(['true', 'false', 'auto']).default('auto'),
  PUBLIC_BASE_URL: z.string().url().default('https://flowersfrom.banaantjejowie.com'),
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
  cookieSecure: (parsed.data.COOKIE_SECURE === 'true' ? true : parsed.data.COOKIE_SECURE === 'false' ? false : 'auto') as boolean | 'auto',
};
