import React, { useState } from 'react'
import { Form } from 'components/UI/Form'
import { Input } from 'components/UI/Input'

const takenUsernames = ['max', 'hoggy']

export default function ServerErrors(): JSX.Element {
    const [errors, setErrors] = useState<Record<string, string>>({})
    const [claimedUsername, setClaimedUsername] = useState<string | null>(null)

    const claimUsername = (username: string) => {
        if (takenUsernames.includes(username.trim().toLowerCase())) {
            setErrors({ username: `Someone already has the username ${username}.` })
            setClaimedUsername(null)
            return
        }
        setErrors({})
        setClaimedUsername(username)
    }

    return (
        <Form className="max-w-xs" errors={errors} onFormSubmit={(values) => claimUsername(String(values.username))}>
            <Input
                label="Username"
                name="username"
                required
                defaultValue="max"
                description="The usernames max and hoggy are taken."
            />
            <div className="flex items-center gap-3">
                <Form.Submit>Claim</Form.Submit>
                {claimedUsername && <span className="text-sm text-secondary">You are {claimedUsername}</span>}
            </div>
        </Form>
    )
}
