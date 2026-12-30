import React from 'react'
import Link from 'components/Link'
import { INK, SHADOW, Pin } from '../ink'

const TIM_RUNNER_STILL_AT_2X =
    'https://res.cloudinary.com/dmukukwp6/video/upload/so_12,c_fill,w_216,h_216,g_south/tim_runner_loop_886aa31645.jpg'
const PHOTO_SIZE = 108

export default function TimRunnerPolaroid(): JSX.Element {
    return (
        <Link
            to="/learn/videos"
            aria-label="Learn TV"
            className={`relative flex rotate-[4deg] flex-col gap-1.5 p-2 pb-2.5 !text-black !no-underline learn-board-piece ${INK}`}
            style={{ width: PHOTO_SIZE + 16 + 3, backgroundColor: '#fff', boxShadow: `0 4px 0 ${SHADOW}` }}
        >
            <img
                src={TIM_RUNNER_STILL_AT_2X}
                alt="Tim mid-run, chased by a hedgehog"
                width={PHOTO_SIZE}
                height={PHOTO_SIZE}
                className={`block ${INK}`}
            />
            <span
                className="flex flex-col text-center text-[15px] leading-5"
                style={{ fontFamily: "'Permanent Marker', sans-serif" }}
            >
                <span>Spotted on</span>
                <span>Learn TV</span>
            </span>
            <Pin color="red" />
        </Link>
    )
}
