import type { CSSProperties, SVGProps } from "react";
import { cx } from "@/utils/cx";

/** Canvas width and the distance between rings, in pixels, for each size. */
const scales = {
    sm: { extent: 336, gap: 24 },
    md: { extent: 480, gap: 32 },
    lg: { extent: 768, gap: 48 },
} as const;

/** The innermost ring leaves room for a featured icon at any size. */
const FIRST_RING = 48;

/** Fades the drawing from fully visible at the center to nothing at the edge. */
const softEdge: CSSProperties = {
    maskImage: "radial-gradient(closest-side, black, transparent)",
    WebkitMaskImage: "radial-gradient(closest-side, black, transparent)",
};

interface CircleProps extends Omit<SVGProps<SVGSVGElement>, "size"> {
    /** How far the rings reach: 336, 480 or 768 pixels across. */
    size?: keyof typeof scales;
}

/** Concentric rings that fade out toward the edge. Decorative only. */
export const Circle = ({ size = "lg", className, style, ...svgProps }: CircleProps) => {
    const { extent, gap } = scales[size];
    const middle = extent / 2;
    const ringCount = Math.floor((middle - FIRST_RING) / gap) + 1;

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
            {Array.from({ length: ringCount }, (_, ring) => (
                <circle key={ring} cx={middle} cy={middle} r={FIRST_RING + ring * gap - 0.5} stroke="currentColor" />
            ))}
        </svg>
    );
};
