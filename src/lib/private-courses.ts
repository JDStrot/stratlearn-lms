/**
 * Private courses belong to one team only (courses.private_org_id). Every list
 * a team can see runs through this, so other teams never see them.
 * Rows from before the private-courses database update have no such column,
 * which reads as "not private".
 */
export type MaybePrivate = { private_org_id?: string | null };

export function visibleToTeam(orgId: string | null) {
  return (c: MaybePrivate | null | undefined) => !!c && (!c.private_org_id || c.private_org_id === orgId);
}

/** For public pages: only courses that belong to no team. */
export const isPublicCourse = (c: MaybePrivate | null | undefined) => !!c && !c.private_org_id;
