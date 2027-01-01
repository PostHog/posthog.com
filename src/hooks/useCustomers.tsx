import React from 'react'
import { useStaticQuery, graphql } from 'gatsby'

// Import PNG logos (not converted to React components)
import AirbusLogo from '../components/CustomerLogos/AirbusLogo'
import ArenaLogo from '../components/CustomerLogos/ArenaLogo'
import AssemblyAILogo from '../components/CustomerLogos/AssemblyAILogo'
import BrainboardLogo from '../components/CustomerLogos/BrainboardLogo'
import CarVerticalLogo from '../components/CustomerLogos/CarVerticalLogo'
import ClerkLogo from '../components/CustomerLogos/ClerkLogo'
import CloudPeekLogo from '../images/customers/CloudPeek_Final_Logo_Transparent.png'
import CloudPeekLogoDark from '../images/customers/CloudPeek_Full_Logo_-_White_Transparent.png'
import ContraLogo from '../components/CustomerLogos/ContraLogo'
import CreatifyLogo from '../images/customers/creatify-light.png'
import CreatifyLogoDark from '../images/customers/creatify-dark.png'
import ConvexLogo from '../components/CustomerLogos/ConvexLogo'
import ElevenLabsLogo from '../components/CustomerLogos/ElevenLabsLogo'
import ExaLogo from 'components/CustomerLogos/ExaLogo'
import FireworksAILogo from '../components/CustomerLogos/FireworksAILogo'
import GanksterLogo from '../components/CustomerLogos/GanksterLogo'
import GrantableLogo from '../components/CustomerLogos/GrantableLogo'
import GreptileLogo from '../components/CustomerLogos/GreptileLogo'
import HasuraLogo from '../components/CustomerLogos/HasuraLogo'
import HeadshotProLogo from '../components/CustomerLogos/HeadshotProLogo'
import HeygenLogo from '../components/CustomerLogos/HeygenLogo'
import HostAILogo from '../components/CustomerLogos/HostAILogo'
import CounterPressLogo from '../images/customers/counterpress-light.svg'
import CounterPressLogoDark from '../images/customers/counterpress-dark.svg'
import CroissantLogo from '../images/customers/croissant-light.png'
import CroissantLogoDark from '../images/customers/croissant-dark.png'
import DialogueLogo from '../components/CustomerLogos/DialogueLogo'
import JuiceboxLogo from '../components/CustomerLogos/JuiceboxLogo'
import JunoLogo from '../components/CustomerLogos/JunoLogo'
import MentionMeLogo from '../components/CustomerLogos/MentionMeLogo'
import MistralAILogo from '../components/CustomerLogos/MistralAILogo'
import MintlifyLogo from '../components/CustomerLogos/MintlifyLogo'
import NationalDesignStudioLogo from '../components/CustomerLogos/NationalDesignStudioLogo'
import NetdataLogo from '../components/CustomerLogos/NetdataLogo'
import OpenSaucedLogo from '../components/CustomerLogos/OpenSaucedLogo'
import PaperLogo from '../components/CustomerLogos/PaperLogo'
import PhantomLogo from '../components/CustomerLogos/PhantomLogo'
import PryLogo from '../components/CustomerLogos/PryLogo'
import PurpleWaveLogo from '../components/CustomerLogos/PurpleWaveLogo'
import QredLogo from '../components/CustomerLogos/QredLogo'
import RailwayLogo from '../components/CustomerLogos/RailwayLogo'
import RaycastLogo from '../components/CustomerLogos/RaycastLogo'
import RayfitLogoDark from '../images/customers/rayfitLogodark.png'
import RayfitLogoLight from '../images/customers/rayfitLogolight.png'
import RebtelLogo from '../components/CustomerLogos/RebtelLogo'
import ResearchGateLogo from '../components/CustomerLogos/ResearchGateLogo'
import ResendLogo from '../components/CustomerLogos/ResendLogo'
import RunableLogo from '../images/customers/runable-light.svg'
import RunableLogoDark from '../images/customers/runable-dark.svg'
import SignificaLogo from '../components/CustomerLogos/SignificaLogo'
import SoundBoostLogo from '../images/customers/soundboost-light.svg'
import SoundBoostLogoDark from '../images/customers/soundboost-dark.svg'
import SupedLogo from '../images/customers/suped-light.png'
import SupedLogoDark from '../images/customers/suped-dark.png'
import SpeakeasyLogo from '../components/CustomerLogos/SpeakeasyLogo'
import SquadSVenturesLogo from '../components/CustomerLogos/SquadSVenturesLogo'
import StartEngineLogo from '../components/CustomerLogos/StartEngineLogo'
import SupabaseLogo from '../components/CustomerLogos/SupabaseLogo'
import SynthflowLogo from '../images/customers/synthflow-light.png'
import SynthflowLogoDark from '../images/customers/synthflow-dark.png'
import TrustWalletLogo from '../components/CustomerLogos/TrustWalletLogo'
import UKGovtLogo from '../components/CustomerLogos/UKGovtLogo'
import VendastaLogo from '../components/CustomerLogos/VendastaLogo'
import WebshareLogo from '../components/CustomerLogos/WebshareLogo'
import WisprFlowLogo from 'components/CustomerLogos/WisprFlow'
import WittyWorksLogo from '../components/CustomerLogos/WittyWorksLogo'
import YCombinatorLogo from '../components/CustomerLogos/YCombinatorLogo'
import ZealotLogo from '../images/customers/zealot-light.png'
import ZealotLogoDark from '../images/customers/zealot-dark.png'
import useProducts from './useProducts'
import JaxxonLogo from 'components/CustomerLogos/JaxxonLogo'
import LegoraLogo from 'components/CustomerLogos/LegoraLogo'

export type CustomerLogo =
    | React.ComponentType<{ className?: string }>
    | {
          light: string
          dark: string
      }

export interface Customer {
    slug: string
    name: string
    toolsUsed: string[]
    toolsUsedHandles?: string[] // Original handles for product lookup
    industries?: string[]
    users?: string[]
    notes?: React.ReactNode
    logo?: CustomerLogo
    height?: number
    quotes?: Record<
        string,
        {
            name: string
            role: string
            image?: {
                thumb: string
                url?: string
            }
            products?: Record<string, string>
            quotes?: string[]
        }
    >
    yc?: string
    featured: boolean
    hasCaseStudy: boolean // Now always populated dynamically
}

interface BaseCustomer {
    name: string
    toolsUsed: string[]
    industries?: string[]
    users?: string[]
    notes?: React.ReactNode
    logo?: CustomerLogo
    legacyLogo?: string // Temporary until SVG component created
    legacyLogoDark?: string // Temporary until SVG component created
    height?: number
    quotes?: Record<
        string,
        {
            name: string
            role: string
            image?: {
                thumb: string
                url?: string
            }
            products?: Record<string, string>
            quotes?: string[]
        }
    >
    // YC batch, eg 'W20'. Only set when verified on ycombinator.com/companies
    yc?: string
    featured: boolean
}

