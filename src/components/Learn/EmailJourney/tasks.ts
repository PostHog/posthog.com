import { EMPTY_WORLD, OPEN_ROAD, lastOf, send } from './simulation.ts'
import type { Frame, Road, SendRequest, World } from './simulation.ts'

export interface Code {
    booking: 'B17' | 'B18' | 'B19'
    to: string
    key: 'booking' | 'guest' | 'time'
}

export const FIRST_CODE: Code = { booking: 'B17', to: 'edgar@example.com', key: 'booking' }

const SECOND_STAY: Code = { ...FIRST_CODE, booking: 'B18' }
const THIRD_STAY: Code = { ...FIRST_CODE, booking: 'B19' }
const TIME_KEY: Code = { ...SECOND_STAY, key: 'time' }

export interface Setup {
    code: Code
    road: Road
}

const CONFIRMED: Setup = { code: FIRST_CODE, road: OPEN_ROAD }
const ANSWER_LOST: Setup = { code: SECOND_STAY, road: { ...OPEN_ROAD, connection: 'answer-lost' } }
const SENT_TWICE: Setup = { code: TIME_KEY, road: OPEN_ROAD }

export type Control = keyof Code | keyof Road

export interface Step {
    name: string
    context: string
    goal: string
    controls: Control[]
    sent: Setup[]
    start: Setup
}

interface Task extends Step {
    learned: string
    solution: Setup
    isSolvedBy: (last: Frame) => boolean
}

export const TASKS: Task[] = [
    {
        name: 'Send it',
        context: 'Edgar just booked a cabin.',
        goal: "Run the code, and follow Edgar's confirmation to his inbox.",
        learned:
            "Twig's code got a message ID while the email was still in the queue. The ID means that PostHog has the email, not that Edgar does.",
        controls: [],
        sent: [],
        start: CONFIRMED,
        solution: CONFIRMED,
        isSolvedBy: ({ at, answer }) => at === 'inbox' && Boolean(answer?.id),
    },
    {
        name: 'Lose the answer',
        context: "Edgar booked a beach house, too. This time, PostHog's answer gets lost on its way back to Twig.",
        goal: "Run the code, and compare what Twig's code gets with what Edgar gets.",
        learned:
            "Edgar got his email, but Twig's code got an error. It would see the same error if the request had been lost, so it can't tell.",
        controls: ['connection'],
        sent: [CONFIRMED],
        start: ANSWER_LOST,
        solution: ANSWER_LOST,
        isSolvedBy: ({ at, answer }) => at === 'inbox' && answer?.code === 'network_error',
    },
    {
        name: 'Try again',
        context: "Twig can't tell if Edgar got that email, so it sends it again with the same key.",
        goal: 'Fix the connection and run the code. Edgar should still have only one copy.',
        learned:
            "PostHog knew the key, so it sent nothing new. If the first try hadn't arrived, the email would have gone out now.",
        controls: ['connection'],
        sent: [CONFIRMED, ANSWER_LOST],
        start: ANSWER_LOST,
        solution: { code: SECOND_STAY, road: OPEN_ROAD },
        isSolvedBy: ({ answer }) => Boolean(answer?.replayed),
    },
    {
        name: 'Change the key',
        context: 'With the same key, a retry sends nothing new.',
        goal: 'Change the key so that Edgar gets a second copy.',
        learned:
            "To PostHog, a new key is a new email. That's why Twig builds the key from the booking's ID, which is the same on every retry.",
        controls: ['key'],
        sent: [CONFIRMED, ANSWER_LOST],
        start: { code: SECOND_STAY, road: OPEN_ROAD },
        solution: SENT_TWICE,
        isSolvedBy: ({ at }) => at === 'inbox',
    },
    {
        name: 'Bounce it',
        context: 'Edgar booked a lake house, so the code now sends B19.',
        goal: 'Get a message ID for an email that Edgar never receives.',
        learned:
            "The email bounced after PostHog had answered, so Twig's code doesn't know about it. PostHog's Log does.",
        controls: ['to', 'mailbox'],
        sent: [CONFIRMED, ANSWER_LOST, SENT_TWICE],
        start: { code: THIRD_STAY, road: OPEN_ROAD },
        solution: { code: { ...THIRD_STAY, to: 'edgra@example.com' }, road: OPEN_ROAD },
        isSolvedBy: ({ at, tone, answer }) => at === 'server' && tone === 'bad' && Boolean(answer?.id),
    },
]

export const FREE_PLAY: Step = {
    name: 'Free play',
    context: 'Now you can change everything, and PostHog remembers what you sent.',
    goal: 'Break something, and see who notices.',
    controls: ['booking', 'to', 'key', 'connection', 'provider', 'mailbox'],
    sent: [],
    start: CONFIRMED,
}

const FIRST_SECOND = 1767000000

export function requestFor({ booking, to, key }: Code, { log }: World): SendRequest {
    const suffix = { booking, guest: 'user_812', time: FIRST_SECOND + log.length * 17 }[key]
    return { to, booking, key: `booking-confirmation-${suffix}` }
}

export function worldBefore({ sent }: Step): World {
    return sent.reduce(
        (world, { code, road }) => lastOf(send(world, requestFor(code, world), road))?.world ?? world,
        EMPTY_WORLD
    )
}
