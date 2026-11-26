import type { HTMLAttributes, SVGProps } from "react";
import { useId } from "react";
import { cx } from "@/utils/cx";

/**
 * How full one star should be, as a percentage.
 *
 * @param starPosition The zero-based index of the star.
 * @param rating The rating to show; values outside 0 to `maxRating` are clamped.
 * @param maxRating The highest possible rating, normally the number of stars.
 */
export const getStarProgress = (starPosition: number, rating: number, maxRating: number = 5) => {
    const bounded = Math.max(0, Math.min(rating, maxRating));
    const share = Math.max(0, Math.min(bounded - starPosition, 1));
    return Math.round(share * 100);
};

/** A five-pointed star in a 20 by 20 box, built from ten points on two circles. The round stroke join softens the tips. */
const starOutline = (() => {
    const center = { x: 10, y: 10.55 };
    const tipRadius = 8.6;
    const notchRadius = 4.1;
    const points = Array.from({ length: 10 }, (_, index) => {
        const radius = index % 2 === 0 ? tipRadius : notchRadius;
        const angle = (Math.PI / 5) * index - Math.PI / 2;
        return `${(center.x + radius * Math.cos(angle)).toFixed(2)} ${(center.y + radius * Math.sin(angle)).toFixed(2)}`;
    });
    return `M${points.join("L")}Z`;
})();

const Star = ({ className }: { className?: string }) => (
    <path d={starOutline} strokeWidth="1.3" strokeLinejoin="round" className={className} />
);

interface StarIconProps extends SVGProps<SVGSVGElement> {
    /**
     * How much of the star is filled, from 0 (empty) to 100 (full). The fill grows from the left.
     *
     * @default 100
     */
    progress?: number;
}

export const StarIcon = ({ progress = 100, className, ...svgProps }: StarIconProps) => {
    const clipId = `star-fill-${useId()}`;

    return (
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" {...svgProps} className={cx("size-5 text-warning-400", className)}>
            <defs>
                <clipPath id={clipId}>
                    <rect width={`${progress}%`} height="20" />
                </clipPath>
            </defs>
            <Star className="fill-bg-tertiary stroke-bg-tertiary" />
            <g clipPath={`url(#${clipId})`} fill="currentColor" stroke="currentColor">
                <Star />
            </g>
        </svg>
    );
};

interface RatingStarsProps extends HTMLAttributes<HTMLDivElement> {
    /**
     * The rating to show. Fractions fill part of a star, so 4.5 shows four and a half stars.
     *
     * @default 5
     */
    rating?: number;
    /**
     * How many stars to draw, which is also the highest rating.
     *
     * @default 5
     */
    stars?: number;
    /** Classes applied to each star, for example to change its size. */
    starClassName?: string;
}

export const RatingStars = ({ rating = 5, stars = 5, starClassName, className, ...rowProps }: RatingStarsProps) => (
    <div {...rowProps} className={cx("flex", className)}>
        {Array.from({ length: stars }, (_, position) => (
            <StarIcon key={position} progress={getStarProgress(position, rating, stars)} className={starClassName} />
        ))}
    </div>
);
