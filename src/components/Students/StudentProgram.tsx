import React, { useRef, useState } from 'react'
import ReaderView from 'components/ReaderView'
import { useLearnSidebar } from 'components/Learn/Home/LearnSidebar'
import Link from 'components/Link'
import SEO, { buildProductStructuredData } from 'components/seo'
import { CallToAction, container, child } from 'components/CallToAction'
import { Accordion } from 'components/RadixUI/Accordion'
import { RoughAnnotation } from 'components/Code/RoughAnnotation'
import Input from 'components/OSForm/input'
import Textarea from 'components/OSForm/textarea'
import OSSelect from 'components/OSForm/select'
import CampusPhotoStack from 'components/Students/CampusPhotoStack'
import { CAMPUS_LOGOS, CLUBS } from 'components/Students/clubs'
import usePostHog from 'hooks/usePostHog'
import { HedgehogCodingGroup } from '@posthog/brand/hoggies'
import { IconCheck, IconGraduationCap } from '@posthog/icons'

// Same emphasis treatment as the /slack and /startups section headings.
const Highlight = ({ children }: { children: React.ReactNode }) => (
    <span className="bg-highlight p-0.5 font-bold text-red dark:text-yellow">{children}</span>
)

type Ambassador = {
    name: string
    campus: string
    href: string
    /** Headshot. Without one, the card shows the ambassador's initials. */
    photo?: string
    /** Shown across the top of the card. */
    title?: string
    /** From their post-event debrief, lightly trimmed of filler words. */
    quote?: string
}

// Club names and links come from CLUBS, keyed by campus.
const AMBASSADORS: Ambassador[] = [
    {
        name: 'Nicole Szeto',
        campus: 'UC Davis',
        href: 'https://www.linkedin.com/in/nicole-szeto-ns/',
        photo: 'https://res.cloudinary.com/dmukukwp6/image/upload/w_500,c_limit,q_auto,f_auto/nicole_957db838e7.png',
        quote: 'A lot of builders are just starting their careers, and they can get very nervous about showing up to events. PostHog makes everyone feel like they belong.',
    },
    {
        name: 'Sanmita Babu',
        campus: 'UC San Diego',
        href: 'https://www.linkedin.com/in/sanmita-babu/',
        photo: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/sanmita_733e566cda.jpeg',
        quote: 'It was not just the free stuff and the free food that had people coming. There is something unique about PostHog as a whole.',
    },
    {
        name: 'Kurtis Lin',
        campus: 'UC Irvine',
        href: 'https://www.linkedin.com/in/kurtis-lin/',
        photo: 'https://res.cloudinary.com/dmukukwp6/image/upload/w_500,c_limit,q_auto,f_auto/kurtis_229b062c61.png',
        quote: 'People had some great, more intimate conversations with the PostHog team, got to learn about building products and startups.',
    },
    {
        name: 'Sasha Skinderev',
        campus: 'UC Santa Cruz',
        href: 'https://www.linkedin.com/in/askinderev/',
        photo: 'https://res.cloudinary.com/dmukukwp6/image/upload/w_500,c_limit,q_auto,f_auto/sasha_e2caad1783.png',
        quote: 'The PostHog team brought such good energy and had everyone listening.',
    },
    {
        name: 'Evan Taylor',
        campus: 'Cal Poly SLO',
        href: 'https://www.linkedin.com/in/evan-l-taylor/',
        photo: 'https://res.cloudinary.com/dmukukwp6/image/upload/w_500,c_limit,q_auto,f_auto/evan_eacf1c7d02.jpeg',
        quote: "There's not a lot of companies that talk about getting a job in tech. It's mostly boilerplate advice. Everyone got a lot of value from talking to the PostHog team.",
    },
    {
        name: 'Samar Varma',
        campus: 'UC Davis',
        href: 'https://www.linkedin.com/in/samarv/',
        photo: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/samar_9315390aec.jpeg',
        title: '🐐 Founding ambassador',
        quote: 'Crazy to think that a cold email led to a university event at UC Davis. It feels very much like PostHog showed up for student builders.',
    },
]

