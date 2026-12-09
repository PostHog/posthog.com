import React from 'react'
import ThankYou from './Helpers'
import LastSessionRecap from './LastSessionRecap'
import OpenConversations from './OpenConversations'
import ShippingAndLearning from './ShippingAndLearning'

export default function LearnWithFriends(): JSX.Element {
    return (
        <section className="@container leading-normal">
            <h2 className="m-0 text-xl font-bold leading-7">Community</h2>
            <div className="[&>section:first-child]:mt-6">
                <ShippingAndLearning />
            </div>
            <OpenConversations />
            <LastSessionRecap />
            <ThankYou />
        </section>
    )
}
