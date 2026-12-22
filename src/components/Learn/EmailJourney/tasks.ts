import { EMPTY_WORLD, OPEN_ROAD, lastOf, send } from './simulation.ts'
import type { Frame, Road, SendRequest, World } from './simulation.ts'

export interface Code {
    booking: 'B17' | 'B18' | 'B19'
    to: string
    key: 'booking' | 'guest' | 'time'
}

export const FIRST_CODE: Code = { booking: 'B17', to: 'edgar@example.com', key: 'booking' }

const SECOND_STAY: Code = { ...FIRST_CODE, booking: 'B18' }
const TIME_KEY: Code = { ...FIRST_CODE, key: 'time' }
const ANSWER_LOST: Road = { ...OPEN_ROAD, connection: 'answer-lost' }

interface Setup {
    code: Code
    road: Road
}

interface Task {
    title: string
    hint: string
    learned: string
    solution: Setup & { before?: Setup }
    isSolvedBy: (last: Frame) => boolean
}

const hasTwoCopies = ({ log }: World): boolean => {
    const received = log.filter(({ folder }) => folder).map(({ booking }) => booking)
    return new Set(received).size < received.length
}

export const TASKS: Task[] = [
    {
        title: 'Get Edgar his confirmation.',
        hint: 'Everything works. Run the code and watch.',
        learned:
            "Twig's code got its answer while the email was still in the queue. An ID means that PostHog has the email, not that Edgar does.",
        solution: { code: FIRST_CODE, road: OPEN_ROAD },
        isSolvedBy: ({ at, answer }) => at === 'inbox' && Boolean(answer?.id),
    },
    {
        title: 'Make the code fail while Edgar still gets his email.',
        hint: 'Something has to break after PostHog has the email.',
        learned:
            "The code sees network_error, and PostHog sees a delivered email. From Twig's side, that looks the same as a request that never arrived.",
        solution: { code: SECOND_STAY, road: ANSWER_LOST },
        isSolvedBy: ({ at, answer }) => at === 'inbox' && answer?.code === 'network_error',
    },
    {
        title: 'Fix the connection and send that email again. Edgar should still have only one copy.',
        hint: 'Keep the same key. It tells PostHog that this is the same email.',
        learned:
            "That's why a retry with the same key is always safe. If PostHog has the email, nothing happens. If it doesn't, the email goes out now.",
        solution: { code: SECOND_STAY, road: OPEN_ROAD, before: { code: SECOND_STAY, road: ANSWER_LOST } },
        isSolvedBy: ({ answer }) => Boolean(answer?.replayed),
    },
    {
        title: 'Now send him the same email twice.',
        hint: 'What would make a retry look like a new email?',
        learned:
            'With the time in the key, every retry is a new email to PostHog. Build the key from the booking, so it only changes when the booking does.',
        solution: { code: TIME_KEY, road: OPEN_ROAD, before: { code: TIME_KEY, road: OPEN_ROAD } },
        isSolvedBy: ({ at, world }) => at === 'inbox' && hasTwoCopies(world),
    },
    {
        title: 'Get an ID back for an email that Edgar never receives.',
        hint: "PostHog has to accept it, and Edgar's side has to refuse it.",
        learned:
            "Twig's code can't see the bounce, because it happens after the answer. Look in PostHog's Log, or ask for the status with posthog.emails.get(id).",
        solution: { code: { ...FIRST_CODE, booking: 'B19', to: 'edgra@example.com' }, road: OPEN_ROAD },
        isSolvedBy: ({ at, tone, answer }) => at === 'server' && tone === 'bad' && Boolean(answer?.id),
    },
]

const FIRST_SECOND = 1767000000

export function requestFor({ booking, to, key }: Code, sendsSoFar: number): SendRequest {
    const suffix = { booking, guest: 'user_812', time: FIRST_SECOND + sendsSoFar * 17 }[key]
    return { to, booking, key: `booking-confirmation-${suffix}` }
}

export function worldBefore({ before }: Task['solution'], sendsSoFar: number): World {
    if (!before) return EMPTY_WORLD
    return lastOf(send(EMPTY_WORLD, requestFor(before.code, sendsSoFar), before.road))?.world ?? EMPTY_WORLD
}
