const maxFailures = 5;
const minuteMs = 60_000;
const attemptWindowMs = 15 * minuteMs;
const firstCooldownMs = minuteMs;
const maxCooldownMs = 5 * minuteMs;

type AttemptState = { failures: number[]; lockedUntil: number };
type SignInError = { message: string; code?: string; status?: number };

const emptyState: AttemptState = { failures: [], lockedUntil: 0 };
const unsavedAttempts = new Map<string, AttemptState>();

function readAttempts(key: string): AttemptState {
  const unsaved = unsavedAttempts.get(key);
  if (unsaved) return unsaved;

  try {
    const stored: Partial<AttemptState> | number[] | null = JSON.parse(window.localStorage.getItem(key) ?? 'null');
    if (Array.isArray(stored)) {
      const failures = stored.filter(Number.isFinite);
      const lastFailure = failures.at(-1);
      if (failures.length >= maxFailures && lastFailure !== undefined) {
        return { failures: [], lockedUntil: lastFailure + firstCooldownMs };
      }
      return { failures, lockedUntil: 0 };
    }
    const lockedUntil = stored?.lockedUntil ?? 0;
    return {
      failures: Array.isArray(stored?.failures) ? stored.failures.filter(Number.isFinite) : [],
      lockedUntil: Number.isFinite(lockedUntil) ? lockedUntil : 0,
    };
  } catch {
    return emptyState;
  }
}

function saveAttempts(key: string, state: AttemptState) {
  try {
    if (state.failures.length || state.lockedUntil) {
      window.localStorage.setItem(key, JSON.stringify(state));
    } else {
      window.localStorage.removeItem(key);
    }
    unsavedAttempts.delete(key);
  } catch {
    unsavedAttempts.set(key, state);
  }
}

function getCooldownMessage(remainingMs: number) {
  const minutes = Math.ceil(remainingMs / minuteMs);
  return `Too many failed sign-in attempts. Try again in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}.`;
}

export async function signInWithAttemptLimit<T>(
  email: string,
  signIn: () => Promise<{ data: T; error: SignInError | null }>,
): Promise<{ data: T; error: null } | { data: null; error: string }> {
  const key = `ncr-condominium-monitor:login-attempts:${email.trim().toLowerCase()}`;

  const attempt = async () => {
    const { failures, lockedUntil } = readAttempts(key);
    const remainingMs = lockedUntil - Date.now();
    if (remainingMs > 0 && remainingMs <= maxCooldownMs) {
      return { data: null, error: getCooldownMessage(remainingMs) };
    }

    const { data, error } = await signIn();
    if (!error) {
      if (failures.length || lockedUntil) saveAttempts(key, emptyState);
      return { data, error: null };
    }
    if (error.code === 'invalid_credentials') {
      const failedAt = Date.now();
      const recentFailures = failures.filter(time => time > failedAt - attemptWindowMs && time <= failedAt);
      recentFailures.push(failedAt);
      if (recentFailures.length >= maxFailures) {
        const cooldownMs = lockedUntil ? maxCooldownMs : firstCooldownMs;
        saveAttempts(key, { failures: [], lockedUntil: failedAt + cooldownMs });
        return { data: null, error: getCooldownMessage(cooldownMs) };
      }
      saveAttempts(key, { failures: recentFailures, lockedUntil });
    }
    if (error.status === 429 || error.code === 'over_request_rate_limit') {
      return { data: null, error: 'Too many sign-in requests. Wait a few minutes before trying again.' };
    }
    return { data: null, error: error.message };
  };

  // Keep attempts for the same email in order across tabs when Web Locks is available.
  const locks = window.navigator.locks;
  return locks ? locks.request(key, attempt) : attempt();
}
