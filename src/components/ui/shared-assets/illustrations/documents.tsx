import type { HTMLAttributes } from "react";
import { CloudUpload } from "@/components/ui/icons";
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

/** Three sheets of paper fanned out, the middle one in front with lines of text. */
const Drawing = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 152 120" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
        <g className="fill-bg-tertiary">
            <circle cx="76" cy="54" r="50" />
            <circle cx="20" cy="22" r="4" />
            <circle cx="134" cy="14" r="3" />
            <circle cx="142" cy="84" r="5" />
            <circle cx="14" cy="96" r="6" />
        </g>
        <g className="fill-bg-secondary stroke-border-primary">
            <rect x="34" y="30" width="38" height="52" rx="4" transform="rotate(-14 53 56)" />
            <rect x="80" y="30" width="38" height="52" rx="4" transform="rotate(14 99 56)" />
        </g>
        <rect x="55" y="22" width="42" height="58" rx="4" className="fill-bg-primary stroke-border-primary" />
        <path d="M63 34h16M63 42h26M63 50h26M63 58h18" className="stroke-border-primary" />
    </svg>
);

const atScale = (scale: keyof typeof scales) => {
    const { canvas, badge, icon } = scales[scale];

    const Sized = ({ className, svgClassName, childrenClassName, children = <CloudUpload className={icon} />, ...wrapperProps }: SizedProps) => (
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
    Sized.displayName = `DocumentsIllustration.${scale}`;
    return Sized;
};

export const sm = atScale("sm");
export const md = atScale("md");
export const lg = atScale("lg");

const bySize = { sm, md, lg };

export const DocumentsIllustration = ({ size = "lg", ...sizedProps }: IllustrationProps) => {
    const Sized = bySize[size];

    return <Sized {...sizedProps} />;
};
