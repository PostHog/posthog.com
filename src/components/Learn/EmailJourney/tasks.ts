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

interface Task {
    title: string
    hint: string
    learned: string
    sent: Setup[]
    start: Setup
    solution: Setup
    isSolvedBy: (last: Frame) => boolean
}

const isAbout = ({ answer, world: { log } }: Frame, { booking }: Code): boolean =>
    (log.find(({ id }) => id === answer?.id) ?? lastOf(log))?.booking === booking

export const TASKS: Task[] = [
    {
        title: 'Get Edgar his confirmation.',
        hint: 'Everything works. Run the code and watch.',
        learned:
            "Twig's code got its answer while the email was still in the queue. An ID means that PostHog has the email, not that Edgar does.",
        sent: [],
        start: CONFIRMED,
        solution: CONFIRMED,
        isSolvedBy: ({ at, answer }) => at === 'inbox' && Boolean(answer?.id),
    },
    {
        title: 'Make the code fail while Edgar still gets his email.',
        hint: "Edgar has booked a beach house, so the code now sends B18. The email has to get through, but Twig's code must not hear about it. Look at the buttons under Twig's code.",
        learned:
            "The code sees network_error, and PostHog sees a delivered email. From Twig's side, that looks the same as a request that never arrived.",
        sent: [CONFIRMED],
        start: { code: SECOND_STAY, road: OPEN_ROAD },
        solution: ANSWER_LOST,
        isSolvedBy: (last) =>
            last.at === 'inbox' && last.answer?.code === 'network_error' && isAbout(last, SECOND_STAY),
    },
    {
        title: 'Fix the connection and send that email again. Edgar should still have only one copy.',
        hint: "Leave the code as it is. The first try used this same key, booking-confirmation-B18, so PostHog can tell that it's the same email.",
        learned:
            "That's why Twig puts a key on the first try. If PostHog has the email, a retry does nothing. If it doesn't, the email goes out now.",
        sent: [CONFIRMED, ANSWER_LOST],
        start: ANSWER_LOST,
        solution: { code: SECOND_STAY, road: OPEN_ROAD },
        isSolvedBy: (last) => Boolean(last.answer?.replayed) && isAbout(last, SECOND_STAY),
    },
    {
        title: 'Now send him that same email a second time.',
        hint: 'What in the code would make a retry look like a new email?',
        learned:
            "You changed the key, so PostHog saw a new email. A key with the time in it does that on every retry. A key with the guest's ID never changes, so PostHog would refuse Edgar's next stay. Build it from the booking's ID.",
        sent: [CONFIRMED, ANSWER_LOST],
        start: { code: SECOND_STAY, road: OPEN_ROAD },
        solution: SENT_TWICE,
        isSolvedBy: (last) => last.at === 'inbox' && isAbout(last, SECOND_STAY),
    },
    {
        title: 'Get an ID back for an email that Edgar never receives.',
        hint: "Edgar has booked a lake house, B19. PostHog has to accept the email, and Edgar's side has to refuse it.",
        learned:
            "Twig's code can't see the bounce, because it happens after the answer. Look in PostHog's Log, or ask for the status with posthog.emails.get(id).",
        sent: [CONFIRMED, ANSWER_LOST, SENT_TWICE],
        start: { code: THIRD_STAY, road: OPEN_ROAD },
        solution: { code: { ...THIRD_STAY, to: 'edgra@example.com' }, road: OPEN_ROAD },
        isSolvedBy: (last) =>
            last.at === 'server' && last.tone === 'bad' && Boolean(last.answer?.id) && isAbout(last, THIRD_STAY),
    },
]

const FIRST_SECOND = 1767000000

export function requestFor({ booking, to, key }: Code, { log }: World): SendRequest {
    const suffix = { booking, guest: 'user_812', time: FIRST_SECOND + log.length * 17 }[key]
    return { to, booking, key: `booking-confirmation-${suffix}` }
}

export function worldBefore({ sent }: Task): World {
    return sent.reduce(
        (world, { code, road }) => lastOf(send(world, requestFor(code, world), road))?.world ?? world,
        EMPTY_WORLD
    )
}