// Note: height needs to be a Tailwind class. Use /customers for reference as that's where it's balanced out.
// Product customer slides also use these, but use the value with a multiplier to make them larger for that slide.
const CUSTOMER_DATA: Record<string, BaseCustomer> = {
    '4dayweek': {
        name: '4DayWeek',
        toolsUsed: ['product_analytics', 'feature_flags', 'experiments'],
        industries: ['Recruitment'],
        users: ['Marketing', 'Leadership', 'Founders'],
        notes: 'Job board',
        featured: false,
        // logo: 4DayWeekLogo, // TODO: Create SVG component
        legacyLogo:
            'https://res.cloudinary.com/dmukukwp6/image/upload/posthog.com/contents/images/customers/4dayweek/4dayweek-logo.png',
        legacyLogoDark:
            'https://res.cloudinary.com/dmukukwp6/image/upload/posthog.com/contents/images/customers/4dayweek/4dayweek-logo-dark.png',
        quotes: {
            phil_mcparlane: {
                name: 'Phil McParlane',
                role: 'Founder',
                image: {
                    thumb: '/images/customers/4dayweek_phil.jpg',
                },
                quotes: [
                    "I started testing, then I started tracking events and building dashboards too. I realized PostHog is something I've been looking for for a while — somewhere I can have all the tools and analytics I need all in one place.",
                ],
            },
        },
    },
    '11x': {
        name: '11x',
        toolsUsed: [
            'product_analytics',
            'session_replay',
            'feature_flags',
            'error_tracking',
            'ai_observability',
            'cdp',
            'data_warehouse',
            'posthog_ai',
        ],
        industries: ['AI'],
        users: ['Marketing', 'Leadership', 'Founders', 'Engineering'],
        notes: 'AI SDR',
        featured: false,
        // logo: 11xLogo, // TODO: Create SVG component
        legacyLogo: 'https://res.cloudinary.com/dmukukwp6/image/upload/11x_logo_light_8c7d326edb.png',
        legacyLogoDark: 'https://res.cloudinary.com/dmukukwp6/image/upload/11x_logo_dark_0934407584.png',
        quotes: {
            keith_fearon: {
                name: 'Keith Fearon',
                role: 'Head of Growth',
                image: {
                    thumb: '/images/customers/keith.jpg',
                },
                quotes: [
                    "I've introduced PostHog to so many parts of our workflow and it's become known as the ten-in-one product thing that helps us get so much done. It really does have it all.",
                ],
            },
        },
    },
    adauris: {
        name: 'Adauris',
        toolsUsed: ['experiments', 'session_replay', 'product_analytics'],
        industries: ['SaaS', 'Publishing'],
        users: ['Growth', 'Engineering', 'Product', 'Marketing'],
        notes: 'Generative AI audio',
        featured: false,
        // logo: AdaurisLogo, // TODO: Create SVG component
        legacyLogo:
            'https://res.cloudinary.com/dmukukwp6/image/upload/posthog.com/contents/images/customers/adauris/logo.png',
        legacyLogoDark:
            'https://res.cloudinary.com/dmukukwp6/image/upload/posthog.com/contents/images/customers/adauris/logo-dark.png',
        quotes: {
            varun_sharma: {
                name: 'Varun Sharma',
                role: 'Co-founder & CTO',
                image: {
                    thumb: '/images/customers/varun.jpg',
                },
                quotes: [
                    'I saw some engineers raving about PostHog and decided to check it out. I gave it a go, integrated it in a few minutes, and the team has just loved it ever since.',
                ],
            },
        },
    },
    airbus: {
        name: 'Airbus',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'surveys',
            'error_tracking',
            'logs',
            'cdp',
            'data_warehouse',
            'posthog_ai',
        ],
        // users: [], // TODO: Add users
        notes: 'They make airplanes',
        logo: AirbusLogo,
        height: 8,
        featured: true,
    },
    assemblyai: {
        name: 'AssemblyAI',
        yc: 'S17',
        toolsUsed: ['experiments', 'product_analytics'],
        industries: ['API Platform'],
        users: ['Leadership', 'Marketing', 'Engineering'],
        notes: 'Speech-to-text and audio intelligence API',
        logo: AssemblyAILogo,
        featured: false,
        height: 10,
        quotes: {
            alberto_santos: {
                name: 'Alberto Santos',
                role: 'Web & Brand Lead',
                image: {
                    thumb: '/images/customers/alberto.jpg',
                },
                products: {
                    product_analytics:
                        "Finally having a full view of what users do has helped us so much. It's helped us improve conversion, improve our support, and optimize the user journey through the platform.",
                },
                quotes: [
                    'PostHog helps us debug support issues, because we push errors to PostHog as events. It may not be exactly what PostHog was intended for, but it is really useful and shows how adaptable PostHog is.',
                ],
            },
        },
    },
    arena: {
        name: 'Arena',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'feature_flags',
            'experiments',
            'surveys',
            'error_tracking',
            'cdp',
            'data_warehouse',
            'posthog_ai',
        ],
        industries: ['LLMs'],
        users: ['Product', 'Engineering', 'Growth'],
        notes: 'AI model comparison platform',
        logo: ArenaLogo,
        height: 10,
        featured: true,
        quotes: {
            matt_hova: {
                name: 'Matt Hova',
                role: 'Member of Technical Staff',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/matt_hova_8c119a92ad.jpeg',
                },
                products: {
                    experiments:
                        "I can't recommend PostHog enough, especially if you're just getting started out. It really helped us move fast and we've been really happy with it as we continue to scale.",
                },
            },
            lily_dinh: {
                name: 'Lily Dinh',
                role: 'Growth Marketing Lead',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/lily_d_lmarena_7ce598fc8c.jpeg',
                },
                products: {
                    product_analytics:
                        "As a marketer, it's so important to understand which KPIs the company actually cares about. All of that data lives in PostHog. It's our source of truth for company performance.",
                },
            },
        },
    },
    brainboard: {
        name: 'Brainboard',
        yc: 'W22',
        toolsUsed: ['product_analytics', 'session_replay', 'feature_flags', 'experiments', 'ai_observability'],
        industries: ['SaaS', 'Devtool'],
        users: ['Product', 'Engineering', 'Growth', 'Marketing'],
        notes: 'Collaborative DevOps',
        logo: BrainboardLogo,
        featured: false,
        height: 14,
        quotes: {
            stephane_boghossian: {
                name: 'Stephane Boghossian',
                role: 'Growth Architect',
                image: {
                    thumb: '/images/customers/stephane.jpg',
                },
                quotes: [
                    "PostHog is the only tool that allows me to actually make changes and measure if they work or not. Other tools have nice graphs and such, but you can't do actionable things with them. You can with PostHog.",
                ],
            },
        },
    },
    carvertical: {
        name: 'carVertical',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'surveys',
            'error_tracking',
            'ai_observability',
            'cdp',
            'data_warehouse',
            'workflows_emails',
            'posthog_ai',
        ],
        industries: ['Automotive'],
        users: ['Growth', 'Engineering', 'Product'],
        notes: 'Vehicle history reports',
        logo: CarVerticalLogo,
        featured: false,
        height: 10,
        quotes: {
            aleksandras_nelkinas: {
                name: 'Aleksandras Nelkinas',
                role: 'Head of Product Engineering',
                image: {
                    thumb: '/images/customers/aleks.png',
                },
                products: {
                    feature_flags:
                        "Feature flags immediately bought a lot of value. What's really elegant is how flags interlink with product analytics too. We can see exactly how users react, when needed!",
                },
            },
        },
    },
    clerk: {
        name: 'Clerk',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'cdp',
            'data_warehouse',
            'posthog_ai',
        ],
        industries: ['SaaS'],
        // users: ['Product', 'Engineering'],
        notes: 'Identity and access management',
        logo: ClerkLogo,
        featured: true,
        height: 9,
    },
    cloudpeek: {
        name: 'CloudPeek',
        toolsUsed: ['product_analytics', 'error_tracking', 'logs', 'ai_observability', 'workflows_emails'],
        industries: ['Cybersecurity'],
        users: ['Engineering'],
        notes: 'Agentic AI platform for cybersecurity',
        featured: false,
        logo: {
            light: CloudPeekLogo,
            dark: CloudPeekLogoDark,
        },
        height: 10,
        quotes: {
            craig_hollington: {
                name: 'Craig Hollington',
                role: 'CTO',
                image: {
                    thumb: '/images/customers/craig-hollington.png',
                },
                quotes: [
                    "We're probably five to ten times faster at debugging now, and it's enabled us to collaboratively work on issues as a team in a way we just couldn't before.",
                    'We spot an exception in Error Tracking and pivot straight into Logs to understand the full context of what went wrong. That link between the two is huge for us.',
                    "We used to get exception logs come through on PostHog, and then I'd have to log onto the server manually and search our log files which were written locally.",
                    "We automatically get AI to write triage scripts and fire them to see what works, and then from there we review the log files to see what it did and what it didn't do.",
                ],
            },
        },
    },
    conductor: {
        name: 'Conductor',
        toolsUsed: ['product_analytics', 'feature_flags', 'cdp'],
        industries: ['Devtool'],
        notes: 'Cloud coding agents',
        logo: {
            light: 'https://res.cloudinary.com/dmukukwp6/image/upload/conductor_wordmark_dark_b51da32b43.svg',
            dark: 'https://res.cloudinary.com/dmukukwp6/image/upload/conductor_wordmark_light_9d1162725f.svg',
        },
        featured: true,
        height: 6,
    },
    contra: {
        name: 'Contra',
        toolsUsed: ['product_analytics', 'session_replay', 'feature_flags', 'cdp'],
        industries: ['SaaS'],
        users: ['Product', 'Engineering'],
        notes: 'Creative freelance marketplace',
        logo: ContraLogo,
        featured: false,
        height: 8,
        quotes: {
            allison_nulty: {
                name: 'Allison Nulty',
                role: 'Head of Product',
                image: {
                    thumb: '/images/customers/allison.jpg',
                },
                quotes: [
                    'A huge competitive advantage has been the ability to talk directly with PostHog engineers over Slack. We share feedback, ask questions, and make requests and always see a quick response time and thoughtful suggestions.',
                ],
            },
        },
    },
    convex: {
        name: 'Convex',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'cdp',
            'data_warehouse',
            'posthog_ai',
        ],
        industries: ['SaaS'],
        users: [],
        notes: 'Backend web app platform',
        logo: ConvexLogo,
        featured: true,
        height: 8,
    },
    creatify: {
        name: 'Creatify',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'surveys',
            'cdp',
            'data_warehouse',
            'posthog_ai',
        ],
        industries: ['AI'],
        users: ['Engineering', 'Leadership', 'Founders'],
        notes: 'AI video editor',
        logo: {
            light: CreatifyLogo,
            dark: CreatifyLogoDark,
        },
        height: 12,
        featured: false,
        quotes: {
            xin_zhou: {
                name: 'Xin Zhou',
                role: 'CTO',
                image: {
                    thumb: '/images/customers/creatify-xin.png',
                },
                products: {
                    web_analytics:
                        "I don't think I could ever go back to GA4 now that we've adopted PostHog. Web analytics gives us all the metrics we really care about. It is so much easier to use than GA4.",
                },
            },
        },
    },
    croissant: {
        name: 'Croissant',
        toolsUsed: ['product_analytics', 'web_analytics', 'session_replay', 'surveys', 'workflows_emails'],
        industries: ['SaaS'],
        users: ['Growth', 'Product', 'Marketing'],
        notes: 'Workspace finder',
        featured: false,
        logo: {
            light: CroissantLogo,
            dark: CroissantLogoDark,
        },
        height: 6,
        quotes: {
            jorge_lopez: {
                name: 'Jorge López',
                role: 'Growth',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/jorge_lopez_sarry_a9197f790d.jpeg',
                },
                products: {
                    workflows:
                        'Even at this early stage, Workflows is better for us than Zapier. It’s simpler, and it lets us move faster without adding another vendor to manage.',
                },
            },
        },
    },
    counterpress: {
        name: 'CounterPress',
        toolsUsed: ['product_analytics', 'session_replay', 'error_tracking', 'endpoints'],
        industries: ['SaaS', 'Publishing'],
        users: ['Engineering', 'Product'],
        notes: 'Publishing platform for sports journalism',
        featured: false,
        logo: {
            light: CounterPressLogoDark,
            dark: CounterPressLogo,
        },
        height: 6,
        quotes: {
            jay_collett: {
                name: 'Jay Collett',
                role: 'Founder & CTO',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/jay_collett_b9f458e7f0.jpeg',
                },
                products: {
                    endpoints:
                        'The endpoints API has given us a simple and efficient solution to the complicated and daunting prospect of building a platform to consume data and create endpoints.',
                },
                quotes: [
                    'Endpoints has effectively given us the power to keep up with them without spending a penny on analytics.',
                ],
            },
        },
    },
    dialogue: {
        name: 'Dialogue',
        toolsUsed: ['feature_flags', 'session_replay', 'ai_observability', 'cdp', 'product_analytics', 'posthog_slack'],
        industries: ['AI', 'Market research'],
        users: ['Engineering', 'Research'],
        notes: 'AI-moderated user and market research platform',
        featured: false,
        logo: DialogueLogo,
        height: 10,
        quotes: {
            aaron_lee: {
                // This is the author handle used in OSQuote
                name: 'Aaron Lee',
                role: 'Founding Engineer',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/aaron_lee_dialogue_375da79be0.png',
                },
                quotes: [
                    "I'll tag the PostHog Slack App and it saves me time. If there's many different issues, I'll ping PostHog everywhere. It runs through our product data, notifies me when it's done, and helps me move faster.",
                    "Every week, we tag @PostHog in Slack to check if our biggest clients ran into any issues. It's pretty good at finding them. It even spots rage clicks, which I thought was pretty cool.",
                    'I typically run multiple Claude terminals to parallelize my work as much as I can. The PostHog MCP makes it easy for us to do many things at once without interacting with the UI.',
                ],
            },
        },
    },
    elevenlabs: {
        name: 'ElevenLabs',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'surveys',
            'error_tracking',
            'ai_observability',
            'cdp',
            'data_warehouse',
            'workflows_emails',
            'posthog_ai',
        ],
        industries: ['AI'],
        users: ['Marketing', 'Growth', 'Engineering'],
        notes: 'AI voice generator',
        logo: ElevenLabsLogo,
        height: 8,
        featured: true,
        quotes: {
            sam_sklar: {
                name: 'Sam Sklar',
                role: 'Growth',
                image: {
                    thumb: '/images/customers/elevenlabs-sam.jpg',
                },
                products: {
                    feature_flags:
                        "During testing we monitor weekly retention especially. We've got a mobile app in TestFlight at the moment and we're tracking how it retains the users we invite to it. We want to make sure it's not a leaky bucket before we invite all our web users to try it out.",
                },
                quotes: [
                    "For a business like ours where we have so many different types of users, PostHog is amazing. It reins in the chaos to have everything in one place. Otherwise it's quite overwhelming to try and understand what's working and what's not.",
                ],
            },
        },
    },
    exa: {
        name: 'Exa',
        yc: 'S21',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'error_tracking',
            'cdp',
            'data_warehouse',
            'posthog_ai',
        ],
        industries: ['AI', 'Search'],
        users: ['Engineering', 'Product'],
        notes: 'Search API for AI products',
        logo: ExaLogo,
        height: 9,
        featured: true,
        quotes: {
            liam_hinzman: {
                name: 'Liam Hinzman',
                role: 'Engineer',
                products: {
                    posthog_ai:
                        "The best thing for me is PostHog AI. It's really nice to have it help with SQL queries when you're like 80-90% of the way there and it can finish them for you. If I get something wrong with one of my SQL operations, PostHog AI can just fix it up for me.",
                },
            },
        },
    },
    fastr: {
        name: 'Fastr',
        toolsUsed: ['product_analytics', 'web_analytics', 'session_replay', 'feature_flags', 'endpoints'],
        industries: ['E-commerce', 'MarTech'],
        users: ['Product', 'Marketing'],
        notes: 'A conversion rate optimization platform',
        featured: false,
        logo: {
            light: 'https://res.cloudinary.com/dmukukwp6/image/upload/FASTR_Logo_full_color_a8db0d8cb5.png',
            dark: 'https://res.cloudinary.com/dmukukwp6/image/upload/FASTR_Logo_white_3c093b166c.png',
        },
        height: 8,
        quotes: {
            ryan_breen: {
                name: 'Ryan Breen',
                role: 'CTO',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/Ryan_Breen_456ba746db.jpg',
                },
                quotes: [
                    "We love that you're nerd-friendly. You love being a kind of white-labeled substrate, just a fantastic platform for us to build on top of.",
                    "The reason Fastr can stamp out a custom dashboard for every customer is their agentic pipeline. Fastr's engineers don't click around the PostHog UI. They write Claude skills that go figure out the current PostHog API, generate the endpoints and materialized views a feature needs, and deploy them.",
                    "That's what shapes the Fastr UI. Instead of a chart library, Fastr drops customers into an AI conversation. They describe the question and the system pulls the answer out of the PostHog data Fastr has wired up for them.",
                ],
            },
        },
    },
    fireworksai: {
        name: 'Fireworks AI',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'error_tracking',
            'cdp',
            'data_warehouse',
            'posthog_ai',
        ],
        industries: ['AI'],
        notes: 'AI inference platform',
        logo: FireworksAILogo,
        height: 7,
        featured: true,
    },
    gankster: {
        name: 'Gankster',
        toolsUsed: ['posthog_ai', 'session_replay', 'product_analytics'],
        industries: ['Gaming'],
        users: ['Engineering', 'Growth', 'Marketing'],
        notes: 'Gaming platform',
        featured: false,
        logo: GanksterLogo,
        height: 10,
        quotes: {
            dan_rosenhain: {
                name: 'Dan Rosenhain',
                role: 'Co-founder',
                quotes: [
                    "We've made these sort of discoveries multiple times thanks to having all our data in PostHog — and this is why we're always so data driven. When you're making changes that drive a 5% improvement, you only need a few wins before things really start to snowball.",
                ],
            },
        },
    },
    'great-expectations': {
        name: 'Great Expectations',
        toolsUsed: ['product_analytics'],
        industries: ['SaaS', 'Data'],
        users: ['Growth', 'Engineering', 'Product', 'Marketing'],
        notes: 'Data quality SaaS platform',
        featured: false,
        // logo: GreatExpectationsLogo, // TODO: Create SVG component
        legacyLogo: 'https://res.cloudinary.com/dmukukwp6/image/upload/gx_logo_light_ce286f1955.png',
        legacyLogoDark: 'https://res.cloudinary.com/dmukukwp6/image/upload/gx_logo_dark_5a1dba99f7.png',
        quotes: {
            erica_howard: {
                name: 'Erica Howard',
                role: 'Marketing Project Manager',
                image: {
                    thumb: '/images/customers/erica.jpg',
                },
                products: {
                    product_analytics:
                        'I had always wanted a tool like PostHog that let me really follow user journeys and things like that. Other tools, like Google Analytics, just let you look at overall visitors. PostHog goes so much further!',
                },
            },
        },
    },
    grantable: {
        name: 'Grantable',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'surveys',
            'error_tracking',
            'ai_observability',
            'data_warehouse',
            'workflows_emails',
        ],
        industries: ['SaaS'],
        users: ['Data', 'Product', 'Marketing'],
        notes: 'AI compliance and grant writing',
        featured: false,
        logo: GrantableLogo,
        height: 6,
        quotes: {
            evan_ralliss: {
                name: 'Evan Ralliss',
                role: 'Head of Product & Growth',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/evan_rallis_08cffd54f7.jpeg',
                },
                products: {
                    workflows:
                        'PostHog Workflows just lives on top of the event data and the amazing user data you already have. The setup was incredibly easy.',
                },
            },
        },
    },
    kilocode: {
        name: 'KiloCode',
        toolsUsed: [
            'product_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'error_tracking',
            'ai_observability',
            'cdp',
            'data_warehouse',
        ],
        industries: ['AI'],
        users: ['Engineering', 'Product', 'Growth', 'Marketing'],
        notes: 'Open source AI coding platform',
        featured: false,
        logo: {
            light: 'https://res.cloudinary.com/dmukukwp6/image/upload/e_trim,q_auto,f_auto/kilocodelogo_93f0668287.png',
            dark: 'https://res.cloudinary.com/dmukukwp6/image/upload/e_trim,q_auto,f_auto/kilocodelogo_93f0668287.png',
        },
        height: 14,
        quotes: {
            job_rietbergen: {
                // This is the author handle used in OSQuote
                name: 'Job Rietbergen',
                role: 'Head of Growth',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/job_rietbergen_a86584acfc.jpeg',
                },

                quotes: [
                    "In other setups, you end up with four different tools–analytics, experiments, recordings,and they don't really talk to each other. With PostHog, you can actually see the full picture.",
                    "PostHog is really the connective tissue behind a lot of what we're doing. So many things depend on it, and it adapts as fast as the product does.",
                    "Everything we do is about speed. PostHog helps us move fast without losing visibility into what's actually happening.",
                ],
            },
        },
    },
    'legit-media': {
        name: 'Legit Media',
        toolsUsed: ['endpoints', 'product_analytics', 'session_replay', 'feature_flags'],
        industries: ['News and Media'],
        users: ['Engineering', 'Marketing'],
        notes: 'Network of news websites across Africa',
        featured: false,
        logo: {
            light: 'https://res.cloudinary.com/dmukukwp6/image/upload/legit_logo_ad1569a0cd.png',
            dark: 'https://res.cloudinary.com/dmukukwp6/image/upload/legit_logo_ad1569a0cd.png',
        },
        height: 8,
        quotes: {
            andrey_tovstonog: {
                name: 'Andrey Tovstonog',
                role: 'CTO',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/andrey_headshot_b9a99442ec.png',
                },
                quotes: [
                    "About 1 out of 7 requests was successful. Before switching to Endpoints, during the last few weeks we weren't able to get any reports at all — the API was constantly responding that it was too busy and couldn't process our requests.",
                    'The requests started to be processed much faster, and the response stability improved significantly.',
                    'Previously, marketers had to manually gather all this information from different PostHog dashboards. After automation, everything is now consolidated and available in a single place, and they spend their time analyzing the results instead of searching for the right data.',
                ],
            },
        },
    },
    greptile: {
        name: 'Greptile',
        yc: 'W24',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'cdp',
            'data_warehouse',
            'posthog_ai',
        ],
        industries: ['SaaS'],
        // users: ['Engineering', 'Product'],
        notes: 'AI code reviewer',
        logo: GreptileLogo,
        featured: true,
        height: 10,
    },
    groove: {
        name: 'Groove',
        toolsUsed: ['experiments', 'product_analytics', 'surveys'],
        industries: ['Support'],
        users: ['Engineering', 'Leadership', 'Founders'],
        notes: 'Help desk platform',
        featured: false,
        // logo: GrooveLogo, // TODO: Create SVG component
        legacyLogo:
            'https://res.cloudinary.com/dmukukwp6/image/upload/posthog.com/contents/images/customers/groove/logo.png',
        legacyLogoDark:
            'https://res.cloudinary.com/dmukukwp6/image/upload/posthog.com/contents/images/customers/groove/logo-dark.png',
        quotes: {
            alex_turnbull: {
                name: 'Alex Turnbull',
                role: 'Founder',
                image: {
                    thumb: '/images/customers/alex.jpg',
                },
                quotes: [
                    'Our developers loved PostHog the more they got into it. They could see that it was super flexible, and they saw the value in the data stack. All of us are super happy with it!',
                ],
            },
        },
    },
    hasura: {
        name: 'Hasura',
        toolsUsed: ['product_analytics', 'session_replay'],
        industries: ['Devtool'],
        users: ['Engineering', 'User Experience', 'Marketing'],
        notes: 'Open source GraphQL engine',
        logo: HasuraLogo,
        featured: true,
        height: 10,
    },
    headshotpro: {
        name: 'HeadshotPro',
        toolsUsed: ['product_analytics', 'feature_flags', 'data_warehouse'],
        industries: ['AI'],
        users: ['Growth', 'Engineering', 'Product'],
        notes: 'AI photo generator',
        logo: HeadshotProLogo,
        featured: false,
        height: 10,
        quotes: {
            danny_postma: {
                name: 'Danny Postma',
                role: 'Founder',
                products: {
                    data_warehouse:
                        'Honestly, my advice to new users would be: pull in everything you can. Avoid the clutter and the platform switching. Get it all into PostHog and it makes it so much easier to work with.',
                },
                quotes: [
                    'Once we had the data in PostHog, we realized it was actually a very profitable channel for us and we quickly started it back up. Now, we make sure to put everything in PostHog.',
                ],
            },
        },
    },
    heygen: {
        name: 'Heygen',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'surveys',
            'ai_observability',
            'cdp',
            'data_warehouse',
            'posthog_ai',
        ],
        // users: [], // TODO: Add users
        notes: 'AI video generator',
        logo: HeygenLogo,
        featured: true,
        height: 12,
    },
    hostai: {
        name: 'HostAI',
        yc: 'W24',
        toolsUsed: ['product_analytics', 'session_replay', 'feature_flags', 'ai_observability'],
        industries: ['AI'],
        users: ['Engineering', 'Leadership', 'Founders'],
        notes: 'AI for vacation rentals managers',
        featured: false,
        logo: HostAILogo,
        height: 12,
        quotes: {
            punn_kam: {
                name: 'Punn Kam',
                role: 'Co-founder',
                image: {
                    thumb: '/images/customers/punn-kam.jpeg',
                },
                products: {
                    ai_observability:
                        "PostHog and LangFuse enable us to spot early signs of dissatisfaction with our app. So far, we've been able to reach out to 10 customers and prevent them from churning because of this.",
                },
            },
        },
    },
    jaxxon: {
        name: 'Jaxxon',
        toolsUsed: ['product_analytics', 'session_replay', 'feature_flags', 'experiments', 'error_tracking'],
        industries: ['Fashion'],
        // users: ['Engineering', 'Leadership', 'Founders'],
        notes: "Men's chains & accessories",
        featured: false,
        logo: JaxxonLogo,
        height: 12,
    },
    juicebox: {
        name: 'Juicebox',
        yc: 'S22',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'surveys',
            'error_tracking',
            'cdp',
            'data_warehouse',
            'workflows_emails',
            'posthog_ai',
        ],
        industries: ['AI'],
        users: ['Engineering', 'Leadership', 'Founders'],
        notes: 'AI recruitment platform',
        featured: false,
        logo: JuiceboxLogo,
        height: 10,
        quotes: {
            david_paffenholz: {
                name: 'David Paffenholz',
                role: 'Co-founder & CEO',
                image: {
                    thumb: '/images/customers/david-paffenholz.jpeg',
                },
                products: {
                    ai_observability:
                        'Speed is crucial to our user experience. We now have the ability to see which specific prompt has biggest impact on latency.',
                },
            },
        },
    },
    juno: {
        name: 'Juno',
        toolsUsed: ['error_tracking', 'product_analytics'],
        industries: ['Healthcare', 'AI'],
        users: ['Engineering', 'Product'],
        notes: 'AI health assistant for chronic illness',
        featured: false,
        logo: JunoLogo,
        height: 10,
        quotes: {
            marshall_gould: {
                name: 'Marshall Gould',
                role: 'CEO',
                image: {
                    thumb: '/images/customers/marshall-gould.jpeg',
                },
                products: {
                    self_driving:
                        "It's incredible that these agents can run autonomously to identify these things. You wake up in the morning and there are PRs waiting for you. All you have to do is review and merge.",
                },
            },
        },
    },
    'mention-me': {
        name: 'Mention Me',
        toolsUsed: [
            'product_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'surveys',
            'ai_observability',
        ],
        industries: ['Marketing platform'],
        users: ['Product', 'Engineering', 'User Experience'],
        notes: 'Marketing referral campaigns',
        logo: MentionMeLogo,
        featured: false,
        height: 10,
        quotes: {
            joe_saunderson: {
                name: 'Joe Saunderson',
                role: 'Software Engineer',
                image: {
                    thumb: '/images/customers/joe.png',
                },
                quotes: [
                    'We looked at Amplitude, Mixpanel and Pendo and not only were they far too expensive but it was also very unclear how they worked in terms of data privacy.',
                ],
            },
            anca_filip: {
                name: 'Anca Filip',
                role: 'Head of Product',
                image: {
                    thumb: '/images/customers/anca.png',
                },
                products: {
                    product_analytics:
                        "PostHog has helped us improve our product and get a much better understanding of our users than we've ever been able to before.",
                },
            },
        },
    },
    legora: {
        name: 'Legora',
        toolsUsed: ['product_analytics', 'cdp', 'posthog_ai'],
        industries: ['AI', 'Legal'],
        notes: 'AI platform for lawyers',
        featured: false,
        logo: LegoraLogo,
        height: 8,
    },
    mintlify: {
        name: 'Mintlify',
        yc: 'W22',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'surveys',
            'error_tracking',
            'data_warehouse',
            'posthog_ai',
        ],
        industries: ['SaaS', 'Devtool'],
        users: ['Leadership', 'Engineering', 'Product'],
        notes: 'Product and technical docs',
        logo: MintlifyLogo,
        featured: false,
        height: 10,
        quotes: {
            han_wang: {
                name: 'Han Wang',
                role: 'Founder & CEO',
                image: {
                    thumb: '/images/customers/han.png',
                },
                quotes: [
                    "You can quote me on this: PostHog is awesome. It's a great tool. I've used a bunch of different analytics platforms in the past and PostHog stands out for its developer friendliness and user experience. I really, really love it.",
                ],
            },
        },
    },
    mistralai: {
        name: 'Mistral AI',
        toolsUsed: ['product_analytics', 'feature_flags'],
        // users: [], // TODO: Add users
        notes: 'Open source LLMs',
        logo: MistralAILogo,
        height: 12,
        featured: true,
    },
    nationaldesignstudio: {
        name: 'National Design Studio',
        toolsUsed: ['product_analytics', 'error_tracking'],
        // users: [], // TODO: Add users
        notes: 'Design studio of the US Government',
        logo: NationalDesignStudioLogo,
        featured: true,
        height: 11,
    },
    netdata: {
        name: 'Netdata',
        toolsUsed: ['product_analytics', 'session_replay', 'feature_flags', 'cdp', 'data_warehouse'],
        industries: ['SaaS', 'Devtool'],
        users: ['Product', 'Engineering'],
        notes: 'Open source monitoring',
        logo: NetdataLogo,
        height: 8,
        featured: false,
        quotes: {
            andy_maguire: {
                name: 'Andy Maguire',
                role: 'Analytics & Machine Learning Lead',
                image: {
                    thumb: '/images/customers/andrewmaguire.jpeg',
                },
                products: {
                    product_analytics:
                        "I just trust that, when PostHog does something, it will do it the right way because it's not just open source code, it's all developed in the open too. You'd never get that modern thinking with the likes of Mixpanel, or other more 'Old School' platforms.",
                },
            },
        },
    },
    octomind: {
        name: 'Octomind',
        toolsUsed: ['experiments', 'surveys', 'product_analytics', 'web_analytics'],
        industries: ['Devtool', 'SaaS'],
        users: ['Marketing'],
        notes: 'AI-powered end-to-end testing',
        featured: false,
        // logo: OctomindLogo, // TODO: Create SVG component
        legacyLogo: 'https://res.cloudinary.com/dmukukwp6/image/upload/octomind_logo_dark_a89deeee90.png',
        legacyLogoDark: 'https://res.cloudinary.com/dmukukwp6/image/upload/octomind_logo_673e0ed777.png',
        quotes: {
            maria_zahorcova: {
                name: 'Maria Zahorcova',
                role: 'Chief Marketing Officer',
                image: {
                    thumb: '/images/customers/maria_octomind.jpg',
                },
                products: {
                    web_analytics:
                        'PostHog helped us understand our users and that we have a lot more global impact than we thought. We have a lot more users in the US than we expected, for example. This is something every marketer needs to understand: who are your users and where are they coming from?',
                },
            },
        },
    },
    opensauced: {
        name: 'OpenSauced',
        toolsUsed: ['product_analytics', 'feature_flags'],
        industries: ['SaaS', 'Devtool'],
        users: ['Leadership', 'Investors', 'Founders', 'Marketing', 'Design', 'Engineering'],
        notes: 'Open source contribution tracker',
        logo: OpenSaucedLogo,
        featured: false,
        height: 10,
        quotes: {
            brian_douglas: {
                name: 'Brian Douglas',
                role: 'Founder & CEO',
                quotes: [
                    "I actually added PostHog to OpenSauced even before we started raising money. That ended up being one of the best things I'd ever done too, because I could track the weekly active users in some of the default insights. It helped me validate the idea even before we started raising and building the team.",
                ],
            },
        },
    },
    paper: {
        name: 'Paper',
        toolsUsed: ['product_analytics', 'web_analytics', 'session_replay', 'error_tracking', 'data_warehouse'],
        industries: ['SaaS'],
        users: ['Leadership', 'Product', 'Engineering'],
        notes: 'Design tool',
        logo: PaperLogo,
        featured: true,
        height: 11,
    },
    phantom: {
        name: 'Phantom',
        toolsUsed: ['data_warehouse', 'feature_flags'],
        industries: ['Cryptocurrency & blockchain'],
        users: ['Leadership', 'Product', 'Engineering'],
        notes: 'Crypto wallet',
        logo: PhantomLogo,
        featured: false,
        height: 10,
        quotes: {
            francesco_agosti: {
                name: 'Francesco Agosti',
                role: 'CTO & Co-founder',
                image: {
                    thumb: '/images/customers/francesco.jpg',
                },
                products: {
                    feature_flags:
                        "Feature flags are really, really critical for us and you don't see them as a feature in other analytics tools. They are very valuable though, because you can often use feature flag data to make other product decisions.",
                },
                quotes: [
                    'I liked how PostHog was open-source and how it just worked out of the box from the get-go. It lets you use your own database and it was really easy to deploy and get going.',
                ],
            },
        },
    },
    pry: {
        name: 'Pry',
        yc: 'W21',
        toolsUsed: ['product_analytics', 'session_replay'],
        industries: ['Financial planning software'],
        users: ['Leadership', 'Product', 'Engineering'],
        notes: 'Financial planning for SMBs, acquired by Brex',
        logo: PryLogo,
        height: 8,
        featured: false,
        quotes: {
            andy_su: {
                name: 'Andy Su',
                role: 'Founder and CEO',
                image: {
                    thumb: '/images/customers/andy.jpeg',
                },
                products: {
                    product_analytics:
                        "For us, PostHog isn't just about making decisions. A lot of our product and marketing ideas come from looking at the analytics too. There are things you don't even think of until you see the data.",
                },
            },
        },
    },
    posthog: {
        name: 'PostHog',
        yc: 'W20',
        toolsUsed: [
            'web_analytics',
            'product_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'surveys',
            'data_warehouse',
            'error_tracking',
            'cdp',
            'posthog_ai',
        ],
        notes: <>Would it be clever or lame if we included our own company here?</>,
        logo: {
            light: '/brand/posthog-logo.svg',
            dark: '/brand/posthog-logo-white.svg',
        },
        height: 10,
        featured: true,
    },
    purplewave: {
        name: 'Purple Wave',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'surveys',
            'cdp',
            'data_warehouse',
            'posthog_ai',
        ],
        industries: ['E-commerce'],
        users: ['Product'],
        notes: 'Heavy duty equipment marketplace',
        logo: PurpleWaveLogo,
        height: 24,
        featured: false,
        quotes: {
            matt_amick: {
                name: 'Matt Amick',
                role: 'Product Owner',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/purplewave_matt_175a82bf75.jpg',
                },
                products: {
                    surveys:
                        'I love everything about PostHog from the design to the culture, just everything. When the team launched the surveys beta and we could make no-code surveys and have everything in one place too? That was just phenomenal.',
                },
            },
        },
    },
    qred: {
        name: 'Qred',
        toolsUsed: [
            'product_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'surveys',
            'error_tracking',
            'cdp',
            'data_warehouse',
        ],
        industries: ['Fintech'],
        users: ['Engineering', 'Product', 'Marketing'],
        notes: 'Business loans and financial services',
        featured: false,
        logo: QredLogo,
        height: 8,
        quotes: {
            lezgin_zilan: {
                name: 'Lezgin Zilan',
                role: 'CTO',
                image: {
                    thumb:
                        'https://res.cloudinary.com/dmukukwp6/image/upload/w_500,c_limit,q_auto,f_auto/pasted_image_2025_11_10_T20_01_06_489_Z_deeb25027d.png',
                },
                quotes: [
                    'One thing I have to say is that PostHog’s support is awesome. There’s no outsourced first line or call centers — you get real answers fast, straight from the actual engineers. If you find a bug, they show you the GitHub issue and you can literally watch it get fixed. I love that.',
                ],
                products: {
                    mcp: "Hell yes, I'd recommend PostHog. […] Especially the MCP.",
                },
            },
        },
    },
    qubs: {
        name: 'Qubs',
        toolsUsed: [
            'endpoints',
            'error_tracking',
            'feature_flags',
            'product_analytics',
            'session_replay',
            'surveys',
            'ai_observability',
            'data_warehouse',
        ],
        industries: ['Ad Tech', 'Hospitality', 'Digital Signage'],
        users: ['Engineering'],
        notes: 'A digital menu platform with its own ad network',
        featured: false,
        logo: {
            light: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/qubs_logo_black_2x_c4ca11cba9.png',
            dark:
                'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/qubs_logo_white_outline_2x_5430c8f472.png',
        },
        height: 10,
        quotes: {
            gheorghe_avram: {
                name: 'Gheorghe Avram',
                role: 'CTO',
                image: {
                    thumb:
                        'https://res.cloudinary.com/dmukukwp6/image/upload/w_500,c_limit,q_auto,f_auto/Gheorghe_headshot_96a950e3d6.png',
                },
                quotes: [
                    'This is the true power of PostHog, they give us the freedom to use our data wherever we want to, without the complexity of managing the infrastructure.',
                ],
            },
        },
    },
    raycast: {
        name: 'Raycast',
        yc: 'W20',
        toolsUsed: ['product_analytics', 'feature_flags', 'data_warehouse', 'posthog_ai'],
        // industries: [], // TODO: Add industries
        // users: [], // TODO: Add users
        notes: 'The MacOS Spotlight that Apple should have built',
        logo: RaycastLogo,
        featured: true,
        height: 11,
    },
    rayfit: {
        name: 'RayFit',
        toolsUsed: ['product_analytics', 'feature_flags', 'data_warehouse', 'posthog_ai'],
        industries: ['Fitness'],
        users: ['Product', 'Engineering'],
        notes: 'AI personal training app',
        quotes: {
            alan_yang: {
                name: 'Alan Yang',
                role: 'Full Stack Engineering Leader',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/q_auto,f_auto/alan_yang_1611287c98.png',
                },
                products: {
                    posthog_ai:
                        "We're evolving our data model and events all the time, so having an easy way to explore what's there is incredibly valuable. PostHog AI helps our product engineers build dashboards without needing to understand PostHog in depth — and it gives them real ownership over feature performance.",
                },
            },
        },
        logo: {
            light: RayfitLogoLight,
            dark: RayfitLogoDark,
        },
        featured: false,
        height: 6,
    },
    railway: {
        name: 'Railway',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'cdp',
            'data_warehouse',
            'workflows_emails',
            'posthog_ai',
        ],
        industries: ['Devtool'],
        notes: 'Cloud infrastructure platform',
        logo: RailwayLogo,
        featured: true,
        height: 8,
    },
    runable: {
        name: 'Runable',
        toolsUsed: [
            'product_analytics',
            'session_replay',
            'feature_flags',
            'error_tracking',
            'logs',
            'ai_observability',
            'data_warehouse',
            'cdp',
        ],
        industries: ['AI'],
        users: ['Engineering', 'Growth'],
        notes: 'AI agent platform for small business owners',
        featured: false,
        logo: {
            light: RunableLogo,
            dark: RunableLogoDark,
        },
        height: 8,
        quotes: {
            ankit_kumar: {
                // This is the author handle used in OSQuote
                name: 'Ankit Kumar',
                role: 'Software Development Engineer',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/Ankit_caa4201fc2.png',
                },
                quotes: [
                    'All decisions are driven by PostHog metrics. It gives us the direction when something is failing or impacts a specific event that really helps us a lot.',
                ],
            },
            eshaan_pawan: {
                name: 'Eshaan Pawan',
                role: 'Head of Growth',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/Eshaan_dfad398910.png',
                },
                quotes: [
                    "I don't need to leave the PostHog ecosystem often. I get almost everything I need on PostHog, which makes it easy for me to make a lot of decisions very fast.",
                    'Instead of using 10 different data layers, data providers, and data collectors, you can just use PostHog.',
                ],
            },
        },
    },
    synthflow: {
        name: 'Synthflow',
        toolsUsed: [
            'mcp_analytics',
            'ai_observability',
            'product_analytics',
            'inbox',
            'feature_flags',
            'error_tracking',
            'cdp',
            'posthog_slack',
        ],
        industries: ['AI'],
        users: ['Engineering', 'Product'],
        notes: 'AI voice agents that answer and make phone calls.',
        featured: false,
        logo: {
            light: SynthflowLogo,
            dark: SynthflowLogoDark,
        },
        height: 8,
        quotes: {
            fionn_delahunty: {
                // This is the author handle used in OSQuote
                name: 'Fionn Delahunty',
                role: 'Head of Product',
                image: {
                    thumb:
                        'https://res.cloudinary.com/dmukukwp6/image/upload/Fionn_Delahaunty_customer_story_8e75e57847.jpeg',
                },
                quotes: [
                    "There's some things you roll out that you have prior experience of rolling out. So you have a hypothesis about how customers will use them. I was curious from a product perspective how our users would use our MCP.",
                ],
            },
        },
    },
    rebtel: {
        name: 'Rebtel',
        toolsUsed: ['product_analytics', 'web_analytics', 'feature_flags', 'experiments', 'cdp', 'data_warehouse'],
        industries: ['Telecom'],
        users: ['Data'],
        notes: 'International calling and messaging',
        logo: RebtelLogo,
        featured: false,
        height: 10,
        quotes: {
            chandan_singh: {
                name: 'Chandan Singh',
                role: 'Head of Data',
                quotes: [
                    "Unlike other tools, PostHog's product offered us a way to get immediate value now and a clear roadmap to increase our adoption later.",
                    "Using PostHog lets us stay flexible. We didn't want a months-long migration project. We wanted to integrate quickly and run experiments now, while also having room to grow later without having to start the whole process again.",
                ],
            },
        },
    },
    researchgate: {
        name: 'ResearchGate',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'error_tracking',
        ],
        industries: ['Science', 'Social network'],
        users: ['Growth', 'Engineering', 'Product', 'Marketing'],
        notes: "World's largest professional network for scientists",
        logo: ResearchGateLogo,
        height: 8,
        featured: true,
        quotes: {
            paul_mccloud: {
                name: 'Paul McCloud',
                role: 'Head of Product Engineering',
                image: {
                    thumb: '/images/customers/paul_mccloud.jpg',
                },
                quotes: [
                    "Something I didn't get at the start was the clip at which PostHog adds new products. What you don't really understand until you've experienced it is that, because all these tools are built on the same fundamental architecture, the value of PostHog becomes exponential as new tools get connected!",
                ],
            },
        },
    },
    resend: {
        name: 'Resend',
        yc: 'W23',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'error_tracking',
            'data_warehouse',
            'posthog_ai',
        ],
        notes: 'Email delivery service',
        logo: ResendLogo,
        featured: true,
        height: 7,
    },
    significa: {
        name: 'Significa',
        toolsUsed: ['product_analytics', 'web_analytics', 'session_replay'],
        industries: ['Agency'],
        users: ['Marketing'],
        notes: 'Digital agency',
        logo: SignificaLogo,
        height: 12,
        featured: false,
        quotes: {
            tomas_gouveia: {
                name: 'Tomás Gouveia',
                role: 'Digital Marketer',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/significa_tomas_thumb_51eaed534c.jpg',
                    url: 'https://res.cloudinary.com/dmukukwp6/image/upload/significa_tomas_baced563d7.jpg',
                },
                products: {
                    web_analytics:
                        "PostHog gives me all the same information Plausible used to give us, and a lot more. It's way more powerful and insightful than Plausible.",
                },
            },
        },
    },
    soundboost: {
        name: 'SoundBoost',
        toolsUsed: ['session_replay', 'feature_flags', 'error_tracking', 'surveys', 'inbox'],
        industries: ['AI', 'Music'],
        users: ['Founders', 'Engineering'],
        notes: 'AI music mastering',
        featured: false,
        logo: {
            light: SoundBoostLogo,
            dark: SoundBoostLogoDark,
        },
        height: 8,
        quotes: {
            berkan_cesur: {
                name: 'Berkan Cesur',
                role: 'Founder',
                image: {
                    thumb: '/images/customers/berkan-cesur.jpg',
                },
                quotes: [
                    "We're a small team and we can't find everything that's going on across different browsers, operating systems, and device types. PostHog just finds it for us now.",
                    "PostHog was always a good analytics tool, but it needed a human to understand, analyze, and combine everything to get something valuable from it. Now it's just on autopilot.",
                ],
                products: {
                    mcp:
                        "It's really easy to miss an action, or track it wrong, when you do it manually with code. After I discovered the MCP, I can even fix what's wrong in PostHog from my editor. It's the only way I develop new features with PostHog now.",
                },
            },
        },
    },
    speakeasy: {
        name: 'Speakeasy',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'error_tracking',
            'data_warehouse',
            'posthog_ai',
        ],
        industries: ['Devtool'],
        users: ['Product', 'Engineering', 'Growth', 'Developer Relations'],
        notes: 'API generator',
        logo: SpeakeasyLogo,
        featured: false,
        height: 6,
        quotes: {
            nolan_sullivan: {
                name: 'Nolan Sullivan',
                role: 'Founding Developer Relations Lead',
                image: {
                    thumb: '/images/customers/speakeasy-nolan.jpg',
                },
                quotes: [
                    'I love that PostHog is an all-in-one tool, with all the features of LaunchDarkly and all those other enterprise platforms. It is just so nice not having to go into multiple UIs to make changes and manage things.',
                ],
            },
        },
    },
    squadsventures: {
        name: 'SquadS Ventures',
        toolsUsed: ['product_analytics', 'session_replay', 'feature_flags', 'surveys', 'error_tracking'],
        notes: 'Venture funding for LatAm startups',
        logo: SquadSVenturesLogo,
        featured: false,
        height: 12,
        quotes: {
            luciano_trujillo: {
                name: 'Luciano Trujillo',
                role: 'Head of Engineering',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/luciano_trujullo_thumb_50ac708fc7.jpg',
                    url: 'https://res.cloudinary.com/dmukukwp6/image/upload/luciano_trujullo_3bb80fa039.jpg',
                },
                products: {
                    error_tracking:
                        "My smartwatch indicates a 20% increase in sleep quality after using PostHog's Error Tracking. We ditched our previous error tracking SaaS so we could manage errors, see session replays, and do analytics all in one place. It's exactly what we were looking for.",
                },
            },
        },
    },
    supabase: {
        name: 'Supabase',
        yc: 'S20',
        toolsUsed: [
            'product_analytics',
            'feature_flags',
            'experiments',
            'surveys',
            'error_tracking',
            'cdp',
            'data_warehouse',
            'posthog_ai',
        ],
        industries: ['Devtool'],
        users: ['Engineering', 'Growth', 'Marketing'],
        notes: 'Postgres in the cloud',
        logo: SupabaseLogo,
        featured: true,
        height: 10,
        quotes: {
            aleksi_immonen: {
                name: 'Aleksi Immonen',
                role: 'Growth Marketer',
                image: {
                    thumb: '/images/customers/aleksi.jpg',
                },
                products: {
                    posthog_ai:
                        'I like PostHog AI as a helper because it knows PostHog terminology, as well as the data model, and schemas. It can fix my mistakes, help me join the right tables, and more. It makes everything a lot easier and faster.',
                },
                quotes: [
                    "I think PostHog is just super. It's great for data collection, A/B testing, and web analytics. Plus, I also just really love James' meme game.",
                    'So, yeah, PostHog has literally helped us get 10X more weekly new users than we did a year ago.',
                ],
            },
        },
    },
    suped: {
        name: 'Suped',
        toolsUsed: ['product_analytics', 'session_replay', 'feature_flags', 'data_warehouse', 'workflows_emails'],
        industries: ['SaaS'],
        users: ['Leadership', 'Product', 'Engineering'],
        notes: 'Email authentication and deliverability platform',
        featured: false,
        logo: {
            light: SupedLogo,
            dark: SupedLogoDark,
        },
        height: 6,
        quotes: {
            michael_ko: {
                name: 'Michael Ko',
                role: 'Co-founder & CEO',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/michael_suped_7544dceb29.jpeg',
                },
                quotes: [
                    "Product data was in PostHog, and messaging logic was somewhere else. Every time we wanted to use a new event or property in a campaign, we had to make sure it was synced properly. It's manageable, but it's extra coordination that doesn't really add value.",
                    "The biggest win is that the data's already there. All our events, all our user properties – we don't have to push them anywhere. We're building automation directly on top of the same events we use for analytics. There's no translation layer.",
                ],
            },
        },
    },
    startengine: {
        name: 'StartEngine',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'error_tracking',
            'ai_observability',
            'posthog_ai',
        ],
        // users: [], // TODO: Add users
        notes: 'Crowdfunding for startups',
        logo: StartEngineLogo,
        height: 14,
        featured: true,
    },
    trust: {
        name: 'Trust',
        toolsUsed: ['product_analytics', 'feature_flags'],
        // industries: [], // TODO: Add industries
        // users: [], // TODO: Add users
        notes: 'Crypto wallet',
        logo: TrustWalletLogo,
        featured: true,
        height: 10,
    },
    ukgovt: {
        name: 'UK Government',
        toolsUsed: ['product_analytics', 'session_replay', 'feature_flags', 'error_tracking', 'posthog_ai'],
        // industries: [], // TODO: Add industries
        // users: [], // TODO: Add users
        notes: 'Most popular country with a King',
        logo: UKGovtLogo,
        featured: true,
        height: 9,
    },
    vendasta: {
        name: 'Vendasta',
        toolsUsed: ['product_analytics', 'experiments', 'cdp'],
        industries: ['SaaS'],
        users: ['Product', 'Engineering'],
        notes: 'Channel partner platform',
        logo: VendastaLogo,
        featured: false,
        height: 10,
        quotes: {
            taric_santos: {
                name: 'Taric Santos de Andrade',
                role: 'Product Manager',
                image: {
                    thumb: '/images/customers/taric.jpg',
                },
                quotes: [
                    'I use PostHog on a daily basis. My team has four engineers, as well as designers, and we need to collaborate closely across areas of the product we own, such as our onboarding flow.',
                ],
            },
        },
    },
    webshare: {
        name: 'Webshare',
        toolsUsed: [
            'product_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'error_tracking',
            'cdp',
            'data_warehouse',
        ],
        industries: ['Devtool'],
        users: ['Marketing', 'Leadership', 'Customer Success'],
        notes: 'Proxy server',
        logo: WebshareLogo,
        featured: false,
        height: 10,
        quotes: {
            utku_zihnioglu: {
                name: 'Utku Zihnioglu',
                role: 'Founder & CEO',
                image: {
                    thumb: '/images/customers/utku.jpg',
                },
                products: {
                    experiments:
                        'We saw PostHog, and saw that it does everything that we needed, and had all these syncing capabilities too. We just knew right away that it was the right tool for us. We started using all of its capabilities.',
                },
                quotes: [
                    "That's why PostHog is our favorite tool; it's the single source of truth for us. We knew exactly what we wanted to do when we were coming from Mixpanel and Hotjar. We wanted to move away from all these separate tools, and put everything in one place. PostHog absolutely nails it.",
                ],
            },
        },
    },
    wisprflow: {
        name: 'WisprFlow',
        toolsUsed: [
            'product_analytics',
            'web_analytics',
            'session_replay',
            'feature_flags',
            'experiments',
            'cdp',
            'data_warehouse',
            'posthog_ai',
        ],
        // users: ['Marketing', 'Leadership', 'Customer Success'],
        notes: 'AI voice dictation',
        logo: WisprFlowLogo,
        featured: true,
        height: 9,
    },
    wittyworks: {
        name: 'Witty Works',
        toolsUsed: ['product_analytics'],
        industries: ['SaaS', 'Browser extension'],
        users: ['Marketing', 'Engineering'],
        notes: 'AI writing assistant',
        logo: WittyWorksLogo,
        featured: false,
        height: 10,
        quotes: {
            lukas_smith: {
                name: 'Lukas Smith',
                role: 'CTO & Co-founder',
                image: {
                    thumb: '/images/customers/lukas-witty.jpeg',
                },
                quotes: [
                    "I have a long history in open source. I found the community very responsive and open to both feedback and even to code changes. That gave me assurance that, if PostHog can't do something, there's a realistic path to building it myself.",
                    "The app system is sort of like an insurance policy. We don't know everything we'll need in the future, but if we need Feature X then apps give us a path to getting it even if it isn't part of PostHog.",
                ],
            },
        },
    },
    ycombinator: {
        name: 'Y Combinator',
        toolsUsed: ['product_analytics', 'session_replay', 'feature_flags', 'experiments'],
        industries: ['SaaS', 'Education'],
        users: ['Leadership', 'Engineering', 'Product'],
        notes: "World's premier startup accelerator",
        logo: YCombinatorLogo,
        height: 10,
        featured: true,
        quotes: {
            cat_li: {
                name: 'Cat Li',
                role: 'Product & Engineering Lead',
                image: {
                    thumb: '/images/customers/cat.jpeg',
                },
                products: {
                    experiments:
                        "PostHog's experimentation suite is really great. We recently used it to improve our matching algorithm by running an experiment which hides profiles that have been stale for 3, 6, 9 or 12 weeks. We found that users in the 6-week group sent 40% more messages than the control group - a huge improvement for us!",
                },
                quotes: [
                    "One thing I love about PostHog is that we have a shared Slack channel, for support and feedback. We can chat directly to the engineers building PostHog and they're always really responsive.",
                ],
            },
        },
    },
    zealot: {
        name: 'Zealot',
        toolsUsed: ['product_analytics', 'session_replay', 'feature_flags', 'error_tracking', 'ai_observability'],
        industries: ['Recruitment'],
        users: ['Engineering', 'Leadership', 'Founders'],
        notes: 'AI customer activation platform',
        logo: {
            light: ZealotLogo,
            dark: ZealotLogoDark,
        },
        featured: false,
        quotes: {
            brandon_jakobson: {
                name: 'Brandon Jakobson',
                role: 'Co-founder & CTO',
                image: {
                    thumb: 'https://res.cloudinary.com/dmukukwp6/image/upload/zealot_brandon_thumb_6c4b5ea067.png',
                    url: 'https://res.cloudinary.com/dmukukwp6/image/upload/zealot_brandon_ef6f4241d7.png',
                },
                quotes: [
                    "I'm so glad you guys don't price based on seats. As soon as I realized that, I invited my whole team.",
                ],
                products: {
                    error_tracking:
                        'I can look at an error and see everyone who had it, then view their replays, in two clicks. That’s the part about PostHog that’s so cool: you get all these tools for free and the more you use, the more powerful they become.',
                },
            },
        },
    },
    // New customers from MDX files
    // rebtel: { // Will be added via PR
    //     name: 'Rebtel',
    //     toolsUsed: ['product_analytics', 'experiments'],
    //     industries: ['Telecom'],
    //     users: [],
    //     notes: 'International calling and messaging',
    //     featured: false,
    //     // logo: RebtelLogo, // Logo not available
    // },
    // swype: {
    //     name: 'Swype',
    //     toolsUsed: ['session_replay', 'product_analytics'],
    //     industries: ['Recruitment', 'Data'],
    //     users: ['Founders', 'Engineering'],
    //     notes: 'Talent acquisition platform',
    //     featured: false,
    //     // logo: SwypeLogo, // Logo not available
    // },
    // wowzer: {
    //     name: 'Wowzer',
    //     toolsUsed: ['experiments', 'product_analytics', 'surveys', 'ai_observability'],
    //     industries: ['AI'],
    //     users: ['Growth', 'Engineering', 'Product'],
    //     notes: 'AI-powered platform',
    //     featured: false,
    //     // logo: WowzerLogo, // Logo not available
    // },
}

