import React, { useRef } from 'react'
import { useInView } from 'react-intersection-observer'
import { defaultInterviewProcess } from 'components/Job/InterviewProcess'
import { Accordion } from 'components/UI/Accordion'
import { fireCopyConfetti, useCopyConfettiZIndex } from 'components/PlatformInstall/confetti'
import fingerGunsHog from 'hoggies/finger-guns.png'
import { pinBlue, pinLemon, pinTangerine } from '../pins'

const ellipse = 'https://res.cloudinary.com/dmukukwp6/image/upload/ellipse_5186c37a74.svg'
const horns = 'https://res.cloudinary.com/dmukukwp6/image/upload/horns_8f79c403e1.svg'
const starburst = 'https://res.cloudinary.com/dmukukwp6/image/upload/starburst_a764805c91.svg'

const steps = [
    { label: 'Apply', intro: "It seems obvious, but it's a good first step." },
    { label: 'Talking stage' },
    { label: "Let's get technical" },
    { label: 'FINAL BOSS' },
    { label: 'The Super-Day' },
    { label: 'Time to celebrate' },
].map((step, index) => ({ ...step, ...defaultInterviewProcess[index], value: `step-${index + 1}` }))

const FRAME_WIDTH = 563.27
const FRAME_HEIGHT = 541.3
const CONTENT_SHIFT_X = 16.47
const cqw = (px: number) => `${(px / FRAME_WIDTH) * 100}cqw`

const box = (left: number, top: number, width: number, height: number, rotate = 0): React.CSSProperties => ({
    left: cqw(left),
    top: cqw(top),
    width: cqw(width),
    height: cqw(height),
    rotate: `${rotate}deg`,
})

const centeredBox = (centerX: number, top: number, width: number, height: number, rotate = 0) =>
    box(centerX - width / 2, top, width, height, rotate)

