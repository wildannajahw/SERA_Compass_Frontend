import type { CSSProperties, SVGProps } from "react";
import { cx } from "@/utils/cx";

/** Canvas width and the distance between one square and the next, in pixels, for each size. */
const scales = {
    sm: { extent: 336, gap: 24 },
    md: { extent: 480, gap: 32 },
    lg: { extent: 768, gap: 48 },
} as const;

/** Half the width of the innermost square, which leaves room for a featured icon. */
const FIRST_SQUARE = 44;

/** Fades the drawing from fully visible at the center to nothing at the edge. */
const softEdge: CSSProperties = {
    maskImage: "radial-gradient(closest-side, black, transparent)",
    WebkitMaskImage: "radial-gradient(closest-side, black, transparent)",
};

interface SquareProps extends Omit<SVGProps<SVGSVGElement>, "size"> {
    /** How far the squares reach: 336, 480 or 768 pixels across. */
    size?: keyof typeof scales;
}

/** Nested rounded squares that fade out toward the edge. Decorative only. */
export const Square = ({ size = "lg", className, style, ...svgProps }: SquareProps) => {
    const { extent, gap } = scales[size];
    const middle = extent / 2;
    const squareCount = Math.floor((middle - FIRST_SQUARE) / gap) + 1;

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
            {Array.from({ length: squareCount }, (_, step) => {
                const half = FIRST_SQUARE + step * gap - 0.5;
                return (
                    <rect
                        key={step}
                        x={middle - half}
                        y={middle - half}
                        width={half * 2}
                        height={half * 2}
                        rx={12 + step * 6}
                        stroke="currentColor"
                    />
                );
            })}
        </svg>
    );
};
