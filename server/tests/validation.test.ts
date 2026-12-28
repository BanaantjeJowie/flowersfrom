import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { bouquetSchema, loginSchema, setupSchema, flowerPlacementSchema, registerSchema, accountSchema, inviteCreateSchema, animationSchema, giftboxSchema } from '../src/validation.js';

const validFlower = {
  kind: 'flower', flower: 'rose', variant: 'blush',
  x: 50, y: 40, scale: 1, rotation: 0, zIndex: 0,
};

const validBouquet = {
  title: 'For Sarah',
  recipientName: 'Sarah',
  senderName: 'Me',
  mainMessage: 'A little bouquet, a lot of love.',
  secondaryMessage: '',
  signature: 'XO',
  backgroundKey: 'cream-paper',
  vibeKey: 'romantic',
  wrapping: { style: 'cone', color: '#e9c9cd' },
  ribbon: { style: 'bow', color: '#c9747f' },
  typography: { fontFamily: 'display', fontSize: 'medium', color: '#5c4247', align: 'center', position: 'below', letterSpacing: 'normal' },
  animation: { style: 'fade', delay: 400 },
  flowers: [validFlower],
};

describe('bouquet schema', () => {
  test('accepts a valid bouquet', () => {
    const r = bouquetSchema.safeParse(validBouquet);
    assert.ok(r.success, JSON.stringify(r.error?.issues));
  });

  test('requires a title', () => {
    const r = bouquetSchema.safeParse({ ...validBouquet, title: '' });
    assert.equal(r.success, false);
  });

  test('rejects non-hex colors', () => {
    const r = bouquetSchema.safeParse({ ...validBouquet, ribbon: { style: 'bow', color: 'red' } });
    assert.equal(r.success, false);
    const r2 = bouquetSchema.safeParse({ ...validBouquet, typography: { ...validBouquet.typography, color: 'javascript:alert(1)' } });
    assert.equal(r2.success, false);
  });

  test('rejects out-of-range positions and scales', () => {
    assert.equal(flowerPlacementSchema.safeParse({ ...validFlower, x: 101 }).success, false);
    assert.equal(flowerPlacementSchema.safeParse({ ...validFlower, x: -1 }).success, false);
    assert.equal(flowerPlacementSchema.safeParse({ ...validFlower, scale: 0.1 }).success, false);
    assert.equal(flowerPlacementSchema.safeParse({ ...validFlower, scale: 4 }).success, false);
    assert.equal(flowerPlacementSchema.safeParse({ ...validFlower, rotation: 400 }).success, false);
  });

  test('rejects unknown kind / font / animation values', () => {
    assert.equal(flowerPlacementSchema.safeParse({ ...validFlower, kind: 'tree' }).success, false);
    const r = bouquetSchema.safeParse({ ...validBouquet, animation: { style: 'explosion', delay: 0 } });
    assert.equal(r.success, false);
  });

  test('caps flower count and message lengths', () => {
    const many = Array.from({ length: 81 }, () => validFlower);
    assert.equal(bouquetSchema.safeParse({ ...validBouquet, flowers: many }).success, false);
    assert.equal(bouquetSchema.safeParse({ ...validBouquet, mainMessage: 'x'.repeat(2001) }).success, false);
  });

  test('applies defaults for optional text fields', () => {
    const { recipientName, senderName, mainMessage, secondaryMessage, signature, ...rest } = validBouquet;
    const r = bouquetSchema.safeParse(rest);
    assert.ok(r.success);
    if (r.success) {
      assert.equal(r.data.recipientName, '');
      assert.equal(r.data.mainMessage, '');
    }
  });

  test('stem defaults to false, accepts true, and typography accepts over/wide', () => {
    const r = flowerPlacementSchema.safeParse(validFlower);
    assert.ok(r.success);
    if (r.success) assert.equal(r.data.stem, false);
    const r3 = flowerPlacementSchema.safeParse({ ...validFlower, stem: true });
    assert.ok(r3.success);
    if (r3.success) assert.equal(r3.data.stem, true);
    const r2 = bouquetSchema.safeParse({
      ...validBouquet,
      typography: { ...validBouquet.typography, position: 'over', letterSpacing: 'wide' },
    });
    assert.ok(r2.success, JSON.stringify(r2.error?.issues));
  });
});

