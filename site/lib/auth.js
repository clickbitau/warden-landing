import crypto from 'crypto';

export const ADMIN_COOKIE = 'wd_admin';

// The session cookie stores sha256(password), verified in middleware.
export function adminToken(password) {
  return crypto.createHash('sha256').update(String(password)).digest('hex');
}

export function adminPasswordConfigured() {
  return !!process.env.ADMIN_PASSWORD;
}

export function checkPassword(candidate) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return true; // no password configured → open (local dev)
  return String(candidate) === pw;
}
