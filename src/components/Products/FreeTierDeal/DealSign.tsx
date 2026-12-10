import React from 'react'
import pepeSilviaPng from 'hoggies/pepe-silvia-1.png'

const ICON = 'https://res.cloudinary.com/dmukukwp6/image/upload/Group_145380_b468aecfeb.svg'
const TILT = -4.48598
const SHADOW_ID = 'free-tier-deal-sign-shadow'
/** [offset y, blur, opacity] layers, copied from the design file. */
const SHADOWS = [
    [1.3292, 0.53168, 0.0196802],
    [3.19425, 1.2777, 0.0282725],
    [6.0145, 2.4058, 0.035],
    [10.7288, 4.29153, 0.0417275],
    [20.0671, 8.02684, 0.0503198],
    [48.0331, 19.2133, 0.07],
]

interface DealSignProps {
    /** Shown in the sign's second line, e.g. `1 million events`. */
    allowance: string
    className?: string
}

export default function DealSign({ allowance, className }: DealSignProps): JSX.Element {
    const lines = ['Do not pay anything until', `you reach ${allowance}.`, 'Caution: resets monthly.']
    return (
        <svg
            viewBox="0 0 570 271"
            role="img"
            aria-label={`A hedgehog points at a sign: ${lines.join(' ')}`}
            className={className}
        >
            <defs>
                <filter
                    id={SHADOW_ID}
                    x="97"
                    y="0"
                    width="474"
                    height="246"
                    filterUnits="userSpaceOnUse"
                    colorInterpolationFilters="sRGB"
                >
                    {SHADOWS.map(([dy, blur, opacity], index) => (
                        <feDropShadow
                            key={dy}
                            dx="0"
                            dy={dy}
                            stdDeviation={blur}
                            floodOpacity={opacity}
                            result={`shadow${index}`}
                        />
                    ))}
                    <feMerge>
                        {SHADOWS.map(([dy], index) => (
                            <feMergeNode key={dy} in={`shadow${index}`} />
                        ))}
                    </feMerge>
                </filter>
            </defs>
            <g filter={`url(#${SHADOW_ID})`}>
                <rect
                    x="135.473"
                    y="30.3184"
                    width="387.628"
                    height="128.729"
                    rx="7.20497"
                    transform={`rotate(${TILT} 135.473 30.3184)`}
                    fill="#F3F4F0"
                />
                <rect
                    x="136.548"
                    y="31.2371"
                    width="385.628"
                    height="126.729"
                    rx="6.20497"
                    transform={`rotate(${TILT} 136.548 31.2371)`}
                    stroke="black"
                    strokeWidth="2"
                    fill="none"
                />
            </g>
            <image
                href={ICON}
                x="150.395"
                y="36.8207"
                width="100.729"
                height="100.729"
                transform={`rotate(${TILT} 200.759 87.1851)`}
            />
            <g transform={`rotate(${TILT} 257.414 35.7521)`}>
                <rect x="257.414" y="35.7521" width="252.169" height="99.0331" rx="2.88199" fill="#FF5C1C" />
                <text textAnchor="middle" dominantBaseline="central" fontSize="17" fontWeight="600" fill="white">
                    {lines.map((line, index) => (
                        <tspan key={line} x="383.499" y={60.27 + index * 25}>
                            {line}
                        </tspan>
                    ))}
                </text>
            </g>
            <image href={pepeSilviaPng} x="0" y="50.1879" width="220.351" height="220.351" />
        </svg>
    )
}
