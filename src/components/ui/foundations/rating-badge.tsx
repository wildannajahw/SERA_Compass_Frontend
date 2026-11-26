import type { HTMLAttributes } from "react";
import { RatingStars } from "@/components/ui/foundations/rating-stars";
import { cx } from "@/utils/cx";

type Point = { x: number; y: number };

/**
 * The laurel branch is generated instead of traced: a curved stem (a quadratic curve bowing
 * to the left) with a pair of leaves at regular steps along it and one leaf at the tip.
 */
const branch = (() => {
    const foot: Point = { x: 33, y: 78 };
    const bend: Point = { x: -5, y: 46 };
    const tip: Point = { x: 21, y: 10 };
    const leafPairs = 9;
    const leafSpread = 40;

    const mix = (a: number, b: number, c: number, t: number) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c;
    const slope = (a: number, b: number, c: number, t: number) => 2 * (1 - t) * (b - a) + 2 * t * (c - b);

    const leaves: { x: string; y: string; turn: string; length: number }[] = [];
    const addLeaf = (t: number, offset: number, length: number) => {
        const heading = (Math.atan2(slope(foot.y, bend.y, tip.y, t), slope(foot.x, bend.x, tip.x, t)) * 180) / Math.PI;
        leaves.push({
            x: mix(foot.x, bend.x, tip.x, t).toFixed(2),
            y: mix(foot.y, bend.y, tip.y, t).toFixed(2),
            turn: (heading + offset).toFixed(1),
            length,
        });
    };

    for (let pair = 0; pair < leafPairs; pair++) {
        const t = 0.08 + (pair * 0.86) / (leafPairs - 1);
        addLeaf(t, -leafSpread, 10);
        addLeaf(t, leafSpread, 8.5);
    }
    addLeaf(1, 0, 8.5);

    return { stem: `M${foot.x} ${foot.y}Q${bend.x} ${bend.y} ${tip.x} ${tip.y}`, leaves };
})();

/** A pointed oval that starts at the origin and runs along the x axis. */
const leafShape = (length: number) => {
    const half = length * 0.27;
    return `M0 0C${length * 0.3} ${-half} ${length * 0.75} ${-half} ${length} 0C${length * 0.75} ${half} ${length * 0.3} ${half} 0 0Z`;
};

/** One laurel branch, curving to the left. Mirror it with `-scale-x-100` for the right-hand side. */
export const Wreath = ({ className, ...svgProps }: HTMLAttributes<HTMLOrSVGElement>) => (
    <svg width="36" height="81" viewBox="0 0 36 81" fill="none" aria-hidden="true" {...svgProps} className={cx("text-fg-primary", className)}>
        <path d={branch.stem} stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        {branch.leaves.map((leaf, index) => (
            <path key={index} d={leafShape(leaf.length)} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.turn})`} fill="currentColor" />
        ))}
    </svg>
);

interface RatingBadgeProps extends HTMLAttributes<HTMLDivElement> {
    /** The main line between the two laurel branches, such as the award or claim being shown. */
    title?: string;
    /** The smaller line under the title, such as the number of reviews. */
    subtitle?: string;
    /** The rating shown by the row of stars above the title. Five full stars when left out. */
    rating?: number;
    /** Which background the badge is drawn for: `dark` text for light surfaces, `light` text for dark or brand surfaces. */
    variant?: "light" | "dark";
}

export const RatingBadge = ({ title = "Best Design Tool", subtitle = "2,000+ reviews", rating, variant = "dark", className, ...rootProps }: RatingBadgeProps) => {
    const onDarkSurface = variant === "light";
    const branchClasses = cx("shrink-0", onDarkSurface && "text-fg-white");

    return (
        <div {...rootProps} className={cx("flex items-center -space-x-0.5", className)}>
            <Wreath className={branchClasses} />

            <div className="flex flex-col items-center gap-1">
                <RatingStars rating={rating} className="gap-0.5" starClassName="size-4" />
                <div className="text-center">
                    <p className={cx("text-sm font-semibold", onDarkSurface ? "text-primary_on-brand" : "text-primary")}>{title}</p>
                    <p className={cx("text-xs font-medium", onDarkSurface ? "text-secondary_on-brand" : "text-secondary")}>{subtitle}</p>
                </div>
            </div>

            <Wreath className={cx(branchClasses, "-scale-x-100")} />
        </div>
    );
};
