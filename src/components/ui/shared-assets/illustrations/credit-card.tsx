import type { HTMLAttributes } from "react";
import { CircleExclamationPoint } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

export interface IllustrationProps extends HTMLAttributes<HTMLDivElement> {
    /** How large the illustration is drawn. */
    size?: "sm" | "md" | "lg";
    /** Classes added to the drawing's `svg` element. */
    svgClassName?: string;
    /** Classes added to the round badge that holds `children`. */
    childrenClassName?: string;
}

type SizedProps = Omit<IllustrationProps, "size">;

/** Wrapper size, badge placement and default icon size for each scale. The drawing itself is one picture that stretches to fit. */
const scales = {
    sm: { canvas: "h-30 w-38", badge: "bottom-2 size-12", icon: "size-6" },
    md: { canvas: "h-34 w-43", badge: "bottom-3 size-14", icon: "size-7" },
    lg: { canvas: "h-43.5 w-55", badge: "bottom-5 size-14", icon: "size-7" },
} as const;

/** Two payment cards, one tilted behind the other. The front card has a chip and rows of dashes for the number. */
const Drawing = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 152 120" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
        <g className="fill-bg-tertiary">
            <circle cx="76" cy="54" r="50" />
            <circle cx="20" cy="22" r="4" />
            <circle cx="134" cy="14" r="3" />
            <circle cx="142" cy="84" r="5" />
            <circle cx="14" cy="96" r="6" />
        </g>
        <rect x="34" y="24" width="92" height="58" rx="7" transform="rotate(-8 80 53)" className="fill-bg-secondary stroke-border-primary" />
        <rect x="30" y="32" width="92" height="58" rx="7" className="fill-bg-primary stroke-border-primary" />
        <rect x="40" y="43" width="15" height="11" rx="2.5" className="fill-bg-tertiary stroke-border-primary" />
        <path d="M40 66h12M58 66h12M76 66h12M94 66h12M40 76h20M100 46h12" className="stroke-border-primary" />
    </svg>
);

const atScale = (scale: keyof typeof scales) => {
    const { canvas, badge, icon } = scales[scale];

    const Sized = ({ className, svgClassName, childrenClassName, children = <CircleExclamationPoint className={icon} />, ...wrapperProps }: SizedProps) => (
        <div {...wrapperProps} className={cx("relative", canvas, className)}>
            <Drawing className={cx("size-full stroke-inherit text-inherit", svgClassName)} />
            {children && (
                <span
                    className={cx(
                        "absolute left-1/2 z-10 flex -translate-x-1/2 items-center justify-center rounded-full bg-alpha-black/20 text-fg-white backdrop-blur-xs",
                        badge,
                        childrenClassName,
                    )}
                >
                    {children}
                </span>
            )}
        </div>
    );
    Sized.displayName = `CreditCardIllustration.${scale}`;
    return Sized;
};

export const sm = atScale("sm");
export const md = atScale("md");
export const lg = atScale("lg");

const bySize = { sm, md, lg };

export const CreditCardIllustration = ({ size = "lg", ...sizedProps }: IllustrationProps) => {
    const Sized = bySize[size];

    return <Sized {...sizedProps} />;
};
