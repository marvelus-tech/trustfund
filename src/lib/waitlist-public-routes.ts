/** Marketing routes reachable during waitlist mode without preview unlock. */

export function isWaitlistPublicTeamMarketing(pathname: string): boolean {
  return pathname === "/brand";
}