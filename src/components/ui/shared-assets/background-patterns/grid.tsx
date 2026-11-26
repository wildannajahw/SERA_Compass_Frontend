import type { CSSProperties, SVGProps } from "react";
import { useId } from "react";
import { cx } from "@/utils/cx";

/** Canvas width and cell width, in pixels, for each size. */
const scales = {
    sm: { extent: 336, cell: 24 },
    md: { extent: 480, cell: 32 },
    lg: { extent: 768, cell: 48 },
} as const;

/** Fades the drawing from fully visible at the center to nothing at the edge. */
const softEdge: CSSProperties = {
    maskImage: "radial-gradient(closest-side, black, transparent)",
    WebkitMaskImage: "radial-gradient(closest-side, black, transparent)",
};

interface GridProps extends Omit<SVGProps<SVGSVGElement>, "size"> {
    /** How far the grid reaches: 336, 480 or 768 pixels across. Larger sizes also have larger cells. */
    size?: keyof typeof scales;
}

/** A grid of hairlines that fades out toward the edge. Decorative only. */
export const Grid = ({ size = "lg", className, style, ...svgProps }: GridProps) => {
    const { extent, cell } = scales[size];
    const tileId = `grid-tile-${useId()}`;

    return (
        <svg
            width={extent}
            height={extent}
            viewBox={`0 0 ${extent} ${extent}`}
            fill="none"
            aria-hidden="true"
            {...svgProps}
            className={cx("text-border-secondary", className)}
            style={{ ...softEdge, ...style }}
        >
            <defs>
                {/* One cell: a line down its left side and a line along its bottom. */}
                <pattern id={tileId} width={cell} height={cell} patternUnits="userSpaceOnUse">
                    <path d={`M0.5 0V${cell}M0 ${cell - 0.5}H${cell}`} stroke="currentColor" />
                </pattern>
            </defs>
            <rect width={extent} height={extent} fill={`url(#${tileId})`} />
        </svg>
    );
};
