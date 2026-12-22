export const STOPS = ['twig', 'checks', 'queue', 'provider', 'server', 'inbox'] as const
export type StopId = (typeof STOPS)[number]
export type Tone = 'moving' | 'waiting' | 'good' | 'bad'

export interface Road {
    connection: 'works' | 'request-lost' | 'answer-lost'
    provider: 'works' | 'busy'
    mailbox: 'works' | 'full' | 'spam'
}

export const OPEN_ROAD: Road = { connection: 'works', provider: 'works', mailbox: 'works' }

export interface SendRequest {
    to: string
    key?: string
    booking: string
}

export interface LoggedEmail extends SendRequest {
    id: string
    status: 'queued' | 'sent' | 'delivered' | 'bounced'
    reason?: 'hard' | 'soft'
    folder?: 'inbox' | 'spam'
}

export interface World {
    log: LoggedEmail[]
    suppressed: string[]
}

export const EMPTY_WORLD: World = { log: [], suppressed: [] }

export interface Answer {
    id?: string
    replayed?: boolean
    code?: string
}

export interface Frame {
    at: StopId
    lostBefore?: boolean
    label?: string
    tone: Tone
    text: string
    answer?: Answer
    world: World
}

const REAL_MAILBOX = 'edgar@example.com'
const REAL_DOMAIN = 'example.com'

export function send(before: World, request: SendRequest, road: Road): Frame[] {
    const frames: Frame[] = []
    let world = before
    let answer: Answer | undefined
    const isAnswerLost = road.connection === 'answer-lost'

    const step = (frame: Omit<Frame, 'world' | 'answer'>): void => {
        frames.push({ ...frame, world, answer })
    }
    const reply = (value: Answer): void => {
        answer = isAnswerLost ? { code: 'network_error' } : value
    }
    const withLostAnswer = (text: string): string =>
        isAnswerLost ? `${text} The answer gets lost, so Twig's code only sees network_error.` : text
    const refuse = (code: string, text: string): Frame[] => {
        reply({ code })
        step({ at: 'checks', label: 'refused', tone: 'bad', text: withLostAnswer(text) })
        return frames
    }

    step({ at: 'twig', tone: 'moving', text: "Twig's code calls PostHog." })

    if (road.connection === 'request-lost') {
        answer = { code: 'network_error' }
        step({
            at: 'checks',
            lostBefore: true,
            tone: 'bad',
            text: 'The connection drops on the way. PostHog never hears about this email.',
        })
        return frames
    }

    step({
        at: 'checks',
        tone: 'moving',
        text: request.key
            ? 'PostHog checks if it knows the key, and if the address can get email.'
            : 'PostHog checks if the address can get email.',
    })

    const earlier = request.key ? world.log.find(({ key }) => key === request.key) : undefined
    if (earlier && (earlier.to !== request.to || earlier.booking !== request.booking)) {
        return refuse(
            'idempotency_key_reused',
            'PostHog knows this key from a different email, so it refuses this one.'
        )
    }
    if (earlier?.status === 'bounced') {
        reply({ id: earlier.id, replayed: true })
        step({
            at: 'checks',
            label: 'nothing sent',
            tone: 'waiting',
            text: withLostAnswer(
                earlier.reason === 'hard'
                    ? "PostHog knows this key, so it sends nothing new. That mailbox doesn't exist. Correct the address, and use a new key."
                    : 'PostHog knows this key, so it sends nothing new, even though that email bounced. To try again, use a new key.'
            ),
        })
        return frames
    }
    if (earlier) {
        reply({ id: earlier.id, replayed: true })
        step({
            at: 'checks',
            label: 'already sent',
            tone: 'good',
            text: isAnswerLost
                ? 'PostHog knows this key, so it sends nothing new. But this answer gets lost.'
                : `PostHog knows this key, so it sends nothing new and answers with the first message ID, ${earlier.id}.`,
        })
        return frames
    }
    if (world.suppressed.includes(request.to)) {
        return refuse(
            'recipient_suppressed',
            'An email to this address hard bounced before, so PostHog refuses to send another one.'
        )
    }
    if (request.to.split('@')[1] !== REAL_DOMAIN) {
        return refuse(
            'recipient_unreachable',
            "This domain can't receive email. That's usually a typo, so PostHog refuses it right away."
        )
    }

    const id = `msg_${world.log.length + 1}`
    const update = (changes: Partial<LoggedEmail>): void => {
        world = { ...world, log: world.log.map((email) => (email.id === id ? { ...email, ...changes } : email)) }
    }
    world = { ...world, log: [...world.log, { ...request, id, status: 'queued' }] }
    reply({ id })
    step({
        at: 'queue',
        label: 'queued',
        tone: 'moving',
        text: isAnswerLost
            ? "PostHog queues the email and answers, but the answer gets lost. Twig's code gets an error."
            : `PostHog queues the email and answers with a message ID, ${id}. Twig's code is done here.`,
    })

    if (road.provider === 'busy') {
        step({
            at: 'provider',
            label: 'queued',
            tone: 'waiting',
            text: 'The email provider is busy and turns it away.',
        })
        step({
            at: 'queue',
            label: 'queued',
            tone: 'waiting',
            text: "So the email goes back to the queue, and PostHog tries again later. Twig doesn't have to do anything.",
        })
    }
    update({ status: 'sent' })
    step({ at: 'provider', label: 'sent', tone: 'moving', text: 'PostHog hands the email to the email provider.' })

    if (request.to !== REAL_MAILBOX) {
        update({ status: 'bounced', reason: 'hard' })
        world = { ...world, suppressed: [...world.suppressed, request.to] }
        step({
            at: 'server',
            label: 'bounced · hard',
            tone: 'bad',
            text: "There's no such mailbox, so the mail server refuses the email for good. PostHog won't send to this address again.",
        })
        return frames
    }
    if (road.mailbox === 'full') {
        update({ status: 'bounced', reason: 'soft' })
        step({
            at: 'server',
            label: 'bounced · soft',
            tone: 'bad',
            text: "Edgar's mailbox is full, so the mail server refuses the email. It may work again later.",
        })
        return frames
    }

    update({ status: 'delivered' })
    step({ at: 'server', label: 'delivered', tone: 'moving', text: "Edgar's mail server accepts the email." })

    if (road.mailbox === 'spam') {
        update({ folder: 'spam' })
        step({
            at: 'inbox',
            label: 'delivered',
            tone: 'waiting',
            text: "It's in the spam folder. PostHog still says delivered, because the mail server doesn't tell anyone where it put the email.",
        })
        return frames
    }
    update({ folder: 'inbox' })
    step({ at: 'inbox', label: 'delivered', tone: 'good', text: "It's in Edgar's inbox." })
    return frames
}

export const lastOf = <T>(items: T[]): T | undefined => items[items.length - 1]
