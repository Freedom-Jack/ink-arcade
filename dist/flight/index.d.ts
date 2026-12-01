/**
 * The sword flight: a small cultivator on a flying sword, steered over an ink painting.
 *
 * The world is the host's painting: its pictures of one stretch of the scroll (on the site, the very files its band
 * shows, so they come from the cache), laid side by side as the scroll lays them. On it a small cultivator stands on
 * a flying sword, drawn as the painting draws its people (a white robe over ink, a pale indigo sash, an ink head),
 * larger only so a hand can steer it; a sash, a hair ribbon and the sword's tassel stream behind, and the sword leaves
 * a thin trail of light. Mist drifts before and behind it. The view follows it along the stretch.
 *
 * Motes of light float among the peaks. Each one gathered fills the realm's line; a full line is a breakthrough to
 * the next realm (a ring of light, the realm's name). After the last, the heavenly tribulation: the sky darkens, three
 * strokes of ink lightning fall on the cultivator, it clears, and the cultivator rises out of the picture: ascended.
 * "Fly again" begins it over.
 *
 * The hand: with a mouse the cultivator follows the pointer over the picture; on a touch screen "Fly" gives the
 * picture to the finger (until "Land", or until it leaves the window), so a page is never caught by it.
 *
 * Nothing runs when nothing moves. Frames are asked for only while it is in the window and something moves: the
 * cultivator under the hand or coasting, a mote being gathered, a breakthrough or the tribulation; left alone it
 * hovers, at half the screen's rate, and stops a minute after the visitor last did anything. Where motion is not
 * wanted (`quiet`: reduced motion, or the host's own switch) it does not hover or drift by itself and the lightning
 * does not flash, and it still flies under the hand.
 *
 * The markup it runs in, its pictures and every word it shows belong to the host: README.md, "The contract".
 */
/** What the host tells the flight. Every field is optional. */
export interface FlightOptions {
    /**
     * True while motion is not wanted, read on every frame: the host's own "still" switch, or reduced motion. By
     * default, `prefers-reduced-motion: reduce`.
     */
    quiet?: () => boolean;
    /** A document event the host fires when `quiet` may have changed, so a sleeping flight wakes to read it again. */
    quietEvent?: string;
    /** Previews and tests only: `window.__flight` (state, gather, steer) for the tools that film and time it. */
    qa?: boolean;
}
/**
 * Start the flight in its figure (the host's `[data-flight]` element: README.md, "The contract"). Resolves to what
 * undoes it. Nothing here throws: where it cannot run, it marks the figure `data-flight="off"` and the painting stays.
 */
export declare function attach(el: HTMLElement, options?: FlightOptions): Promise<() => void>;
