import React from 'react'
import { Textarea } from 'components/UI/Textarea'

export default function BasicTextarea(): JSX.Element {
    return (
        <Textarea
            label="Feedback"
            description="Drag the bottom corner to make the box taller."
            placeholder="What can we do better?"
            className="max-w-md"
        />
    )
}
