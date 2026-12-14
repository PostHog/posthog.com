import React from 'react'
import useTeam from 'hooks/useTeam'
import { TeamMember } from 'components/People'
import Description from 'components/Team/Description'
import TeamImage from 'components/Team/TeamImage'
import { StickerPineappleNo, StickerPineappleYes } from 'components/Stickers/Index'
import { Emphasis } from 'components/UI/Emphasis'
import { useCurrentProduct } from 'components/Products/ProductRedesign/context'
import { SectionHeading } from 'components/Products/ReaderViewProduct/helpers'

const noop = () => undefined

function Pineapple({ profiles }: { profiles: any[] }): JSX.Element | null {
    if (profiles.length === 0) return null
    const yes = Math.round(
        (profiles.filter(({ attributes }) => attributes.pineappleOnPizza).length / profiles.length) * 100
    )
    const saidYes = yes > 50
    const Sticker = saidYes ? StickerPineappleYes : StickerPineappleNo
    return (
        <div className="mt-8 flex items-center gap-3">
            <Sticker className="size-10 shrink-0" />
            <div className="text-sm">
                <p className="m-0 font-semibold">Pineapple on pizza?</p>
                <p className="m-0 italic text-secondary">
                    {saidYes ? yes : 100 - yes}% of this team said{' '}
                    <strong className={saidYes ? 'text-green' : 'text-red'}>{saidYes ? 'yes' : 'no'}</strong>!
                </p>
            </div>
        </div>
    )
}

export default function ProductTeam(): JSX.Element | null {
    const { teamSlug } = useCurrentProduct() ?? {}
    const { team } = useTeam({ slug: teamSlug }) as { team?: any }
    if (!team?.attributes) return null

    const { name, description, tagline, teamImage, crest, profiles, leadProfiles } = team.attributes
    const members: any[] = profiles?.data ?? []
    const isLead = (id: number) => leadProfiles?.data?.some((lead: any) => lead.id === id) ?? false
    const crestUrl = crest?.data?.attributes?.url
    const hasImage = !!teamImage?.image?.data

    return (
        <div className="@container">
            <div className={`grid items-center gap-8 ${hasImage ? '@3xl:grid-cols-2' : 'max-w-prose'}`}>
                <div>
                    <SectionHeading>
                        Meet the <Emphasis color="blue">{name.replace(/\s+team$/i, '')}</Emphasis> team
                    </SectionHeading>
                    <Description
                        description={description}
                        tagline={tagline}
                        editing={false}
                        values={{}}
                        handleChange={noop}
                    />
                    <Pineapple profiles={members} />
                </div>
                {hasImage && (
                    <TeamImage
                        values={{}}
                        setFieldValue={noop}
                        teamImage={teamImage}
                        editing={false}
                        sticker={crestUrl}
                    />
                )}
            </div>
            <ul className="m-0 mt-20 grid list-none grid-cols-2 gap-4 p-0 @2xl:grid-cols-3 @4xl:grid-cols-4">
                {[...members]
                    .sort((a, b) => Number(isLead(b.id)) - Number(isLead(a.id)))
                    .map(({ id, attributes }) => (
                        <li key={id}>
                            <TeamMember
                                avatar={{ url: attributes.avatar?.data?.attributes?.url }}
                                firstName={attributes.firstName}
                                lastName={attributes.lastName}
                                companyRole={attributes.companyRole}
                                country={attributes.country}
                                location={attributes.location}
                                squeakId={id}
                                color={attributes.color || 'yellow'}
                                biography={attributes.biography || ''}
                                pineappleOnPizza={attributes.pineappleOnPizza}
                                startDate={attributes.startDate}
                                isTeamLead={isLead(id)}
                                teams={attributes.teams}
                                viewingOwnTeam
                            />
                        </li>
                    ))}
            </ul>
        </div>
    )
}
