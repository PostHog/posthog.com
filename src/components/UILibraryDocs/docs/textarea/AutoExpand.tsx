import React from 'react'
import { Textarea } from 'components/UI/Textarea'

export default function AutoExpandTextarea(): JSX.Element {
    return (
        <Textarea
            autoExpand
            label="Message"
            description="This box grows as you type."
            placeholder="What do you want to talk about?"
            className="max-w-md"
        />
    )
}
