export const signupPasswordMinLength = 6;
export const signupPasswordMaxBytes = 72;

export function signupPasswordExceedsLimit(password: string) {
  return new TextEncoder().encode(password).length > signupPasswordMaxBytes;
}

export function signupPasswordError(password: string) {
  if ([...password].length < signupPasswordMinLength) {
    return `Password must have at least ${signupPasswordMinLength} characters.`;
  }
  if (signupPasswordExceedsLimit(password)) {
    return `Password exceeds ${signupPasswordMaxBytes} bytes. Use fewer characters.`;
  }
  return null;
}
