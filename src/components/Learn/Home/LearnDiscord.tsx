import React from 'react'
import LiveOnDiscord from './LiveOnDiscord'
import MemberSpotlight from './MemberSpotlight'
import RecentDiscordConvos from './RecentDiscordConvos'

/** The Discord page at `/community/discord`, with no hero: who is live on the server (or what is up next), the Discorder of the week, then recent convos. */
export default function LearnDiscord(): JSX.Element {
    return (
        <>
            <LiveOnDiscord />
            <MemberSpotlight />
            <RecentDiscordConvos />
        </>
    )
}
