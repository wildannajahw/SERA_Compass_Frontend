import type { HTMLAttributes } from "react";
import { Search } from "@/components/ui/icons";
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

/** Two clouds, a small one behind a large one. */
const Drawing = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 152 120" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
        <g className="fill-bg-tertiary">
            <circle cx="76" cy="54" r="50" />
            <circle cx="20" cy="22" r="4" />
            <circle cx="134" cy="14" r="3" />
            <circle cx="142" cy="84" r="5" />
            <circle cx="14" cy="96" r="6" />
        </g>
        <path d="M100 50a8 8 0 0 1 2-15.7 11 11 0 0 1 21 1.2 7.5 7.5 0 0 1 1 14.5z" className="fill-bg-secondary stroke-border-primary" />
        <path d="M46 80a18 18 0 0 1-3-35.7 26 26 0 0 1 50-2.3 20.5 20.5 0 0 1 13 38z" className="fill-bg-primary stroke-border-primary" />
        <path d="M54 56a15 15 0 0 1 11-9" className="stroke-border-primary" />
    </svg>
);

const atScale = (scale: keyof typeof scales) => {
    const { canvas, badge, icon } = scales[scale];

    const Sized = ({ className, svgClassName, childrenClassName, children = <Search className={icon} />, ...wrapperProps }: SizedProps) => (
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
    Sized.displayName = `CloudIllustration.${scale}`;
    return Sized;
};

export const sm = atScale("sm");
export const md = atScale("md");
export const lg = atScale("lg");

const bySize = { sm, md, lg };

export const CloudIllustration = ({ size = "lg", ...sizedProps }: IllustrationProps) => {
    const Sized = bySize[size];

    return <Sized {...sizedProps} />;
};
