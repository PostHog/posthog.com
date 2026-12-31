/** The profile fields that `isStaff` (in `rules.ts`) reads. */
export const staffMarkerPopulate = { fields: ['startDate'], populate: { teams: { fields: ['id'] } } }

/** A thread's replies, with what the forum rules need: the reply's date and text, and the replier's name and photo. */
export const replyPopulate = {
    fields: ['createdAt', 'body'],
    populate: {
        profile: {
            fields: ['firstName', 'lastName', 'color', 'gravatarURL', ...staffMarkerPopulate.fields],
            populate: { avatar: { fields: ['url'] }, ...staffMarkerPopulate.populate },
        },
    },
}
