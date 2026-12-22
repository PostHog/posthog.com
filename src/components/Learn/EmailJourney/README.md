# EmailJourney

A simulation of one `posthog.emails.send()` call. The reader follows a booking confirmation from Twig's code to the guest's inbox, and sees what the code, PostHog, and the guest each know at every step. It sends no email and calls no API.

| File | Contents |
| --- | --- |
| `simulation.ts` | `send()` takes what PostHog remembers, a request, and the state of the road. It returns one frame per step. It has no React code |
| `tasks.ts` | The five playground tasks: their text, what was sent before each one, where it starts, the solution that **Show me** runs, and the check that it's solved |
| `useJourney.ts` | Plays the frames one after the other, lets the reader step through them, and sends the analytics events |
| `EmailMap.tsx` | The picture of the road with the envelope on it. `endsAt="queue"` shows only the part that Twig's code can see. `controls` puts buttons at a stop, and `showHelp` adds a (?) that explains it |
| `Panels.tsx` | What the code gets, what the Log says, what the guest has, and the text of the current step |
| `figures.tsx` | The figures for the pocket guide chapters and the Workflows hub |
| `EmailPlayground.tsx` | The `/learn/workflows/live-playground` page |

## Keep it true

The rules in `simulation.ts` come from these pages. When one of them changes, change the simulation too:

- [Retries and errors](/docs/workflows/transactional/retries-and-errors)
- [Email status](/docs/workflows/transactional/status)
- [Reliable delivery](/docs/workflows/concepts/reliable-delivery)
- [Bounces and suppressions](/docs/workflows/concepts/bounces-and-suppressions)

The simulation knows one mailbox, `edgar@example.com`, and one domain that gets email, `example.com`. An unknown mailbox on that domain is a hard bounce. Any other domain is unreachable.

`pnpm test:pocket-guides` checks these rules, and that **Show me** solves every task.

Until a task is solved, every run starts from what was sent before that task, so an earlier try can't make a right answer fail.
