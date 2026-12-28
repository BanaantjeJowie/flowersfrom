import './setup.js';
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword } from '../src/auth.js';
import { newPublicToken } from '../src/snapshot.js';

describe('password hashing', () => {
  test('round-trips a password', () => {
    const hash = hashPassword('correct horse battery staple');
    assert.ok(hash.startsWith('scrypt:'));
    assert.ok(verifyPassword('correct horse battery staple', hash));
  });

  test('rejects a wrong password', () => {
    const hash = hashPassword('some-long-password-1');
    assert.equal(verifyPassword('some-long-password-2', hash), false);
  });

  test('produces different hashes for the same password (salted)', () => {
    const a = hashPassword('same-password-here');
    const b = hashPassword('same-password-here');
    assert.notEqual(a, b);
    assert.ok(verifyPassword('same-password-here', a));
    assert.ok(verifyPassword('same-password-here', b));
  });

  test('rejects malformed stored hashes', () => {
    assert.equal(verifyPassword('x', 'not-a-hash'), false);
    assert.equal(verifyPassword('x', ''), false);
  });
});

describe('public tokens', () => {
  test('are url-safe and unguessable', () => {
    const tokens = new Set<string>();
    for (let i = 0; i < 500; i++) {
      const t = newPublicToken();
      assert.match(t, /^[A-Za-z0-9_-]{43}$/);
      tokens.add(t);
    }
    assert.equal(tokens.size, 500, 'tokens must be unique');
  });

  test('pass the gift route token validation regex', () => {
    const t = newPublicToken();
    assert.ok(/^[A-Za-z0-9_-]{20,100}$/.test(t));
  });
});
