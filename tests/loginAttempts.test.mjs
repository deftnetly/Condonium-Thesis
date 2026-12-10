import test from 'node:test';
import assert from 'node:assert/strict';
import { signInWithAttemptLimit } from '../src/app/lib/loginAttempts.ts';

const invalid = async () => ({
  data: null,
  error: { code: 'invalid_credentials', message: 'Invalid login credentials' },
});
const valid = async () => ({ data: { user: 'user-id' }, error: null });

test.beforeEach(() => {
  const storage = new Map();
  globalThis.window = {
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key),
    },
    navigator: {},
  };
});

test('the fifth failure starts a one-minute cooldown that survives a reload', async t => {
  let now = 1_800_000_000_000;
  t.mock.method(Date, 'now', () => now);

  for (let attempt = 1; attempt <= 4; attempt++) {
    const result = await signInWithAttemptLimit('user@example.com', invalid);
    assert.equal(result.error, 'Invalid login credentials');
    now += 60_000;
  }
  const fifth = await signInWithAttemptLimit(' USER@example.com ', invalid);
  assert.match(fifth.error, /1 minute\./);

  const reloaded = await import('../src/app/lib/loginAttempts.ts?reload');
  now += 59_999;
  const blocked = await reloaded.signInWithAttemptLimit('user@example.com', () => {
    assert.fail('A locked sign-in should never call Supabase');
  });
  assert.match(blocked.error, /1 minute\./);
  assert.equal((await reloaded.signInWithAttemptLimit('other@example.com', valid)).error, null);

  now += 1;
  assert.deepEqual(await reloaded.signInWithAttemptLimit('user@example.com', valid), await valid());
});

test('repeat lockouts are capped at five minutes until a successful sign-in resets the cooldown', async t => {
  const email = 'user@example.com';
  let now = 1_800_000_000_000;
  t.mock.method(Date, 'now', () => now);

  const checkLockout = async (minutes) => {
    for (let attempt = 1; attempt <= 4; attempt++) {
      const result = await signInWithAttemptLimit(email, invalid);
      assert.equal(result.error, 'Invalid login credentials');
    }
    const fifth = await signInWithAttemptLimit(email, invalid);
    assert.match(fifth.error, new RegExp(`in ${minutes} minutes?\\.$`));

    now += minutes * 60_000 - 1;
    const blocked = await signInWithAttemptLimit(email, () => {
      assert.fail('The current cooldown should last until its full duration has elapsed');
    });
    assert.match(blocked.error, /1 minute\./);
    now += 1;
  };

  await checkLockout(1);
  await checkLockout(5);
  await checkLockout(5);
  assert.deepEqual(await signInWithAttemptLimit(email, valid), await valid());
  await checkLockout(1);
});

test('a cooldown saved by the previous version uses the new duration', async t => {
  const email = 'user@example.com';
  const now = 1_800_000_000_000;
  t.mock.method(Date, 'now', () => now);
  window.localStorage.setItem(`ncr-condominium-monitor:login-attempts:${email}`, JSON.stringify(Array(5).fill(now - 60_000)));

  assert.deepEqual(await signInWithAttemptLimit(email, valid), await valid());
});

test('successful authentication clears failures and Supabase rate limits do not count as wrong passwords', async () => {
  const email = 'user@example.com';
  for (let attempt = 1; attempt <= 4; attempt++) await signInWithAttemptLimit(email, invalid);
  assert.equal((await signInWithAttemptLimit(email, valid)).error, null);

  for (let attempt = 1; attempt <= 4; attempt++) {
    assert.equal((await signInWithAttemptLimit(email, invalid)).error, 'Invalid login credentials');
  }
  const throttled = await signInWithAttemptLimit(email, async () => ({
    data: null,
    error: { status: 429, message: 'Too Many Requests' },
  }));
  assert.match(throttled.error, /Too many sign-in requests/);
  assert.equal((await signInWithAttemptLimit(email, valid)).error, null);
});

test('overlapping attempts for the same email respect the limit when Web Locks is available', async () => {
  let pending = Promise.resolve();
  window.navigator.locks = {
    request: (_key, callback) => {
      pending = pending.then(callback);
      return pending;
    },
  };
  let requests = 0;
  const attempts = Array.from({ length: 6 }, () =>
    signInWithAttemptLimit('user@example.com', async () => {
      requests++;
      return invalid();
    }),
  );
  const results = await Promise.all(attempts);
  assert.equal(requests, 5);
  assert.match(results[5].error, /1 minute\./);
});

test('the current page still applies the limit if browser storage is unavailable', async () => {
  Object.defineProperty(window, 'localStorage', {
    get() { throw new Error('Storage is unavailable'); },
  });
  for (let attempt = 1; attempt <= 4; attempt++) {
    await signInWithAttemptLimit('unavailable@example.com', invalid);
  }
  const fifth = await signInWithAttemptLimit('unavailable@example.com', invalid);
  assert.match(fifth.error, /1 minute\./);
});
