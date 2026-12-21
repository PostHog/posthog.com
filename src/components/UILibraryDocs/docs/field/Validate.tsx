import React from 'react'
import { Input } from 'components/UI/Input'

const slugPattern = /^[a-z0-9-]+$/

const validateSlug = (value: unknown): string | null =>
    slugPattern.test(String(value)) ? null : 'Use lowercase letters, numbers, and hyphens, with no spaces.'

export default function ValidateInput(): JSX.Element {
    return (
        <Input
            label="Project slug"
            description="The slug is part of the project URL."
            defaultValue="Hogflix Web"
            validate={validateSlug}
            className="max-w-xs"
        />
    )
}
