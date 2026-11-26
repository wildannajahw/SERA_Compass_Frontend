import type { FC, ReactNode } from "react";
import { ArrowDown, ArrowUp, Minus } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { Skeleton } from "./skeleton";

export interface StatChange {
    /** The change as people should read it, e.g. "12%" or "$1,200". */
    value: string;
    /** `up`, `down` or `flat` (no meaningful change, shown in gray). */
    direction: "up" | "down" | "flat";
    /** Is "up" good? Default true; set false for costs, churn, errors. */
    upIsGood?: boolean;
}

export interface StatCardProps {
    /** What is measured, e.g. "Revenue". */
    label: ReactNode;
    /** The formatted number, e.g. "$27,300". */
    value: ReactNode;
    /** Change versus the previous period. */
    change?: StatChange;
    /** e.g. "vs last month". */
    period?: ReactNode;
    /** An icon next to the label. */
    icon?: FC<{ className?: string }>;
    /** Small trend line; any length of numbers. */
    sparkline?: number[];
    /** `sm` for dense dashboards (24px value), `md` (default, 30px). */
    size?: "sm" | "md";
    /** Shows placeholders instead of the value, change and trend line. */
    isLoading?: boolean;
    className?: string;
}

const Sparkline = ({ data, tone, small }: { data: number[]; tone: "good" | "bad" | "flat"; small: boolean }) => {
    const w = 112, h = 48, min = Math.min(...data), max = Math.max(...data), span = max - min || 1;
    const pts = data.map((v, i) => `${((i / (data.length - 1)) * w).toFixed(1)},${(h - 4 - ((v - min) / span) * (h - 8)).toFixed(1)}`);
    return (
        <svg
            viewBox={`0 0 ${w} ${h}`}
            className={cx("shrink-0", small ? "h-10 w-24" : "h-12 w-28", tone === "good" ? "text-fg-success-primary" : tone === "bad" ? "text-fg-error-primary" : "text-fg-quaternary")}
            aria-hidden="true"
        >
            <polyline points={pts.join(" ")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
};

/** One key number with its trend. The change always shows an arrow and a word for screen readers, never color alone. */
export const StatCard = ({ label, value, change, period, icon: Icon, sparkline, size = "md", isLoading, className }: StatCardProps) => {
    const sm = size === "sm";
    const tone: "good" | "bad" | "flat" = !change || change.direction === "flat" ? "flat" : (change.direction === "up") === (change.upIsGood ?? true) ? "good" : "bad";
    const ArrowIcon = change?.direction === "up" ? ArrowUp : change?.direction === "down" ? ArrowDown : Minus;
    return (
        <div
            aria-busy={isLoading || undefined}
            className={cx("flex flex-col rounded-xl bg-primary shadow-xs ring-1 ring-secondary ring-inset", sm ? "gap-3 p-4" : "gap-4 p-5", className)}
        >
            <div className="flex items-center gap-2">
                {Icon && <Icon className="size-5 text-fg-quaternary" aria-hidden="true" />}
                <p className="text-sm font-medium text-tertiary">{label}</p>
            </div>
            {isLoading ? (
                <div className="flex items-end justify-between gap-4">
                    <div className="flex flex-col gap-2.5">
                        <Skeleton className={sm ? "h-6 w-24" : "h-8 w-32"} />
                        <Skeleton variant="text" className="w-28" />
                    </div>
                    {sparkline && <Skeleton className={sm ? "h-10 w-24" : "h-12 w-28"} />}
                    <span className="sr-only">Loading</span>
                </div>
            ) : (
                <div className="flex items-end justify-between gap-4">
                    <div className="flex flex-col gap-2">
                        <p className={cx("font-semibold text-primary", sm ? "text-display-xs" : "text-display-sm")}>{value}</p>
                        {change && (
                            <p className="flex items-center gap-1 text-sm">
                                <span className={cx("inline-flex items-center gap-0.5 font-medium", tone === "good" ? "text-success-primary" : tone === "bad" ? "text-error-primary" : "text-tertiary")}>
                                    <ArrowIcon className="size-4" aria-hidden="true" />
                                    <span className="sr-only">{change.direction === "up" ? "Up" : change.direction === "down" ? "Down" : "No change,"}</span>
                                    {change.value}
                                </span>
                                {period && <span className="text-tertiary">{period}</span>}
                            </p>
                        )}
                    </div>
                    {sparkline && sparkline.length > 1 && <Sparkline data={sparkline} tone={tone} small={sm} />}
                </div>
            )}
        </div>
    );
};
