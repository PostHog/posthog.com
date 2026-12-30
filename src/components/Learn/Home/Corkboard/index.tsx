import React, { useRef } from 'react'
import { usePinnedCardSwing } from 'hooks/usePinnedCardSwing'
import { useUser } from 'hooks/useUser'
import { BOARD_INK, CORK, CORK_GRAIN, WOOD } from './ink'
import {
    CHECKLIST_OVERHANG,
    CORK_RADIUS,
    DESIGN_HEIGHT,
    DESIGN_WIDTH,
    FRAME_CHROME,
    PIECE_SCALE,
    PieceId,
    PLACES,
    SCALED_PIECES,
    STACK_BELOW,
} from './layout'
import { useSize } from './useSize'
import BuildModeFlyer from './pieces/BuildModeFlyer'
import CampusPennant from './pieces/CampusPennant'
import CommunityChecklist from './pieces/CommunityChecklist'
import CommunitySign from './pieces/CommunitySign'
import EventTicket, { TICKET_MAX_WIDTH } from './pieces/EventTicket'
import ForumStickyNote from './pieces/ForumStickyNote'
import HelpWantedAd from './pieces/HelpWantedAd'
import HogpatchMap from './pieces/HogpatchMap'
import StartupCoupon from './pieces/StartupCoupon'
import TimRunnerPolaroid from './pieces/TimRunnerPolaroid'
import { useCommunityChecklist } from './useCommunityChecklist'
import '../Show/show.css'

const PINNED_PIECES: PieceId[] = ['map', 'coupon', 'ticket']

function SwingFromPin({ id, children }: { id: PieceId; children: React.ReactNode }): JSX.Element {
    const index = PINNED_PIECES.indexOf(id)
    return (
        <div data-card-index={index} style={{ rotate: `var(--tilt-${index}, 0deg)`, transformOrigin: '50% 0' }}>
            {children}
        </div>
    )
}

function HangingPieces({ place }: { place: (id: PieceId) => React.CSSProperties | undefined }): JSX.Element {
    const { isComplete } = useCommunityChecklist()
    return (
        <>
            {/* Hangs off the bottom of the board, in front of the frame. */}
            <div className="relative z-10" style={place('checklist')}>
                <CommunityChecklist />
            </div>
            {isComplete && (
                <div className="relative z-10" style={place('polaroid')}>
                    <TimRunnerPolaroid />
                </div>
            )}
        </>
    )
}

/**
 * The Learn with friends corkboard on the Learn home: the frame, and the pieces in one fixed arrangement
 * (`layout.ts`). Each piece is a file in `pieces/`, drawn with the shared monoline, shadow, and pins in `ink.tsx`.
 * See the README.
 */
export default function Corkboard(): JSX.Element {
    // The checklist says hi by first name when signed in, which makes it a line taller.
    const { user } = useUser()
    const overhang = user?.profile?.firstName ? CHECKLIST_OVERHANG.withHello : CHECKLIST_OVERHANG.signedOut
    // The board is one fixed arrangement, laid out at DESIGN_WIDTH and scaled to the board's full width, so zooming
    // or resizing scales everything together and nothing moves. Narrower than STACK_BELOW, the pieces stack instead.
    const [wrapRef, { width: availableWidth }] = useSize<HTMLDivElement>({
        width: DESIGN_WIDTH + FRAME_CHROME,
        height: 0,
    })
    const isScaled = availableWidth - FRAME_CHROME >= STACK_BELOW
    const scale = isScaled ? (availableWidth - FRAME_CHROME) / DESIGN_WIDTH : 1
    const arrangementRef = useRef<HTMLDivElement>(null)
    usePinnedCardSwing(arrangementRef, PINNED_PIECES.length)
    /** A piece's place in the arrangement. Stacked, pieces just flow. */
    const place = (id: PieceId): React.CSSProperties | undefined =>
        isScaled
            ? {
                  position: 'absolute',
                  left: PLACES[id].x,
                  top: PLACES[id].y,
                  ...(SCALED_PIECES.includes(id) && { transform: `scale(${PIECE_SCALE})`, transformOrigin: '0 0' }),
              }
            : undefined

    return (
        // Room under the board for the checklist that hangs off it.
        <div
            ref={wrapRef}
            data-learn-area="corkboard"
            style={isScaled ? { paddingBottom: overhang * scale } : undefined}
        >
            {/* The frame: wood, outlined, then cork, outlined, with its grain. No shadow, like the guide's board. */}
            <div className={`mx-auto ${BOARD_INK} p-4`} style={{ backgroundColor: WOOD }}>
                <div
                    className={`relative ${BOARD_INK} p-6`}
                    style={{
                        backgroundColor: CORK,
                        borderRadius: CORK_RADIUS,
                        backgroundImage: CORK_GRAIN,
                    }}
                >
                    <div className="relative" style={isScaled ? { height: DESIGN_HEIGHT * scale } : undefined}>
                        <div
                            ref={arrangementRef}
                            className={isScaled ? 'relative' : 'flex flex-col items-center gap-10'}
                            style={
                                isScaled
                                    ? {
                                          width: DESIGN_WIDTH,
                                          height: DESIGN_HEIGHT,
                                          transform: `scale(${scale})`,
                                          transformOrigin: '0 0',
                                      }
                                    : undefined
                            }
                        >
                            <div className="relative" style={place('sign')}>
                                <CommunitySign />
                            </div>
                            <div className="relative" style={place('pennant')}>
                                <CampusPennant />
                            </div>
                            <div className="relative" style={place('map')}>
                                <SwingFromPin id="map">
                                    <HogpatchMap />
                                </SwingFromPin>
                            </div>
                            <div className="relative" style={place('coupon')}>
                                <SwingFromPin id="coupon">
                                    <StartupCoupon />
                                </SwingFromPin>
                            </div>
                            <div className="relative" style={place('sticky')}>
                                <ForumStickyNote />
                            </div>
                            <div className="relative w-full" style={{ maxWidth: TICKET_MAX_WIDTH, ...place('ticket') }}>
                                <SwingFromPin id="ticket">
                                    <EventTicket />
                                </SwingFromPin>
                            </div>
                            <div className="relative" style={place('ad')}>
                                <HelpWantedAd />
                            </div>
                            {/* On top, so a torn tab falls in front of everything under it. */}
                            <div className="relative z-10" style={place('flyer')}>
                                <BuildModeFlyer />
                            </div>
                            <HangingPieces place={place} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
