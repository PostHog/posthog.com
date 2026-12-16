# Team

Parts of the team pages (`src/pages/teams/[slug].tsx`). This file documents `EmojiPicker` only.

## EmojiPicker

A moderator uses this picker to choose a team's custom emojis from the PostHog Slack. It is a multiple-value `Combobox` from `components/UI/Combobox`. The selected emojis show as chips with their image.

```tsx
import EmojiPicker, { useSlackEmojis } from 'components/Team/EmojiPicker'

const { emojis, failed } = useSlackEmojis(editing)

<EmojiPicker emojis={emojis} failed={failed} value={values.emojis} onChange={(next) => setFieldValue('emojis', next)} />
```

| Prop       | Type                             | Description                                                          |
| ---------- | -------------------------------- | -------------------------------------------------------------------- |
| `emojis`   | `Record<string, string> \| null` | Emoji name to image URL. `null` while the list loads.                |
| `failed`   | `boolean`                        | `true` when the list did not load. The popup then shows an error.    |
| `value`    | `string[]`                       | The selected emoji names, in the order the team shows them.          |
| `onChange` | `(value: string[]) => void`      | Called with the new names when the user adds or removes an emoji.    |

### Where the list comes from

`useSlackEmojis(enabled)` gets the list from `/api/slack-emojis` (`src/api/slack-emojis.ts`) with the user's JWT. The function lets only moderators read the list, because some Slack emojis show people or internal jokes. Do not put the full list in a static query or in a public file.

- The hook loads the list only after `enabled` is `true`, and only one time in each session. Visitors who do not edit a team never load it.
- If the load fails, the hook sets `failed`. The next time `enabled` becomes `true`, the hook tries again.

### Search

- Names that start with the query show first, then names that contain it.
- Colons are ignored, so `:party` finds `party`.
- The list shows at most 50 matches, so it stays fast with thousands of emojis.

### Saving

The team page saves the names to the team's `emojis` JSON field in Strapi, with the rest of the edit form. The page shows the saved names at once. Visitors see new emojis after the next build, because the build downloads the emoji images for each team.
