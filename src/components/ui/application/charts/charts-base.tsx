import type { ReactNode } from "react";
import type { TooltipProps } from "recharts";
import type { Props as LegendContentProps } from "recharts/types/component/DefaultLegendContent";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import type { Props as DotProps } from "recharts/types/shape/Dot";
import { cx } from "@/utils/cx";

/**
 * Picks `count` items spread evenly across a list, always including the first and last.
 * Handy for showing only a few axis labels from a long series.
 */
export const selectEvenlySpacedItems = <T extends readonly unknown[]>(dataArray: T, count: number): Array<T[number]> => {
    const lastIndex = (dataArray?.length ?? 0) - 1;
    if (lastIndex < 0) return [];

    // Distance between two picks, measured in list positions. Zero when there is nothing to spread over.
    const stride = lastIndex > 0 && count > 1 ? lastIndex / (count - 1) : 0;

    return Array.from({ length: Math.max(0, count) }, (_unused, pick) => dataArray[Math.min(lastIndex, Math.round(pick * stride))]);
};

const LEGEND_JUSTIFY = { left: "justify-start", center: "justify-center", right: "justify-end" } as const;

/** The legend for a Compass chart: a coloured dot and a label per series. Pass it to the Recharts `Legend` as `content`. */
export const ChartLegendContent = ({
    reversed,
    payload,
    align,
    layout,
    className,
}: LegendContentProps & {
    /** Lists the entries last to first, so the legend of a stacked chart reads in the same order as the stack. */
    reversed?: boolean;
    /** Extra classes for the legend list. They are applied after the classes worked out from `layout` and `align`. */
    className?: string;
}) => {
    const entries = payload ? (reversed ? payload.slice().reverse() : payload) : [];
    const isVertical = layout === "vertical";

    return (
        <ul
            className={cx(
                "flex",
                isVertical ? "flex-col gap-1 pl-4" : "flex-row gap-3",
                isVertical ? (align === "center" ? "items-center" : "items-start") : LEGEND_JUSTIFY[align ?? "left"],
                className,
            )}
        >
            {entries.map((entry, position) => {
                // The series' own colour class travels on the entry's payload; the dot takes its colour from it.
                const tone = (entry.payload as { className?: string } | undefined)?.className;

                return (
                    <li key={position} className="flex items-center gap-2 text-sm text-tertiary">
                        <span className={cx("block size-2 rounded-full bg-current ring-[0.5px] ring-black/10 ring-inset", tone)} />
                        {entry.value}
                    </li>
                );
            })}
        </ul>
    );
};

interface ChartTooltipContentProps extends TooltipProps<ValueType, NameType> {
    /** Set for a Recharts `RadialBarChart`. With one ring hovered, the second line shows that ring's `name`. */
    isRadialChart?: boolean;
    /** Set for a Recharts `PieChart`. With one slice hovered, the second line shows the slice's name. */
    isPieChart?: boolean;
    /** The category under the pointer, supplied by Recharts. It heads the tooltip when several series are shown, and is the second line otherwise. */
    label?: string;
    /** The hovered data points, supplied by Recharts: one entry per series with its name and value. */
    // Recharts does not type the tooltip payload precisely, so the public type stays loose.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    payload?: any;
}

interface TooltipPoint {
    name?: string;
    value?: ValueType;
    payload?: { name?: string };
}

const SupportingLine = ({ children }: { children: ReactNode }) => <p className="text-xs text-tooltip-supporting-text">{children}</p>;

/** The dark tooltip for a Compass chart. Pass it to the Recharts `Tooltip` as `content`. */
export const ChartTooltipContent = ({ active, payload, label, isRadialChart, isPieChart, formatter, labelFormatter }: ChartTooltipContentProps) => {
    const points: TooltipPoint[] = Array.isArray(payload) ? payload : [];
    if (!active || points.length === 0) return null;

    let heading: ReactNode;
    let details: ReactNode = null;

    if (points.length === 1) {
        // One point: its value is the headline, and what it belongs to goes underneath.
        const [point] = points;
        const owner = isRadialChart ? point.payload?.name : isPieChart ? point.name : label;

        heading = formatter
            ? formatter(point.value as ValueType, (point.name || label) as NameType, point as never, 0, payload)
            : labelFormatter
              ? labelFormatter(point.value, payload)
              : point.value;

        const ownerText = labelFormatter ? labelFormatter(owner, payload) : owner;
        details = ownerText ? <SupportingLine>{ownerText}</SupportingLine> : null;
    } else {
        // Several points: the category is the headline, with one line per series.
        heading = labelFormatter ? labelFormatter(label, payload) : label;
        details = (
            <div>
                {points.map((point, position) => {
                    const shown = formatter
                        ? formatter(point.value as ValueType, point.name as NameType, point as never, position, point.payload as never)
                        : point.value;

                    return <SupportingLine key={position}>{`${point.name}: ${shown}`}</SupportingLine>;
                })}
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-0.5 rounded-lg bg-primary-solid px-3 py-2 shadow-lg">
            <p className="text-xs font-semibold text-white">{heading}</p>
            {details}
        </div>
    );
};

interface ChartActiveDotProps extends DotProps {
    /** The hovered data point, supplied by Recharts. Accepted so the dot can be passed as `activeDot`; only `cx` and `cy` place the marker. */
    // Recharts does not type the dot payload precisely, so the public type stays loose.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    payload?: any;
}

const ACTIVE_DOT_SIZE = 12;

/** The ringed marker on the hovered point of a line or area. */
export const ChartActiveDot = ({ cx: centerX = 0, cy: centerY = 0 }: ChartActiveDotProps) => (
    <svg
        x={centerX - ACTIVE_DOT_SIZE / 2}
        y={centerY - ACTIVE_DOT_SIZE / 2}
        width={ACTIVE_DOT_SIZE}
        height={ACTIVE_DOT_SIZE}
        viewBox={`0 0 ${ACTIVE_DOT_SIZE} ${ACTIVE_DOT_SIZE}`}
        fill="none"
    >
        <rect x="2" y="2" width="8" height="8" rx="6" strokeWidth="2" className="fill-bg-primary stroke-brand-600" />
    </svg>
);
