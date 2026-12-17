import React from 'react'
import ShamelessCTA from 'components/Home/ShamelessCTA'

export const ShamelessCTASection = ({ cardClassName }: { cardClassName?: string }) => (
    <div id="shameless-cta" className="overflow-x-hidden">
        <h2 className="mb-2">Shameless CTA</h2>
        <ShamelessCTA cardClassName={cardClassName} />
    </div>
)

export default ShamelessCTASection