const GRID_LEFT = 41.31
const GRID_TOP = 111.52
const CELL_WIDTH = 63.96
const HEADER_HEIGHT = 24.95
const ROW_HEIGHT = 69.4
const weekdays = ['Mon', 'Tues', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const LEADING_BLANK_DAYS = 4
const DAYS_IN_MONTH = 31
const calendarCells = [
    ...Array.from({ length: LEADING_BLANK_DAYS }, () => null),
    ...Array.from({ length: DAYS_IN_MONTH }, (_, index) => index + 1),
]

const ink = 'text-[#083a5e]'
const marker = 'absolute flex items-center justify-center text-center font-squeak uppercase leading-[0.9]'

const Marker = ({
    style,
    size,
    className,
    children,
}: {
    style: React.CSSProperties
    size: number
    className: string
    children: React.ReactNode
}) => (
    <p className={`m-0 ${marker} ${className}`} style={{ ...style, fontSize: cqw(size) }}>
        {children}
    </p>
)

const StickyNote = ({
    left,
    top,
    rotate,
    color,
    pin,
    textSize,
    children,
}: {
    left: number
    top: number
    rotate: number
    color: string
    pin: string
    textSize: number
    children: React.ReactNode
}) => (
    <div
        className={`absolute rounded-[3px] border-[1.6px] border-black shadow-[0_6px_10px_rgb(0_0_0/0.12),0_2px_3px_rgb(0_0_0/0.08)] ${color}`}
        style={box(left + 4.47, top + 4.47, 70.45, 70.45, rotate)}
    >
        <img src={pin} alt="" className="absolute" style={box(27.08, -5.08, 16.6, 19.88)} />
        <p
            className="m-0 flex size-full items-center justify-center px-[6%] text-center font-squeak leading-[1] text-black"
            style={{ fontSize: cqw(textSize), rotate: '2.63deg' }}
        >
            {children}
        </p>
    </div>
)

const PeekingHog = () => {
    const [ref, inView] = useInView({ threshold: 0.5, rootMargin: '0px 0px -30% 0px' })
    return (
        <div
            ref={ref}
            className="pointer-events-none absolute bottom-full select-none overflow-hidden"
            style={{ left: '44cqw', width: '36cqw', height: '21.9cqw' }}
        >
            <img
                src={fingerGunsHog}
                alt=""
                className={`absolute left-0 w-full transition-transform duration-500 ease-[cubic-bezier(0.34,1.4,0.64,1)] ${
                    inView ? 'translate-y-0 delay-150' : 'motion-safe:translate-y-full'
                }`}
                style={{ top: '2.45cqw' }}
            />
        </div>
    )
}

const Calendar = () => (
    <div
        className="@container relative -rotate-3 rounded-[5px] bg-white shadow-[0_80px_32px_rgb(0_0_0/0.07),0_33px_13px_rgb(0_0_0/0.05),0_18px_7px_rgb(0_0_0/0.04),0_10px_4px_rgb(0_0_0/0.04),0_5px_2px_rgb(0_0_0/0.03)]"
        style={{ aspectRatio: `${FRAME_WIDTH} / ${FRAME_HEIGHT}` }}
    >
        <div className="absolute inset-0 rounded-[5px] bg-brand-blue-lighter/20" />
        <PeekingHog />
        <div className="absolute inset-y-0 right-0" style={{ left: cqw(CONTENT_SHIFT_X) }}>
            <p
                className={`absolute m-0 font-rounded font-semibold leading-[1.2] tracking-[-0.02em] ${ink}`}
                style={{ left: cqw(41.83), top: cqw(19.74), fontSize: cqw(70.13) }}
            >
                jan
            </p>
            <p
                className={`absolute m-0 text-right font-rounded font-bold uppercase leading-[1.2] tracking-[-0.02em] ${ink}`}
                style={{ left: cqw(398.13), top: cqw(44.43), width: cqw(90.86), fontSize: cqw(12.02) }}
            >
                We think it's a good time for change
            </p>
            <div
                className="absolute grid grid-cols-7 border-l border-t border-brand-blue-darker font-rounded font-semibold tracking-[-0.02em]"
                style={{
                    left: cqw(GRID_LEFT),
                    top: cqw(GRID_TOP),
                    gridTemplateColumns: `repeat(7, ${cqw(CELL_WIDTH)})`,
                    gridTemplateRows: `${cqw(HEADER_HEIGHT)} repeat(5, ${cqw(ROW_HEIGHT)})`,
                }}
            >
                {weekdays.map((weekday) => (
                    <p
                        key={weekday}
                        className="m-0 flex items-center justify-center border-b border-r border-brand-blue-darker uppercase text-brand-blue-darker"
                        style={{ fontSize: cqw(8.76) }}
                    >
                        {weekday}
                    </p>
                ))}
                {calendarCells.map((day, index) => (
                    <div key={index} className="relative border-b border-r border-brand-blue-darker">
                        {day && (
                            <span
                                className="absolute leading-[1.2] text-[#0d588c]"
                                style={{ right: cqw(8.3), top: cqw(7.7), fontSize: cqw(12.75) }}
                            >
                                {String(day).padStart(2, '0')}
                            </span>
                        )}
                    </div>
                ))}
            </div>
            <img src={ellipse} alt="" className="absolute" style={box(95.73, 213.57, 89.4, 59.79, -14.86)} />
            <Marker style={centeredBox(137.97, 223.85, 85.12, 37.81, -2.63)} size={18.38} className={ink}>
                Apply
                <br />
                to job
            </Marker>
            <img src={horns} alt="" className="absolute" style={box(233.46, 275.64, 65.4, 21.35, 3.57)} />
            <Marker
                style={centeredBox(264.86, 296.03, 85.12, 37.81, -2.63)}
                size={18.38}
                className="text-brand-coral-darker"
            >
                Final
                <br />
                boss!!
            </Marker>
            <img src={starburst} alt="" className="absolute" style={box(26.18, 413.97, 95.86, 69.69, 14.65)} />
            <Marker
                style={centeredBox(72.56, 419.83, 82.75, 60.43, 22.64)}
                size={18.45}
                className="px-[1%] text-brand-tangerine"
            >
                Super
                <br />
                day
            </Marker>
            <Marker style={centeredBox(328.85, 428.21, 85.96, 48.05, 11.91)} size={17.82} className={ink}>
                Hand in
                <br />
                notice
            </Marker>
            <StickyNote
                left={291.66}
                top={199.89}
                rotate={7.83}
                color="bg-brand-lemon-lighter"
                pin={pinBlue}
                textSize={12.67}
            >
                first
                <br />
                intro call
            </StickyNote>
            <StickyNote left={35.87} top={270.2} rotate={-8.25} color="bg-white" pin={pinTangerine} textSize={12.67}>
                Technical
                <br />
                call
            </StickyNote>
            <StickyNote left={361.02} top={405.34} rotate={-8.25} color="bg-[#fbe4f0]" pin={pinLemon} textSize={15.29}>
                Party
                <br />
                Time!!!
            </StickyNote>
        </div>
    </div>
)

const CELEBRATION_STEP = steps[steps.length - 1].value

export const InterviewProcessOverview = () => {
    const celebrationTrigger = useRef<HTMLButtonElement>(null)
    const confettiZIndex = useCopyConfettiZIndex()
    const openSteps = useRef<unknown[]>([steps[0].value])

    const onStepsChange = (value: unknown[]) => {
        if (value.includes(CELEBRATION_STEP) && !openSteps.current.includes(CELEBRATION_STEP)) {
            fireCopyConfetti(celebrationTrigger.current, confettiZIndex)
        }
        openSteps.current = value
    }

    return (
        <section id="interview-process" className="not-prose @container mt-24 @4xl:mt-0">
            <div className="grid items-start gap-x-10 gap-y-10 @4xl:grid-cols-[1.1fr_1fr] @4xl:items-center">
                <div className="@4xl:mt-36">
                    <h2 className="m-0 text-4xl font-bold leading-tight">
                        Your new job could be closer than you think
                    </h2>
                    <p className="mb-6 mt-3 text-base text-secondary">
                        We do 2-3 short interviews, then pay you to do some real-life (or close to real-life) work. The
                        whole process is shown here.
                    </p>
                    <Accordion.Root defaultValue={[steps[0].value]} onValueChange={onStepsChange}>
                        {steps.map((step, index) => (
                            <Accordion.Item key={step.value} value={step.value}>
                                <Accordion.Header>
                                    <Accordion.Trigger
                                        ref={step.value === CELEBRATION_STEP ? celebrationTrigger : undefined}
                                    >
                                        Step {index + 1} - {step.label}
                                    </Accordion.Trigger>
                                </Accordion.Header>
                                <Accordion.Panel>
                                    {step.intro && <p className="text-[15px] text-secondary">{step.intro}</p>}
                                    <p className="text-[15px] text-secondary">
                                        <strong className="font-semibold text-primary">{step.badge},</strong>{' '}
                                        {step.description.charAt(0).toLowerCase() + step.description.slice(1)}
                                    </p>
                                </Accordion.Panel>
                            </Accordion.Item>
                        ))}
                    </Accordion.Root>
                </div>
                <div className="mt-36 w-full max-w-xl justify-self-center @4xl:order-first @4xl:-ml-16 @4xl:max-w-none @4xl:justify-self-start">
                    <Calendar />
                </div>
            </div>
        </section>
    )
}
