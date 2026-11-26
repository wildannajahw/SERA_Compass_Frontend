import type { SVGProps } from "react";
import { cx } from "@/utils/cx";
import { Circle } from "./circle";
import { Grid } from "./grid";
import { GridCheck } from "./grid-check";
import { Square } from "./square";

const drawings = {
    circle: Circle,
    square: Square,
    grid: Grid,
    "grid-check": GridCheck,
};

export interface BackgroundPatternProps extends Omit<SVGProps<SVGSVGElement>, "size"> {
    /** How large the pattern is drawn. Pick the size that suits the icon or illustration in front of it. */
    size?: "sm" | "md" | "lg";
    /** Which drawing to use: rings, nested squares, a line grid or a checked grid. */
    pattern: keyof typeof drawings;
}

/** A faint decorative drawing that fades toward its edges, placed behind a featured icon or illustration. It ignores the pointer and is hidden from assistive technology. */
export const BackgroundPattern = ({ pattern, size, className, ...svgProps }: BackgroundPatternProps) => {
    const Drawing = drawings[pattern];

    return <Drawing {...svgProps} size={size as "sm" | "md"} className={cx("pointer-events-none", className)} />;
};
