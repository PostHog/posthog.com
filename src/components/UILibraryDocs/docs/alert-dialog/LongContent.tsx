import React from 'react'
import { AlertDialog } from 'components/UI/AlertDialog'
import { Button } from 'components/UI/Button'

const flags = [
    'new-onboarding-flow',
    'billing-v2',
    'replay-mobile-beta',
    'sql-editor-tabs',
    'dark-mode-default',
    'survey-branching',
    'web-vitals-panel',
    'error-grouping-v3',
    'cohort-export',
    'notebook-sql-insights',
    'experiment-holdouts',
    'dashboard-templates',
    'warehouse-joins',
    'batch-exports-hourly',
    'flag-dependencies',
    'max-ai-sidebar',
]

export default function AlertDialogLongContent(): JSX.Element {
    return (
        <AlertDialog
            trigger={<Button>Delete stale flags</Button>}
            title={`Delete ${flags.length} feature flags?`}
            description="These flags had no evaluations in the last 30 days. Code that checks them gets false."
            confirmLabel={`Delete ${flags.length} flags`}
            variant="danger"
            onConfirm={() => undefined}
        >
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0 font-code text-13">
                {flags.map((flag) => (
                    <li key={flag}>{flag}</li>
                ))}
            </ul>
        </AlertDialog>
    )
}
