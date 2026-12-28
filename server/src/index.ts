import express from 'express';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import cookieParser from 'cookie-parser';
import { config } from './config.js';
import { pool } from './db.js';
import { runMigrations } from './migrate.js';
import { seedCatalog } from './catalog.js';
import { countAdmins } from './auth.js';
import { api } from './routes.js';

async function main() {
  await runMigrations();
  await seedCatalog();
  const admins = await countAdmins();
  if (admins === 0) {
    console.log('No administrator exists yet. Create the first one via POST /api/auth/setup');
    console.log('(requires ADMIN_SETUP_TOKEN to be set in the environment).');
  }

  const app = express();
  app.set('trust proxy', 1); // behind nginx / cloudflare tunnel
  app.disable('x-powered-by');

  // basic security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'same-origin');
    next();
  });

  app.use(express.json({ limit: '512kb' }));
  app.use(cookieParser());

  const PgStore = connectPgSimple(session);
  app.use(session({
    name: 'ffsid',
    store: new PgStore({ pool, tableName: 'sessions', createTableIfMissing: true }),
    secret: config.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.cookieSecure,
      maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days persistent session
    },
  }));

  app.use('/api', api);

  // 404 + error handling
  app.use((_req, res) => { res.status(404).json({ error: 'not found' }); });
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('unhandled error:', err);
    res.status(500).json({ error: 'internal server error' });
  });

  const server = app.listen(config.PORT, () => {
    console.log(`flowersfrom api listening on :${config.PORT}`);
  });

  const shutdown = () => {
    server.close(() => { pool.end().finally(() => process.exit(0)); });
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error('failed to start:', err);
  process.exit(1);
});
