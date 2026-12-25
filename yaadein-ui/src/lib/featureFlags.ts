/**
 * "Customize" on /invites/[templateId]. Enabled by default; only the exact
 * string "false" turns it off. The value is inlined at build time.
 */
export function isInvitesCustomizeEnabled(): boolean {
  return process.env.NEXT_PUBLIC_INVITES_CUSTOMIZE_ENABLED?.trim() !== "false";
}