const initials = (name: string): string =>
    name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()

// Nights that hosts ran or pitched in the first semester.
const FORMATS: { title: string; copy: string }[] = [
    { title: 'Mixer and talk', copy: 'Startups vs. big tech, when to raise, how products get built. Then hang out.' },
    { title: 'Demo day', copy: "Bring what you're building. Get feedback from people who ship for a living." },
    { title: 'Build night', copy: 'Dinner, laptops, and our team building next to you.' },
    { title: 'Showcase', copy: "Show who's actually using what you built, and how you got them there." },
]

// Who is applying. Sent with the application event as `applicant_type`.
const APPLICANT_TYPES = [
    { label: 'A student club or org', value: 'student_org' },
    { label: 'An incubator or entrepreneurship center', value: 'institution' },
    { label: 'A student, not part of an org yet', value: 'student' },
]

// Plain-text FAQ for schema.org FAQPage structured data. Keep in sync with the visible FAQ below.
const faqStructuredData = [
    {
        question: 'Who can apply?',
        answer: 'Student clubs and orgs, and campus incubators or entrepreneurship centers at STEM-forward universities across the US and Canada. You do not need to study computer science.',
    },
    {
        question: 'Do I need to be part of a club?',
        answer: 'It helps. The best hosts already run something on campus. If you do not, apply anyway and tell us which club you would team up with.',
    },
    {
        question: 'Do you do sponsorship tiers?',
        answer: 'No. We would rather show up than put a logo on a banner. Tell us what you are putting on and we will find a way to back it.',
    },
    {
        question: 'How many events do we need to run?',
        answer: 'One. If it goes well, we can do more.',
    },
    {
        question: 'Does it cost anything?',
        answer: 'No. We cover food, drinks, and merch.',
    },
    {
        question: 'Do I need to be starting a company?',
        answer: 'No. A class project, a side project, or something you build for fun all count.',
    },
    {
        question: 'What about PostHog credits?',
        answer: 'PostHog is free for most projects. If you are building a company that is less than 2 years old and has raised under $5m, check out PostHog for Startups.',
    },
    {
        question: 'Can I apply with my personal email?',
        answer: 'No. Use your school email, so we can confirm where you are.',
    },
]

// Visible FAQ, rendered with the same Accordion as /startups. Keep in sync with faqStructuredData above.
const faqItems = [
    {
        trigger: 'Who can apply?',
        content: (
            <p>
                Student clubs and orgs, and campus incubators or entrepreneurship centers at STEM-forward universities
                across the US and Canada. You don't need to study CS.
            </p>
        ),
    },
    {
        trigger: 'Do I need to be part of a club?',
        content: (
            <p>
                It helps. The best hosts already run something on campus. If you don't, apply anyway and tell us which
                club you'd team up with.
            </p>
        ),
    },
    {
        trigger: 'Do you do sponsorship tiers?',
        content: (
            <p>
                No. We'd rather show up than put a logo on a banner. Tell us what you're putting on and we'll find a way
                to back it.
            </p>
        ),
    },
    {
        trigger: 'How many events do we need to run?',
        content: <p>One. If it goes well, we can do more.</p>,
    },
    {
        trigger: 'Does it cost anything?',
        content: <p>No. We cover food, drinks, and merch.</p>,
    },
    {
        trigger: 'Do I need to be starting a company?',
        content: <p>No. A class project, a side project, or something you build for fun all count.</p>,
    },
    {
        trigger: 'What about PostHog credits?',
        content: (
            <p>
                PostHog is free for most projects. If you're building a company that's less than 2 years old and has
                raised under $5m, check out{' '}
                <Link to="/startups" state={{ newWindow: true }} className="underline font-semibold">
                    PostHog for Startups
                </Link>
                .
            </p>
        ),
    },
    {
        trigger: 'Can I apply with my personal email?',
        content: <p>No. Use your school email, so we can confirm where you are.</p>,
    },
]

