import React from 'react'
import Link from 'components/Link'
import { Emphasis } from 'components/UI/Emphasis'
import CloudinaryImage from 'components/CloudinaryImage'
import { useMixtapes } from 'hooks/useMixtapes'

const RecentMixtapes = () => {
    const { mixtapes } = useMixtapes({ limit: 3 })
    if (!mixtapes.length) return null
    return (
        <ul className="not-prose m-0 grid max-w-lg list-none gap-1.5 p-0">
            {mixtapes.map(({ id, attributes }) => (
                <li key={id} className="flex items-center gap-2">
                    <span aria-hidden className="text-lg leading-none">
                        💿
                    </span>
                    <Link to={`/fm?mixtape=${id}`} className="truncate font-semibold">
                        {attributes.title || 'Untitled mixtape'}
                    </Link>
                </li>
            ))}
        </ul>
    )
}

const BenefitsUnexpected: React.FC = () => {
    return (
        <section className="max-w-7xl mx-auto px-4 grid gap-12 xl:gap-16">
            <div className="-mb-4">
                <h2 className="text-center text-2xl @3xl:text-5xl mt-0 mb-2">
                    <Emphasis color="violet">Unexpected</Emphasis> benefits
                </h2>
                <p className="text-center font-semibold opacity-75 mb-0">Perks you'll only find here</p>
            </div>

            <div className="grid md:grid-cols-2 md:items-center gap-4 md:gap-8 lg:gap-12">
                <aside className="order-2 md:order-1">
                    <div className="overflow-hidden shadow-xl rounded relative -rotate-1 leading-[0]">
                        <CloudinaryImage
                            src="https://res.cloudinary.com/dmukukwp6/image/upload/flow_state_633b6584ca.jpg"
                            alt="A PostHog team member in a hoodie and headphones throwing up peace signs at their laptop"
                        />
                    </div>
                </aside>
                <div className="order-1 md:order-2 relative">
                    <h3 className="text-2xl mt-0 mb-2">
                        <Emphasis color="blue">Two meeting-free days</Emphasis> per week
                    </h3>
                    <p className="max-w-lg mb-3">
                        After extensive research, we've found the best way to ship fast is to have fewer meetings. Pop
                        in one of our <Link to="/fm">curated playlists</Link> and immerse yourself in the flow state.
                    </p>
                    <RecentMixtapes />
                </div>
            </div>

            <div className="grid md:grid-cols-2 items-start lg:items-center gap-4 md:gap-8 lg:gap-12">
                <div className="relative">
                    <h3 className="text-2xl mt-0 mb-2">
                        Company off-sites <Emphasis color="teal">in exotic locations</Emphasis>
                    </h3>
                    <p className="max-w-lg mb-3">
                        Each year we organize fully paid company off-sites. The highlight is the hackathon where we team
                        up to build things that aren't on our roadmap.
                    </p>

                    <p className="font-bold text-[15px] mb-1">Off-site history:</p>
                    <div className="grid md:inline-grid grid-cols-2 min-w-72 divide-y divide-primary text-sm [&_*]:py-1 md[&_*]:py-0.5">
                        <strong>Year</strong>
                        <strong className="!border-t-0">Location</strong>
                        <div>2020</div>
                        <div>Tuscany</div>
                        <div>2021</div>
                        <div>Portugal</div>
                        <div>2022</div>
                        <div>Iceland</div>
                        <div>2023</div>
                        <div>Aruba</div>
                        <div>2024</div>
                        <div>Mykonos</div>
                        <div>2025</div>
                        <div>Tulum</div>
                        <div>2026</div>
                        <div>Barbados</div>
                        <div>2027</div>
                        <div>
                            <span className="inline-block bg-accent rounded-[2px] text-sm w-16 h-[16px] relative top-[2px]"></span>
                        </div>
                    </div>
                </div>
                <aside>
                    <div className="overflow-hidden shadow-xl rounded relative rotate-1 leading-[0]">
                        <CloudinaryImage
                            src="https://res.cloudinary.com/dmukukwp6/image/upload/mykonos_46df79172b.png"
                            alt=""
                        />
                        <div className="absolute bottom-0 left-0 w-full text-white bg-gradient-to-b from-black/0 to-black/50 p-2 pt-8 text-sm">
                            Hackathoning poolside in Mykonos
                        </div>
                    </div>
                </aside>
            </div>

            <div className="grid md:grid-cols-2 md:items-center gap-4 md:gap-8 lg:gap-12">
                <aside className="order-2 md:order-1 relative">
                    <div className="overflow-hidden shadow-xl rounded relative -rotate-1 leading-[0]">
                        <CloudinaryImage
                            src="https://res.cloudinary.com/dmukukwp6/image/upload/dope_4aa60cc563.png"
                            alt=""
                        />
                        <div className="absolute bottom-0 left-0 w-full text-white bg-gradient-to-b from-black/0 to-black/70 p-2 pt-12 text-sm text-balance xl:text-wrap leading-tight">
                            <Link
                                href="https://maps.app.goo.gl/iYmWWo7C6Q7hBJa48"
                                externalNoIcon
                                className="text-white font-bold hover:!underline hover:text-white dark:hover:text-white"
                            >
                                Dope Roasting Co.
                            </Link>{' '}
                            in Athens, Greece – <em>was</em> a great place to build pages like this (RIP)
                        </div>
                    </div>
                </aside>
                <div className="order-1 md:order-2 relative">
                    <h3 className="text-2xl mt-0 mb-2">Co-working or café credits on us</h3>
                    <p className="max-w-lg mb-3">
                        If heading out to a co-working space or getting some overpriced coffee from boogie coffee shops
                        is how you do your best work, you get to charge it to your company card – everyone gets one.
                    </p>
                </div>
            </div>

            <div className="grid md:grid-cols-2 items-start lg:items-center md:gap-8 lg:gap-12">
                <div className="relative">
                    <h3 className="text-2xl mt-0 mb-2">
                        <Emphasis color="coral">Small team</Emphasis> off-sites
                    </h3>
                    <p className="max-w-lg mb-3">
                        You'll meet up with your small team somewhere fun periodically. Sometimes multiple small teams
                        get together. We have a special budget for you to do this.
                    </p>
                    <p>
                        Recent small team off-sites have been in Sicily, Lisbon, Santiago, Cartagena, Sedona (Arizona),
                        and Palm Springs (California).
                    </p>
                </div>
                <aside>
                    <div className="overflow-hidden shadow-xl rounded relative rotate-1 leading-[0]">
                        <CloudinaryImage
                            src="https://res.cloudinary.com/dmukukwp6/image/upload/offsite_cartagena_1dbe8516c2.jpg"
                            alt=""
                        />
                        <div className="absolute bottom-0 left-0 w-full text-white bg-gradient-to-b from-black/0 to-black/50 p-2 pt-8 text-sm">
                            The Feature Flags team at their off-site in Cartagena, Colombia
                        </div>
                    </div>
                </aside>
            </div>

            <div className="grid md:grid-cols-2 items-start md:items-center gap-4 md:gap-8 lg:gap-12">
                <aside className="order-2 md:order-1">
                    <div className="overflow-hidden shadow-xl rounded relative -rotate-1 leading-[0]">
                        <CloudinaryImage
                            src="https://res.cloudinary.com/dmukukwp6/image/upload/hogpatch_lounge_9c044f822a.jpg"
                            alt=""
                        />
                        <div className="absolute bottom-0 left-0 w-full text-white bg-gradient-to-b from-black/0 to-black/50 p-2 pt-8 text-sm">
                            Demo day at Hogpatch, our coworking space in San Francisco
                        </div>
                    </div>
                </aside>
                <div className="relative order-1 md:order-2">
                    <h3 className="text-2xl mt-0 mb-2">
                        Access to <Emphasis color="green">Hogpatch</Emphasis> and the{' '}
                        <Emphasis color="green">Hedgehouse</Emphasis>
                    </h3>
                    <p className="max-w-lg mb-3">
                        In San Francisco, <Link to="/handbook/people/hogpatch">Hogpatch</Link> is our coworking space,
                        where you'll often find YC founders and some of our team working together. In London, the
                        Hedgehouse is a house where you can both work and relax, giving you options for collaborative or
                        solo work in the city.
                    </p>
                </div>
            </div>
        </section>
    )
}

export default BenefitsUnexpected
