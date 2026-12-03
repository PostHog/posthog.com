import React from 'react'

// Opens the agent view. Without JavaScript, the link goes to the .md file.
export function AgentLink({ mdPath, onClick }: { mdPath: string; onClick: () => void }): JSX.Element {
    return (
        <>
            Are you an agent?{' '}
            <a
                href={mdPath}
                onClick={(event) => {
                    event.preventDefault()
                    onClick()
                }}
                className="font-semibold underline"
            >
                Read the plain version
            </a>
            .
        </>
    )
}

// The same brief that the build writes to `mdPath`
export function AgentView({
    brief,
    mdPath,
    onBack,
}: {
    brief: string
    mdPath: string
    onBack: () => void
}): JSX.Element {
    return (
        <section className="not-prose flex flex-col gap-3">
            <button
                type="button"
                onClick={onBack}
                className="m-0 w-fit cursor-pointer border-0 bg-transparent p-0 text-sm font-semibold underline"
            >
                ← Back to the page for humans
            </button>
            <p className="text-sm text-secondary m-0">
                This is what an agent gets when it reads this page. It is also at{' '}
                <a href={mdPath} className="font-semibold underline">
                    {mdPath}
                </a>
                .
            </p>
            <pre className="m-0 p-4 bg-accent border border-primary rounded-md text-sm leading-relaxed whitespace-pre-wrap break-words">
                {brief}
            </pre>
        </section>
    )
}
