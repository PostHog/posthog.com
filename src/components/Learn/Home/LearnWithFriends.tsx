import React from 'react'
import ThankYou from './Helpers'
import InPersonEvents from './InPersonEvents'
import LastSessionRecap from './LastSessionRecap'
import LiveSessions from './LiveSessions'
import OpenConversations from './OpenConversations'
import ShippingAndLearning from './ShippingAndLearning'

export default function LearnWithFriends(): JSX.Element {
    return (
        <section className="@container leading-normal">
            <h2 className="m-0 text-xl font-bold leading-7">Community</h2>
            <div className="grid gap-x-8 @4xl:grid-cols-2 [&>*>section:first-child]:mt-6">
                <div className="@container min-w-0">
                    <LiveSessions />
                </div>
                <div className="@container min-w-0">
                    <InPersonEvents />
                </div>
            </div>
            <ShippingAndLearning />
            <OpenConversations />
            <LastSessionRecap />
            <ThankYou />
        </section>
    )
}
