import React from 'react'

import Figure from 'components/Learn/Figure'
import TraceTree, { TraceTreeRow } from 'components/Learn/TraceTree'

/** One hedgehog-care conversation, drawn as AI Observability groups it. Used on the Basics and Best practices pages. */
const ROWS: TraceTreeRow[] = [
    {
        kind: 'session',
        label: 'spike-care-chat',
        meta: '2 traces',
        marker: {
            n: 1,
            label: '$ai_session_id',
            gloss: 'Send the same value on every turn of a conversation. The traces then group into one session.',
        },
    },
    {
        kind: 'trace',
        label: 'chat_turn',
        meta: '1.9 s · $0.0017',
        depth: 1,
        marker: {
            n: 2,
            label: '$ai_trace_id',
            gloss: 'Send the same trace ID on every call in one run. The calls then group into one trace.',
        },
        message: { role: 'user', text: 'How many mealworms can Spike, my hedgehog, have?' },
    },
    {
        kind: 'span',
        label: 'search_hoglet_handbook',
        meta: '240 ms',
        depth: 2,
        marker: {
            n: 3,
            label: '$ai_span and $ai_parent_id',
            gloss: 'Capture the steps around your LLM calls as $ai_span events, and set $ai_parent_id to nest them.',
        },
    },
    {
        kind: 'generation',
        label: 'gpt-5',
        meta: '612 in · 94 out · 1.6 s · $0.0017',
        depth: 2,
        message: {
            role: 'assistant',
            text: 'Mealworms are a treat. Offer a few, a couple of times a week, next to his regular hedgehog food.',
        },
    },
    {
        kind: 'trace',
        label: 'chat_turn',
        meta: '1.2 s · $0.0014',
        depth: 1,
        message: { role: 'user', text: 'Can he have banana too?' },
    },
    {
        kind: 'generation',
        label: 'gpt-5',
        meta: '734 in · 52 out · 1.2 s · $0.0014',
        depth: 2,
        message: {
            role: 'assistant',
            text: 'A small piece now and then is fine. Skip grapes and raisins, which are toxic to hedgehogs.',
        },
    },
]

export function ConversationFigure(): JSX.Element {
    return (
        <Figure placement="docs">
            <div className="text-lg">
                <TraceTree rows={ROWS} />
            </div>
        </Figure>
    )
}
