// Turns any shop link into a commission-earning one through Skimlinks, once the site is approved.
// Set NEXT_PUBLIC_SKIMLINKS_ID (the "publisher ID", e.g. 123456X789012) in Vercel to switch it on.
const SKIM = process.env.NEXT_PUBLIC_SKIMLINKS_ID?.trim();

export function affiliate(url: string): string {
  if (!SKIM || !/^https?:\/\//.test(url)) return url;
  return `https://go.skimresources.com/?id=${encodeURIComponent(SKIM)}&xs=1&url=${encodeURIComponent(url)}`;
}
