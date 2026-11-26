import { useId } from "react";
import { cx } from "@/utils/cx";

type IndicatorSize = "sm" | "md" | "lg" | "xl";

interface LoadingIndicatorProps {
    /**
     * The shape of the spinner: `line-simple` is an arc on a faint track, `line-spinner` an arc alone, `dot-circle` a ring of dots.
     * @default 'line-simple'
     */
    variant?: "line-simple" | "line-spinner" | "dot-circle";
    /**
     * How large the spinner is, from 32px (`sm`) to 64px (`xl`).
     * @default 'sm'
     */
    size?: IndicatorSize;
    /**
     * Text shown under the spinner, for example "Loading projects".
     */
    label?: string;
}

const SPINNER_SIZE: Record<IndicatorSize, string> = { sm: "size-8", md: "size-12", lg: "size-14", xl: "size-16" };
const LABEL_SIZE: Record<IndicatorSize, string> = { sm: "text-sm", md: "text-sm", lg: "text-lg", xl: "text-lg" };

/** A brand-coloured arc on a 32-unit canvas. `gap` is the dash offset: larger values leave a shorter arc. */
const Arc = ({ gap }: { gap: number }) => (
    <circle className="stroke-fg-brand-primary" cx="16" cy="16" r="14" fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray="100" strokeDashoffset={gap} />
);

/** Two dotted arcs on a 36-unit canvas, fading from solid to clear around the ring. */
const DotRing = ({ className }: { className: string }) => {
    const id = useId();
    const upperFade = `${id}-upper`;
    const lowerFade = `${id}-lower`;
    const dots = { strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round", strokeDasharray: "0.1 8" } as const;

    return (
        <svg aria-hidden="true" className={cx("text-fg-brand-primary", className)} viewBox="0 0 36 36" fill="none">
            <path d="M34 18A16 16 0 0 0 2 18" stroke={`url(#${upperFade})`} {...dots} />
            <path d="M3.218 24.123A16 16 0 0 0 32.782 24.123" stroke={`url(#${lowerFade})`} {...dots} />
            <defs>
                <linearGradient id={upperFade} x1="34" y1="18" x2="2" y2="18" gradientUnits="userSpaceOnUse">
                    <stop stopColor="currentColor" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0.5" />
                </linearGradient>
                <linearGradient id={lowerFade} x1="33" y1="23.5" x2="3" y2="24" gradientUnits="userSpaceOnUse">
                    <stop stopColor="currentColor" stopOpacity="0" />
                    <stop offset="1" stopColor="currentColor" stopOpacity="0.48" />
                </linearGradient>
            </defs>
        </svg>
    );
};

export const LoadingIndicator = ({ variant = "line-simple", size = "sm", label }: LoadingIndicatorProps) => {
    const spinnerClass = cx("animate-spin", SPINNER_SIZE[size]);

    return (
        <div className={cx("flex flex-col items-center justify-center", size === "xl" ? "gap-5" : "gap-4")}>
            {variant === "dot-circle" ? (
                <DotRing className={spinnerClass} />
            ) : (
                <svg aria-hidden="true" className={spinnerClass} viewBox="0 0 32 32" fill="none">
                    {variant === "line-simple" && <circle className="text-bg-tertiary" cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="4" />}
                    <Arc gap={variant === "line-simple" ? 75 : 40} />
                </svg>
            )}

            {label && <span className={cx("font-medium text-secondary", LABEL_SIZE[size])}>{label}</span>}
        </div>
    );
};
