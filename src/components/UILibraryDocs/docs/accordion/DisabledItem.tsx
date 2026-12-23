import React from 'react'
import { Accordion } from 'components/UI/Accordion'

export default function AccordionDisabledItem(): JSX.Element {
    return (
        <Accordion className="max-w-xl">
            <Accordion.Item value="profile" title="Profile">
                Your name, email, and avatar.
            </Accordion.Item>
            <Accordion.Item value="notifications" title="Notifications">
                Email and Slack alerts.
            </Accordion.Item>
            <Accordion.Item value="billing" disabled title="Billing (admins only)">
                Plans and invoices.
            </Accordion.Item>
        </Accordion>
    )
}
