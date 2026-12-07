// The Vision Club access code. Members get the code in the Discord; entering it unlocks sign-up.
// The cookie holds a hash of the code, so changing CLUB_CODE locks out old cookies.
export async function clubToken(code: string): Promise<string> {
  const data = new TextEncoder().encode(`dvyze-club:${code.trim().toUpperCase()}`);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
}
export const CLUB_COOKIE = 'dvyze_club';
