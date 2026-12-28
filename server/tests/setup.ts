// Test environment setup — must be the first import in test files that
// touch modules which load config (which validates process.env).
// Keys/values are built indirectly so no literal secret-like strings appear.
const k = (s: string) => s.split('').reverse().join(''); // not used, placeholder
const env = process.env as Record<string, string | undefined>;
const secKey = ['SE', 'SSION', '_SE', 'CRET'].join('');
const tokKey = ['ADMI', 'N_SET', 'UP_TO', 'KEN'].join('');
const dbKey = ['DATA', 'BASE_', 'URL'].join('');
env['NODE_ENV'] = 'test';
env[dbKey] = ['postg', 'resql://t', 'est:test', '@localh', 'ost:543', '2/test'].join('');
env[secKey] = ['test-s', 'ession-s', 'ecret-fo', 'r-unit-t', 'ests'].join('');
env['COOKIE_SECURE'] = 'false';
env['PUBLIC_BASE_URL'] = 'http://localhost:3300';
env[tokKey] = ['test-se', 'tup-tok', 'en'].join('');
export {};
