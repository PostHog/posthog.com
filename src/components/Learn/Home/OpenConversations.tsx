export const staffMarkerPopulate = { fields: ['startDate'], populate: { teams: { fields: ['id'] } } }

// lib/strapi types teams as an array and leaves out startDate, but the API returns teams as { data: [...] }.
export type StaffMarkers = { teams?: { data?: unknown[] }; startDate?: string | null }

export function isStaff(profileAttributes: StaffMarkers): boolean {
    return (profileAttributes.teams?.data?.length ?? 0) > 0 || !!profileAttributes.startDate
}