// Campus application. Same pattern as CommunityIncubatorForm: the submission is a PostHog event,
// which downstream automations pick up. Keep the event name: automations key on it.
function CampusForm(): JSX.Element {
    const formRef = useRef<HTMLFormElement>(null)
    const [submitted, setSubmitted] = useState(false)
    const [touched, setTouched] = useState(false)
    const [applicantType, setApplicantType] = useState('')
    const posthog = usePostHog()

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (submitted) return
        const form = formRef.current
        const field = (name: string) =>
            (form?.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement | null)?.value || ''

        // The dropdown isn't a native form control, so validate it by hand.
        if (!applicantType) {
            setTouched(true)
            return
        }

        const email = field('email')
        if (!email) return
        const schoolName = field('school')

        // Also write identity to the person profile: the site runs person_profiles
        // 'identified_only', so without this anonymous applicants have no
        // person.properties.email for downstream automations to key on.
        posthog?.setPersonProperties?.({ email, name: field('name'), school: schoolName })
        posthog?.capture('student_mixer_application', {
            name: field('name'),
            email,
            school: schoolName,
            applicant_type: applicantType,
            // Optional field, so send the key only when the applicant filled it in.
            linkedin: field('linkedin') || undefined,
            org: field('org') || undefined,
            pitch: field('pitch'),
        })
        form?.reset()
        setSubmitted(true)
    }

    return (
        <form ref={formRef} onSubmit={handleSubmit} className="not-prose">
            <div className="mx-auto max-w-[700px] space-y-4 rounded-md border border-primary bg-primary p-6 shadow-sm">
                {!submitted ? (
                    <>
                        <Input label="Your name" name="name" type="text" direction="column" required />
                        <Input
                            label="Your club or org"
                            name="org"
                            type="text"
                            direction="column"
                            description="Leave blank if you're not part of one yet"
                        />
                        <Input
                            label="Your school email"
                            name="email"
                            type="email"
                            direction="column"
                            description="A .edu or other university-associated domain"
                            required
                        />
                        <Input label="Your school" name="school" type="text" direction="column" required />
                        <OSSelect
                            label="You are a..."
                            direction="column"
                            required
                            placeholder="Pick one..."
                            options={APPLICANT_TYPES}
                            value={applicantType}
                            onChange={(value) => {
                                setApplicantType(value)
                                setTouched(true)
                            }}
                            touched={touched}
                            error={touched && !applicantType ? 'Please pick one' : undefined}
                        />
                        <Textarea
                            label="What does your crew build, and what event would you put on?"
                            name="pitch"
                            direction="column"
                            description="Share links and whatever else you want us to know"
                            rows={3}
                            required
                        />
                        <Input
                            label="Your LinkedIn"
                            name="linkedin"
                            type="text"
                            direction="column"
                            description="Optional"
                            placeholder="linkedin.com/in/your-profile"
                        />
                        <button type="submit" disabled={submitted} className={container('primary', 'lg', 'full')}>
                            <span className={child('primary', 'full', '', 'lg')}>Send it</span>
                        </button>
                    </>
                ) : (
                    <div className="flex items-center justify-center space-x-2 rounded-full bg-green p-3 text-white">
                        <IconCheck className="size-6" />
                        <span>Got it. We'll be in touch soon.</span>
                    </div>
                )}
            </div>
        </form>
    )
}

