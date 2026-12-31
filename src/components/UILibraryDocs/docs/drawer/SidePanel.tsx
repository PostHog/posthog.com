import React from 'react'
import { Button } from 'components/UI/Button'
import { Drawer } from 'components/UI/Drawer'
import { Input } from 'components/UI/Input'

export default function DrawerSidePanel(): JSX.Element {
    return (
        <Drawer
            swipeDirection="right"
            trigger={<Button>Open side panel</Button>}
            title="Insight settings"
            description="Swipe right or press Escape to close this panel."
            footer={
                <>
                    <Drawer.Close>Cancel</Drawer.Close>
                    <Drawer.Close variant="primary">Save</Drawer.Close>
                </>
            }
        >
            <Input label="Name" defaultValue="Weekly active users" />
            <Input label="Description" defaultValue="Users with at least one pageview in 7 days" />
        </Drawer>
    )
}