describe('account & invite schemas', () => {
  test('register requires a token and a valid password', () => {
    assert.equal(registerSchema.safeParse({ token: 'short', username: 'bob', password: 'a-long-enough-password' }).success, false);
    assert.ok(registerSchema.safeParse({ token: 'x'.repeat(32), username: 'bob', password: 'a-long-enough-password' }).success);
    assert.equal(registerSchema.safeParse({ token: 'x'.repeat(32), username: 'bad name', password: 'a-long-enough-password' }).success, false);
  });
  test('account update accepts username and/or password changes', () => {
    assert.ok(accountSchema.safeParse({ currentPassword: 'x', username: 'newname' }).success);
    assert.ok(accountSchema.safeParse({ currentPassword: 'x', newPassword: 'a-long-enough-password' }).success);
    assert.equal(accountSchema.safeParse({ currentPassword: 'x', newPassword: 'short' }).success, false);
    assert.equal(accountSchema.safeParse({ username: 'newname' }).success, false);
  });
  test('invite create schema defaults + bounds', () => {
    const r = inviteCreateSchema.safeParse({});
    assert.ok(r.success);
    if (r.success) { assert.equal(r.data.expiresInDays, 7); assert.equal(r.data.note, ''); }
    assert.equal(inviteCreateSchema.safeParse({ expiresInDays: 99 }).success, false);
    assert.equal(inviteCreateSchema.safeParse({ expiresInDays: 0 }).success, false);
  });
});

describe('giftbox schema', () => {
  test('accepts the six box styles with hex colours, rejects anything else', () => {
    for (const style of ['classic', 'round', 'slim', 'kraft', 'noir', 'parcel']) {
      assert.ok(giftboxSchema.safeParse({ style, color: '#fffaf6', ribbonColor: '#c9747f' }).success, style);
    }
    assert.equal(giftboxSchema.safeParse({ style: 'hat', color: '#fffaf6', ribbonColor: '#c9747f' }).success, false);
    assert.equal(giftboxSchema.safeParse({ style: 'classic', color: 'red', ribbonColor: '#c9747f' }).success, false);
  });
});

describe('animation schema', () => {
  test('accepts the five sound moods and rejects unknown ones', () => {
    for (const mood of ['musicbox', 'lullaby', 'waltz', 'starlight', 'playful']) {
      assert.ok(animationSchema.safeParse({ style: 'fade', delay: 0, soundMood: mood }).success, mood);
    }
    assert.equal(animationSchema.safeParse({ style: 'fade', delay: 0, soundMood: 'polka' }).success, false);
    assert.ok(animationSchema.safeParse({ style: 'fade', delay: 0 }).success);
    assert.ok(animationSchema.safeParse({ style: 'fade', delay: 0, sound: false }).success);
  });
});

describe('auth schemas', () => {
  test('login requires both fields', () => {
    assert.equal(loginSchema.safeParse({ username: 'a' }).success, false);
    assert.ok(loginSchema.safeParse({ username: 'a', password: 'b' }).success);
  });

  test('setup enforces username charset and password length', () => {
    assert.equal(setupSchema.safeParse({ username: 'bad user!', password: '***', setupToken: '***' }).success, false);
    assert.equal(setupSchema.safeParse({ username: 'good_user', password: 'short', setupToken: '***' }).success, false);
    assert.ok(setupSchema.safeParse({ username: 'good_user', password: 'a-long-enough-password', setupToken: '***' }).success);
  });
});
