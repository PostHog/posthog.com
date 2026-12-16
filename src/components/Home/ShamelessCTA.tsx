import React from 'react'
import CTA from 'components/Home/CTA'
import HoggieImage from 'components/HoggieImage'
import { motion } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import hedgehogHahaBizznissPng from 'hoggies/haha-bizzniss.png'

export const ShamelessCTA = ({ cardClassName }: { cardClassName?: string }) => {
    const [ref, inView] = useInView({ threshold: 0.1, triggerOnce: true })

    return (
        <>
            <p className="mt-0 mb-12 @md:mb-12 @md:mr-[245px]">
                If nothing else has sold you on PostHog, hopefully these classic marketing tactics will.
            </p>
            <div className="relative isolate" ref={ref}>
                {/* Clip at the card's top edge (below @xl, the CTA section adds 2rem of top padding), so the hedgehog never shows through a see-through card. */}
                <div className="absolute top-0 -translate-y-[40%] @md:-translate-y-[60%] [clip-path:inset(0_0_calc(60%_-_2rem)_0)] @md:[clip-path:inset(0_0_calc(40%_-_2rem)_0)] @xl:[clip-path:inset(0_0_40%_0)] right-4 @md:right-12 max-w-[120px] @md:max-w-[185px] -z-10">
                    <motion.div
                        initial={{ opacity: 0, y: '100%' }}
                        animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: '100%' }}
                        transition={{ delay: 0.2 }}
                    >
                        <HoggieImage src={hedgehogHahaBizznissPng} className="w-full" />
                    </motion.div>
                </div>
                <CTA headline={false} card cardClassName={cardClassName} />
            </div>
        </>
    )
}

export default ShamelessCTA
