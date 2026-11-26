import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

export interface ProgressBarProps {
    /** Where the progress currently stands, between `min` and `max`. */
    value: number;
    /**
     * The value that counts as nothing done.
     * @default 0
     */
    min?: number;
    /**
     * The value that counts as finished.
     * @default 100
     */
    max?: number;
    /** Extra classes for the track (the full-width background bar). */
    className?: string;
    /** Extra classes for the fill (the coloured part that grows). */
    progressClassName?: string;
    /**
     * Builds the text shown beside the bar. It is given the raw `value` and the share of the range
     * that value covers, as a percentage. Without it, the rounded percentage is shown.
     */
    valueFormatter?: (value: number, valueInPercentage: number) => string | number;
}

/** Share of the `min`–`max` range that `value` covers, from 0 to 100. */
const toPercent = (value: number, min: number, max: number) => ((value - min) * 100) / (max - min);

/** The bar on its own: a track with a fill, and no text. */
export const ProgressBarBase = ({ value, min = 0, max = 100, className, progressClassName }: ProgressBarProps) => {
    const remaining = 100 - toPercent(value, min, max);

    return (
        <div
            role="progressbar"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
            className={cx("h-2 w-full overflow-hidden rounded-md bg-quaternary", className)}
        >
            {/* The fill is always full width and slides in from the left, which animates without relayout. */}
            <div
                className={cx("size-full rounded-md bg-fg-brand-primary transition duration-75 ease-linear", progressClassName)}
                style={{ transform: `translateX(-${remaining}%)` }}
            />
        </div>
    );
};

type ProgressBarLabelPosition = "right" | "bottom" | "top-floating" | "bottom-floating";

export interface ProgressIndicatorWithTextProps extends ProgressBarProps {
    /**
     * Where the value text goes. Leave it out to show the bar alone.
     * - `right`: on the same line, after the bar.
     * - `bottom`: under the bar, aligned to its end.
     * - `top-floating`: in a small bubble above the bar that follows the end of the fill.
     * - `bottom-floating`: the same bubble, below the bar.
     */
    labelPosition?: ProgressBarLabelPosition;
}

const INLINE_TEXT = "text-sm font-medium text-secondary tabular-nums";

/** The bubble that follows the end of the fill in the floating layouts. */
const FloatingValue = ({ side, percent, children }: { side: "top" | "bottom"; percent: number; children: ReactNode }) => (
    <div
        style={{ left: `${percent}%` }}
        className={cx(
            "absolute -translate-x-1/2 rounded-lg bg-primary_alt px-3 py-2 shadow-lg ring-1 ring-secondary_alt",
            side === "top" ? "-top-2 -translate-y-full" : "-bottom-2 translate-y-full",
        )}
    >
        <div className={cx("text-xs font-semibold text-secondary", side === "top" && "tabular-nums")}>{children}</div>
    </div>
);

/** A progress bar with its value written out next to it. */
export const ProgressBar = ({ labelPosition, valueFormatter, ...barProps }: ProgressIndicatorWithTextProps) => {
    const { value, min = 0, max = 100 } = barProps;
    const percent = toPercent(value, min, max);
    const text = valueFormatter ? valueFormatter(value, percent) : `${percent.toFixed(0)}%`;
    const bar = <ProgressBarBase {...barProps} />;

    if (labelPosition === "right") {
        return (
            <div className="flex items-center gap-3">
                {bar}
                <span className={cx("shrink-0", INLINE_TEXT)}>{text}</span>
            </div>
        );
    }

    if (labelPosition === "bottom") {
        return (
            <div className="flex flex-col items-end gap-2">
                {bar}
                <span className={INLINE_TEXT}>{text}</span>
            </div>
        );
    }

    if (labelPosition === "top-floating" || labelPosition === "bottom-floating") {
        return (
            <div className="relative flex flex-col items-end gap-2">
                {bar}
                <FloatingValue side={labelPosition === "top-floating" ? "top" : "bottom"} percent={percent}>
                    {text}
                </FloatingValue>
            </div>
        );
    }

    return bar;
};
