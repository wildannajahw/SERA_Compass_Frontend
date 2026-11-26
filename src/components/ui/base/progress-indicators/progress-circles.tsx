import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

type CircleSize = "xxs" | "xs" | "sm" | "md" | "lg";

interface ProgressBarProps {
    /** Where the progress currently stands, between `min` and `max`. It sets how much of the arc is filled and the percentage shown inside. */
    value: number;
    /** The value that counts as nothing done. Defaults to 0. */
    min?: number;
    /** The value that counts as finished. Defaults to 100. */
    max?: number;
    /** How large the shape is: its radius, the thickness of the arc, and the size of the text inside. */
    size: CircleSize;
    /** A short caption. It sits above the value inside the shape, or under the shape at `xxs` where it would not fit. */
    label?: string;
    /** Builds the text shown inside the shape from the raw `value` and its percentage of the range. Without it, the percentage with a `%` sign is shown. */
    valueFormatter?: (value: number, valueInPercentage: number) => string | number;
}

interface Geometry {
    /** Radius of the arc's centre line, in pixels. */
    radius: number;
    /** Thickness of the arc, in pixels. */
    stroke: number;
    /** Type classes for the value. */
    valueText: string;
    /** Type classes for the caption. */
    captionText: string;
    /** How far the text sits above the flat edge of the half circle. */
    halfBaseline: string;
}

const CAPTION_XS = "text-xs font-medium text-tertiary";
const CAPTION_SM = "text-sm font-medium text-tertiary";

const GEOMETRY: Record<CircleSize, Geometry> = {
    xxs: { radius: 29, stroke: 6, valueText: "text-sm font-semibold text-primary", captionText: CAPTION_XS, halfBaseline: "bottom-0.5" },
    xs: { radius: 72, stroke: 16, valueText: "text-display-xs font-semibold text-primary", captionText: CAPTION_XS, halfBaseline: "bottom-0.5" },
    sm: { radius: 90, stroke: 20, valueText: "text-display-sm font-semibold text-primary", captionText: CAPTION_XS, halfBaseline: "bottom-2" },
    md: { radius: 108, stroke: 24, valueText: "text-display-md font-semibold text-primary", captionText: CAPTION_SM, halfBaseline: "bottom-1" },
    lg: { radius: 126, stroke: 28, valueText: "text-display-lg font-semibold text-primary", captionText: CAPTION_SM, halfBaseline: "bottom-0" },
};

/** Whole-number percentage of the `min`–`max` range that `value` covers. */
const toPercent = (value: number, min: number, max: number) => Math.round(((value - min) * 100) / (max - min));

/** Attributes shared by every arc. The path is measured as 100 units so offsets can be given in percent. */
const arc = (radius: number, stroke: number) =>
    ({ r: radius, fill: "none", strokeWidth: stroke, pathLength: 100, strokeDasharray: 100, strokeLinecap: "round" }) as const;

interface GaugeShellProps extends Pick<ProgressBarProps, "value" | "size" | "label"> {
    min: number;
    max: number;
    /** The text to show for the value. */
    text: ReactNode;
    /** Positioning classes for the text placed over the drawing. */
    textPlacement: string;
    /** Extra classes for the value when it is shown without a caption above it. */
    loneValueClassName?: string;
    /** The drawing itself. */
    children: ReactNode;
}

/** Layout and semantics shared by the full and half circle: the drawing, the text over it, and the caption. */
const GaugeShell = ({ value, min, max, size, label, text, textPlacement, loneValueClassName, children }: GaugeShellProps) => {
    const { valueText, captionText } = GEOMETRY[size];
    const captionInside = Boolean(label) && size !== "xxs";
    const captionBelow = Boolean(label) && size === "xxs";

    return (
        <div className="flex flex-col items-center gap-0.5">
            <div role="progressbar" aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} className="relative flex w-max items-center justify-center">
                {children}
                {captionInside ? (
                    <div className={cx("absolute text-center", textPlacement)}>
                        <div className={captionText}>{label}</div>
                        <div className={valueText}>{text}</div>
                    </div>
                ) : (
                    <span className={cx("absolute", textPlacement, loneValueClassName, valueText)}>{text}</span>
                )}
            </div>
            {captionBelow && <div className={captionText}>{label}</div>}
        </div>
    );
};

/** A full ring that fills clockwise from the top, with the value in the middle. */
export const ProgressBarCircle = ({ value, min = 0, max = 100, size, label, valueFormatter }: ProgressBarProps) => {
    const { radius, stroke } = GEOMETRY[size];
    const percent = toPercent(value, min, max);
    const box = radius * 2 + stroke;
    const centre = box / 2;

    return (
        <GaugeShell
            value={value}
            min={min}
            max={max}
            size={size}
            label={label}
            text={valueFormatter ? valueFormatter(value, percent) : `${percent}%`}
            textPlacement=""
            loneValueClassName={label ? "text-center" : undefined}
        >
            {/* Turned a quarter back so the arc starts at twelve o'clock. */}
            <svg width={box} height={box} viewBox={`0 0 ${box} ${box}`} className="-rotate-90">
                <circle {...arc(radius, stroke)} cx={centre} cy={centre} className="stroke-bg-quaternary" />
                <circle {...arc(radius, stroke)} cx={centre} cy={centre} strokeDashoffset={100 - percent} className="stroke-fg-brand-primary" />
            </svg>
        </GaugeShell>
    );
};

/** A half ring (a gauge) that fills from left to right, with the value resting on its flat edge. */
export const ProgressBarHalfCircle = ({ value, min = 0, max = 100, size, label, valueFormatter }: ProgressBarProps) => {
    const { radius, stroke, halfBaseline } = GEOMETRY[size];
    const percent = toPercent(value, min, max);
    const width = radius * 2 + stroke;
    const height = radius + stroke;
    const centreY = radius + stroke / 2;

    return (
        <GaugeShell
            value={value}
            min={min}
            max={max}
            size={size}
            label={label}
            text={valueFormatter ? valueFormatter(value, percent) : `${percent}%`}
            textPlacement={cx("text-center", halfBaseline)}
        >
            {/* Only the upper half of each circle is stroked: half the path is skipped with the dash offset. */}
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
                <circle {...arc(radius, stroke)} cx="50%" cy={centreY} strokeDashoffset={-50} className="stroke-bg-quaternary" />
                {/* Mirrored so the fill grows from the left end. */}
                <circle
                    {...arc(radius, stroke)}
                    cx="50%"
                    cy={centreY}
                    strokeDashoffset={-50 - (100 - percent) / 2}
                    className="origin-center -scale-x-100 stroke-fg-brand-primary"
                />
            </svg>
        </GaugeShell>
    );
};
