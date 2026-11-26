import type { CSSProperties, SVGProps } from "react";
import { useId } from "react";
import { cx } from "@/utils/cx";

/** The canvas is always 960 pixels across; the size sets the cell width. */
const EXTENT = 960;
const cells = { sm: 64, md: 96 } as const;

/** Fades the drawing from fully visible at the center to nothing at the edge. */
const softEdge: CSSProperties = {
    maskImage: "radial-gradient(closest-side, black, transparent)",
    WebkitMaskImage: "radial-gradient(closest-side, black, transparent)",
};

interface GridCheckProps extends Omit<SVGProps<SVGSVGElement>, "size"> {
    /** The cell width: 64 pixels for `sm`, 96 pixels for `md`. */
    size?: keyof typeof cells;
}

/** A wide grid with every other cell lightly shaded, like a checkerboard, fading out toward the edge. Decorative only. */
export const GridCheck = ({ size = "md", className, style, ...svgProps }: GridCheckProps) => {
    // BackgroundPattern may hand over "lg", which this pattern does not have: use the largest cell then.
    const cell = cells[size] ?? cells.md;
    const tileId = `grid-check-tile-${useId()}`;

    return (
        <svg
            width={EXTENT}
            height={EXTENT}
            viewBox={`0 0 ${EXTENT} ${EXTENT}`}
            fill="none"
            aria-hidden="true"
            {...svgProps}
            className={cx("text-border-secondary", className)}
            style={{ ...softEdge, ...style }}
        >
            <defs>
                {/* One tile is two cells by two: shade the two cells on one diagonal, then rule every cell. */}
                <pattern id={tileId} width={cell * 2} height={cell * 2} patternUnits="userSpaceOnUse">
                    <path d={`M0 0h${cell}v${cell}H0zM${cell} ${cell}h${cell}v${cell}H${cell}z`} fill="currentColor" fillOpacity="0.25" />
                    <path d={`M0.5 0V${cell * 2}M${cell + 0.5} 0V${cell * 2}M0 ${cell - 0.5}H${cell * 2}M0 ${cell * 2 - 0.5}H${cell * 2}`} stroke="currentColor" />
                </pattern>
            </defs>
            <rect width={EXTENT} height={EXTENT} fill={`url(#${tileId})`} />
        </svg>
    );
};
