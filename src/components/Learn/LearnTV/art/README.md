# Learn TV art

SVG art for `/learn/videos`, exported from the Learn platform file in Figma (`yIdCpZmhuIUrfaKxqta8q8`). The art is from the Hoglitos illustrations.

| File | Figma source | Used by |
| --- | --- | --- |
| `vhs-tape-body.svg` | "Learn home / VHS tape (Hoglitos)", Cobalt, Default (`1749:1967`): the layers under the label accent | `VhsTape` |
| `vhs-tape-accent.svg` | The same component: only the label accent shapes (the header bar and the reel dots) | `VhsTape`, as a CSS mask |
| `vhs-tape-label.svg` | The same component: the layers over the accent (the PostHog logo, "HOME VIDEO", and the edge shading) | `VhsTape` |
| `learn-tv-crt.svg` | "Learn home / Learn TV (CRT)" (`1748:2016`), with the blue "What's new this week" screen | Nothing yet: Learn pages have no hero, so the Videos page does not show the TV |

## Why the tape is three files

Each tape group has its own label color. `VhsTape` stacks the three files and fills the accent mask with the group's `brand` color token, so one set of files serves every color. The tape's product and title are not in the files. `VhsTape` renders them as live text on the label.

## Re-export

1. Export the node as SVG from Figma.
2. Remove the canvas background and the parent section's frame.
3. For the tape, remove the `Product` and `Title` text layers. Split the layers at the accent fill (`#0457FF`): the layers before the last accent shape go in `body`, the accent shapes go in `accent`, and the layers after it go in `label`.
4. Round the path numbers to two decimals.
