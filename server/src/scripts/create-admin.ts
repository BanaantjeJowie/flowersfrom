// CLI: create or reset an account.
// Usage (inside the api container):
//   node dist/scripts/create-admin.js <username> <password> [owner|member]
// If the username exists, its password is reset (role is left as is).

import { pool, query } from '../db.js';
import { createAdmin, findByUsername, setPassword } from '../auth.js';

async function main() {
  const [username, password, roleArg] = process.argv.slice(2);
  const role = roleArg === 'member' ? 'member' : 'owner';
  if (!username || !password || password.length < 10) {
    console.error('usage: create-admin <username> <password(min 10 chars)> [owner|member]');
    process.exit(1);
  }
  const existing = await findByUsername(username);
  if (existing) {
    await setPassword(existing.id, password);
    console.log(`password reset for existing admin "${username}"`);
  } else {
    await createAdmin(username, password, role);
    console.log(`created admin "${username}"`);
  }
  await pool.end();
}

main().catch((err) => { console.error(err); process.exit(1); });
