import HoggieImage from 'components/HoggieImage'
import React from 'react'
import { ButtonLink } from 'components/UI/Button'
import { Emphasis } from 'components/UI/Emphasis'
import hedgehogReadingIsMagicPng from 'hoggies/reading-is-magic.png'

const CompanyHandbook: React.FC = () => (
    <section id="handbook" className="@container not-prose mt-24 mb-16">
        <div className="grid items-center gap-x-12 gap-y-6 @3xl:grid-cols-[minmax(0,1fr)_auto]">
            <div className="flex flex-col items-start gap-4">
                <h2 className="m-0 text-4xl font-bold leading-tight">
                    Hungry for <Emphasis color="lemon">more?</Emphasis>
                </h2>
                <p className="m-0 max-w-xl text-lg text-secondary">
                    You can find nearly anything about working here in our company handbook.
                </p>
                <ButtonLink to="/handbook" state={{ newWindow: true }}>
                    Read the handbook
                </ButtonLink>
            </div>
            <HoggieImage
                src={hedgehogReadingIsMagicPng}
                alt="A hedgehog reading the handbook"
                height={250}
                width={330}
                className="justify-self-center @3xl:justify-self-end"
                imgClassName="w-48 @3xl:w-60"
            />
        </div>
    </section>
)

export default CompanyHandbook
