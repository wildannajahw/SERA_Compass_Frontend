import type { HTMLAttributes } from "react";

/** Outer box and visible radius of the dot, in pixels, for each size. */
const geometry = {
    sm: { box: 8, radius: 3 },
    md: { box: 10, radius: 4.5 },
} as const;

interface DotProps extends HTMLAttributes<HTMLOrSVGElement> {
    /** The diameter of the dot: `sm` is 6 pixels in an 8 pixel box, `md` is 9 pixels in a 10 pixel box. */
    size?: keyof typeof geometry;
}

/** A small filled circle that takes the current text color, used as a status marker inside badges and list items. */
export const Dot = ({ size = "md", ...svgProps }: DotProps) => {
    const { box, radius } = geometry[size];

    return (
        <svg width={box} height={box} viewBox={`0 0 ${box} ${box}`} fill="none" {...svgProps}>
            <circle cx={box / 2} cy={box / 2} r={radius} fill="currentColor" />
        </svg>
    );
};
