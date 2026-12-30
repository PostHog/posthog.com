import { BOARD_LINE } from './ink'

/** The width the board's arrangement is laid out at, in px, before it's scaled to the board. */
export const DESIGN_WIDTH = 820
/**
 * Where each piece goes in the arrangement, in px at DESIGN_WIDTH: x and y of its top left corner, from the
 * "Corkboard – Community" design in the Learn platform Figma file. The sign sits at the top. Pieces later on the
 * board sit on top: the map on the pennant, the sticky note on the map's edge, and the ticket on the coupon's edge.
 * Nothing covers what another piece says. There's one of each piece: each is a way into its section of the site. The
 * checklist hangs off the bottom of the board, so its place is below the arrangement.
 */
export const PLACES = {
    sign: { x: 261, y: -3 },
    pennant: { x: 8, y: 58 },
    map: { x: 149, y: 140 },
    sticky: { x: 1, y: 238 },
    coupon: { x: 149, y: 373 },
    ticket: { x: 455, y: 400 },
    flyer: { x: 391, y: 82 },
    ad: { x: 604, y: 93 },
    checklist: { x: 273, y: 555 },
    polaroid: { x: 640, y: 548 },
}
/** Pieces drawn 10% bigger than their own size: everything but the sign, the ticket, and the checklist. */
export const PIECE_SCALE = 1.1
export const SCALED_PIECES: PieceId[] = ['pennant', 'map', 'sticky', 'coupon', 'flyer', 'ad']
/** The arrangement's height, in px at DESIGN_WIDTH, without the checklist hanging below it. */
export const DESIGN_HEIGHT = 628
/**
 * How far the checklist hangs below the board, in px at DESIGN_WIDTH: taller when signed in, with the hello under
 * the profile step. The page leaves exactly that much room under the board.
 */
export const CHECKLIST_OVERHANG = { signedOut: 105, withHello: 140 }

/**
 * The frame around the arrangement, in px on each axis: the wood (16px and its outline each side) and the cork (24px
 * and its outline each side).
 */
export const FRAME_CHROME = 2 * (BOARD_LINE + 16 + BOARD_LINE + 24)
/**
 * The frame, like the guide's board: square outside, the cork inside it slightly rounded, with the wood about 1.5%
 * of the board's width. In px, at the size the page shows it.
 */
export const CORK_RADIUS = 5

/** Boards narrower than this, in px, stack the pieces instead of scaling the arrangement down. */
export const STACK_BELOW = 480

export type PieceId = keyof typeof PLACES