export const useCustomers = () => {
    const { products } = useProducts()

    // Query only to detect which customers have case studies
    const data = useStaticQuery(graphql`
        query {
            allCustomers: allMdx(filter: { fields: { slug: { regex: "/^/customers/" } } }) {
                nodes {
                    fields {
                        slug
                    }
                }
            }
        }
    `)

    // Create a set of customer slugs that have MDX case studies
    const customersWithCaseStudies = new Set(
        data.allCustomers.nodes.map((node: any) => node.fields.slug.split('/').pop() || '')
    )

    const getProductTitleByHandle = (handle: string) => {
        return products.find((product) => product.handle === handle)?.name
    }

    // Transform customer data with product titles and case study info
    const customers = Object.entries(CUSTOMER_DATA).reduce((acc, [key, customer]) => {
        // Use logo if available, otherwise fall back to legacy logo URLs
        let logo = customer.logo
        if (!logo && customer.legacyLogo && customer.legacyLogoDark) {
            logo = {
                light: customer.legacyLogo,
                dark: customer.legacyLogoDark,
            }
        }

        const customerWithSlug: Customer = {
            ...customer,
            slug: key,
            logo,
            // Keep original handles for product lookup
            toolsUsedHandles: customer.toolsUsed || [],
            // Convert handles to human-readable product names for display
            toolsUsed:
                customer.toolsUsed
                    ?.map((tool) => getProductTitleByHandle(tool))
                    .filter((name): name is string => name !== undefined) || [],
            // Dynamically check if customer has a case study
            hasCaseStudy: customersWithCaseStudies.has(key),
        }

        // Remove legacy fields from final object
        delete (customerWithSlug as any).legacyLogo
        delete (customerWithSlug as any).legacyLogoDark

        return {
            ...acc,
            [key]: customerWithSlug,
        }
    }, {} as Record<string, Customer>)

    const getCustomer = (slug: string): Customer | undefined => {
        return customers[slug]
    }

    const getCustomers = (slugs: string[]): Customer[] => {
        return slugs.map((slug) => customers[slug]).filter(Boolean) as Customer[]
    }

    const hasCaseStudy = (slug: string): boolean => {
        return customers[slug]?.hasCaseStudy ?? false
    }

    const isFeatured = (slug: string): boolean => {
        return !!customers[slug]?.featured
    }

    return {
        customers,
        getCustomer,
        getCustomers,
        hasCaseStudy,
        isFeatured,
    }
}