export default function StudentProgram(): JSX.Element {
    // Shows the Learn sidebar on /on-campus?sidenav=learn
    const learnSidebar = useLearnSidebar()

    const heroBullets: React.ReactNode[] = [
        'Hosting an in-person mixer or campus competition with our team',
        '1:1 mentorship on how products and companies are built',
        <>
            $2,000 in cash and{' '}
            <Link to="/merch" state={{ newWindow: true }} className="underline">
                merch
            </Link>{' '}
            per campus event
        </>,
    ]

    const steps: React.ReactNode[] = [
        'You apply to host us',
        <>
            We pair you with someone from the{' '}
            <Link to="/people" state={{ newWindow: true }} className="font-semibold text-red dark:text-yellow">
                PostHog team
            </Link>
        </>,
        'You pick the format and run it your way.',
        <>
            We cover food, drinks, and a{' '}
            <Link to="/merch" state={{ newWindow: true }} className="font-semibold text-red dark:text-yellow">
                fresh fashion drop
            </Link>
            .
        </>,
    ]

    return (
        <>
            <SEO
                title="PostHog on Campus | For people who build"
                description="Bring the PostHog team to your campus. We cover food, drinks, and merch, and you meet the people building alongside you."
                image="/images/og/default.png"
                structuredData={buildProductStructuredData({
                    name: 'PostHog on Campus',
                    description:
                        'PostHog on Campus brings the PostHog team to universities for talks, demo days, and workshops to connect campus builders with the wider PostHog builder community.',
                    slug: 'on-campus',
                    faq: faqStructuredData,
                })}
            />
            <ReaderView
                leftSidebar={learnSidebar}
                hideLeftSidebar={!learnSidebar}
                hideSidebarSearch
                showQuestions={false}
                title="on-campus.md"
                hideTitle
            >
                {/* Centered column, same as /startups – the reader renders this page full-width otherwise */}
                <div className="max-w-4xl mx-auto">
                    <section className="not-prose w-full tracking-[-0.0125em]">
                        <div className="flex flex-col items-center gap-8 @2xl/reader-content:flex-row">
                            <div className="min-w-0 @2xl/reader-content:flex-1">
                                <p className="!m-0 mb-2 text-sm font-bold text-secondary">PostHog on Campus</p>
                                <h1 className="!mt-0 mb-4 text-2xl font-bold leading-tight @xl/reader-content:text-3xl @3xl/reader-content:text-4xl">
                                    For the builders hacking{' '}
                                    <RoughAnnotation
                                        type="highlight"
                                        color="rgba(48, 164, 108, 0.2)"
                                        strokeWidth={1}
                                        padding={2}
                                        delay={300}
                                        show
                                        className="whitespace-nowrap"
                                    >
                                        between classes
                                    </RoughAnnotation>
                                </h1>
                                <p className="mt-0 mb-3 text-pretty">
                                    PostHog on Campus brings our team (and <em>special guests</em>™) to your campus for
                                    events and networking. Are you part of a student builder club? Or involved with
                                    campus startup life?
                                </p>
                                <p className="mt-0 mb-2 text-pretty">
                                    <b>Let's find a way to spotlight you.</b> We can support you with:
                                </p>
                                <ul className="mb-6 list-none space-y-0.5 p-0 text-[15px]">
                                    {heroBullets.map((item, i) => (
                                        <li key={i} className="relative pl-5 text-pretty">
                                            <IconCheck className="absolute left-0 top-1 size-4 text-green" />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <div className="flex flex-wrap items-center gap-3">
                                    <CallToAction to="#campus" type="primary" size="md">
                                        Apply now
                                    </CallToAction>
                                    <span className="text-xs text-secondary italic">No PostHog account required</span>
                                </div>
                            </div>

                            <div className="w-full @2xl/reader-content:flex-[0_0_300px]">
                                <CampusPhotoStack />
                            </div>
                        </div>
                    </section>

                    <h3 className="mt-12">How it works</h3>
                    {/* Connected steps: a vertical line on narrow windows, a horizontal one on wide windows. */}
                    <ol className="not-prose m-0 mb-10 grid list-none gap-6 p-0 @2xl/reader-content:grid-cols-4 @2xl/reader-content:gap-4">
                        {steps.map((step, i) => (
                            <li key={i} className="relative pl-10 @2xl/reader-content:pl-0 @2xl/reader-content:pt-10">
                                {i < steps.length - 1 && (
                                    <span
                                        aria-hidden
                                        className="absolute left-[13px] top-7 -bottom-6 border-l-2 border-primary @2xl/reader-content:bottom-auto @2xl/reader-content:left-7 @2xl/reader-content:-right-4 @2xl/reader-content:top-[13px] @2xl/reader-content:border-l-0 @2xl/reader-content:border-t-2"
                                    />
                                )}
                                <span className="absolute left-0 top-0 flex size-7 items-center justify-center rounded-full bg-red text-sm font-bold text-white dark:bg-yellow dark:text-black">
                                    {i + 1}
                                </span>
                                <p className="m-0 text-[15px] leading-snug text-pretty">{step}</p>
                            </li>
                        ))}
                    </ol>

                    <h3>
                        Your whole club can be <Highlight>the ambassador</Highlight>
                    </h3>
                    <p>
                        Our ambassadors have always been the people already running something on campus: a CS club, a
                        founder community, an AI society, an incubator. Apply as an org, and your whole crew becomes
                        PostHog on Campus. Teaming up with another club? Even better, co-host a party.
                    </p>
                    <div className="not-prose my-6 grid grid-cols-2 gap-3 @2xl/reader-content:grid-cols-4">
                        {FORMATS.map(({ title, copy }) => (
                            <div key={title} className="rounded-md border border-primary bg-primary p-4">
                                <p className="m-0 font-bold">{title}</p>
                                <p className="m-0 mt-1 text-sm text-secondary">{copy}</p>
                            </div>
                        ))}
                    </div>

                    <h2 id="ambassadors" className="mb-4">
                        Meet our <Highlight>ambassadors</Highlight> and their clubs
                    </h2>
                    <div className="not-prose mb-10 grid grid-cols-2 gap-3 @3xl/reader-content:grid-cols-3">
                        {AMBASSADORS.map((ambassador) => {
                            const club = CLUBS[ambassador.campus]
                            return (
                                <figure key={ambassador.name} className="group m-0">
                                    <div className="relative aspect-square overflow-hidden rounded-lg border border-primary">
                                        {ambassador.photo ? (
                                            <img
                                                src={ambassador.photo}
                                                alt={`${ambassador.name}, ${club?.name ?? ambassador.campus}`}
                                                className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <span className="absolute inset-0 flex items-center justify-center bg-accent text-5xl font-bold tracking-tight text-secondary">
                                                {initials(ambassador.name)}
                                            </span>
                                        )}
                                        {ambassador.title && (
                                            <span className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 to-transparent px-3 pb-8 pt-3 text-xs font-semibold text-white">
                                                {ambassador.title}
                                            </span>
                                        )}
                                        {/* Club logo, with the university logo under it. */}
                                        <div className="absolute right-2 top-2 flex flex-col gap-1.5">
                                            {club && (
                                                <Link
                                                    to={club.href}
                                                    externalNoIcon
                                                    className="flex size-10 items-center justify-center overflow-hidden rounded-md bg-white p-1 shadow-md"
                                                >
                                                    <img
                                                        src={club.logo}
                                                        alt={`${club.name} logo`}
                                                        className="size-full object-contain"
                                                    />
                                                </Link>
                                            )}
                                            {CAMPUS_LOGOS[ambassador.campus] && (
                                                <span className="flex size-10 items-center justify-center overflow-hidden rounded-md bg-white p-1 shadow-md">
                                                    <img
                                                        src={CAMPUS_LOGOS[ambassador.campus]}
                                                        alt={`${ambassador.campus} logo`}
                                                        className="size-full object-contain"
                                                    />
                                                </span>
                                            )}
                                        </div>
                                        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-3 pb-3 pt-10 text-white">
                                            <Link
                                                to={ambassador.href}
                                                externalNoIcon
                                                className="block font-bold leading-tight text-white hover:underline"
                                            >
                                                {ambassador.name}
                                            </Link>
                                            <span className="text-xs text-white/80">
                                                {club && (
                                                    <>
                                                        <Link
                                                            to={club.href}
                                                            externalNoIcon
                                                            className="font-semibold text-white underline"
                                                        >
                                                            {club.name}
                                                        </Link>
                                                        {' · '}
                                                    </>
                                                )}
                                                {ambassador.campus}
                                            </span>
                                        </figcaption>
                                    </div>
                                    {ambassador.quote && (
                                        <blockquote className="m-0 mt-2 border-0 p-0 text-sm italic leading-snug text-secondary">
                                            &ldquo;{ambassador.quote}&rdquo;
                                        </blockquote>
                                    )}
                                </figure>
                            )
                        })}
                        {/* Open seat: always invites the reader in. */}
                        <Link
                            to="#campus"
                            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-primary text-center text-secondary transition-colors hover:bg-accent hover:text-primary"
                        >
                            <span className="text-3xl font-bold">+ You</span>
                            <span className="text-sm">Bring us to your campus</span>
                        </Link>
                    </div>

                    {/* Startup School callout – bordered accent card, matching the /startups CTA blocks. */}
                    <div
                        id="startup-school"
                        className="not-prose bg-accent border border-primary rounded-md p-4 @md/reader-content:p-6 my-6"
                    >
                        <h3 className="mt-0 mb-2 flex items-center gap-2.5 text-2xl font-bold">
                            <IconGraduationCap className="size-7 shrink-0 text-red dark:text-yellow" />
                            Get invited to Startup School
                        </h3>
                        <p className="m-0">
                            During the Summer, we host students at{' '}
                            <Link to="/hogpatch" className="text-red dark:text-yellow">
                                Hogpatch
                            </Link>{' '}
                            (our HQ) in SF normally reserved for YC founders for a few days of exciting events. Want in?{' '}
                            <Link className="text-red dark:text-yellow" to="#campus">
                                Apply below.
                            </Link>
                        </p>
                    </div>

                    <h3 id="campus">
                        Bring PostHog to your <Highlight>campus</Highlight>
                    </h3>
                    <div className="flex flex-col items-start gap-6 @2xl/reader-content:flex-row @2xl/reader-content:gap-8">
                        <div className="min-w-0 @2xl/reader-content:flex-1">
                            <p className="mt-0">
                                We love meeting builders on campus. Invite us to your club or org and we'll back you: a{' '}
                                <strong>$1,000 cash grant</strong> for food and drinks,{' '}
                                <strong>$1,000 in PostHog merch</strong> to give away, and a PostHog team member to
                                speak and hang out.
                            </p>
                            <p>
                                The best hosts already run something. A CS club, a founder community, an AI society, an
                                incubator. Sound like you?{' '}
                                <Link className="text-red dark:text-yellow" to="#campus">
                                    Apply below
                                </Link>{' '}
                                and tell us what you'd put on.
                            </p>
                        </div>
                        <div className="hidden @2xl/reader-content:flex @2xl/reader-content:flex-[0_0_200px] justify-center self-center">
                            <HedgehogCodingGroup
                                title="A group of hedgehogs coding together"
                                className="w-full max-w-[200px]"
                            />
                        </div>
                    </div>
                    <div className="my-6">
                        <CampusForm />
                    </div>

                    <h3>FAQ</h3>
                    <div className="not-prose mt-4">
                        <Accordion
                            type="multiple"
                            triggerClassName="!px-3 !py-2"
                            contentClassName="!px-3 !py-2.5 !text-base !leading-relaxed"
                            items={faqItems}
                        />
                    </div>
                </div>
            </ReaderView>
        </>
    )
}
