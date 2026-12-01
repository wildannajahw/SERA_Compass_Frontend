import type { ReactElement, ReactNode } from "react";
import { useId } from "react";
import { useRemScale } from "@/hooks/use-rem-scale";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    PolarAngleAxis,
    PolarGrid,
    PolarRadiusAxis,
    Radar,
    RadarChart,
    RadialBar,
    RadialBarChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { ChartActiveDot, ChartLegendContent, ChartTooltipContent } from "@/components/ui/application/charts/charts-base";
import { cx } from "@/utils/cx";

/*
 * Compass chart presets, drawn with Recharts.
 * Every mark is painted with `currentColor`, and a text-colour class on the mark decides what that is. That way a series
 * follows the theme (light and dark) without any colour value in the code. Series take the categorical palette
 * (chart-1 … chart-8) in order unless they ask for a role with a meaning.
 */

const PALETTE = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6", "chart-7", "chart-8"] as const;

export type ChartRole = (typeof PALETTE)[number] | "brand" | "brand-light" | "brand-dark" | "accent" | "neutral" | "success" | "warning" | "error";

const TONE: Record<ChartRole, string> = {
    "chart-1": "text-chart-1",
    "chart-2": "text-chart-2",
    "chart-3": "text-chart-3",
    "chart-4": "text-chart-4",
    "chart-5": "text-chart-5",
    "chart-6": "text-chart-6",
    "chart-7": "text-chart-7",
    "chart-8": "text-chart-8",
    brand: "text-brand-600",
    "brand-light": "text-brand-400",
    "brand-dark": "text-brand-700",
    accent: "text-accent-500",
    neutral: "text-neutral-400",
    success: "text-success-500",
    warning: "text-warning-500",
    error: "text-error-500",
};

/** The colour class for a mark: its own role, or else the palette colour for its position. */
const toneOf = (role: ChartRole | undefined, position: number) => TONE[role ?? PALETTE[position % PALETTE.length]];

const formatPlain = (value: number) => value.toLocaleString();

export interface ChartSeries {
    /** The field of each data row that holds this series' numbers. */
    key: string;
    /** The name shown in the legend and the tooltip. */
    label: string;
    /** The colour role. Left out, series take chart-1 … chart-8 in order. Use a status role only when the series stands for that status. */
    role?: ChartRole;
}

interface CartesianProps {
    /** One row per category, for example { month: "Jan", revenue: 1200, costs: 800 }. */
    data: Record<string, string | number>[];
    /** The field of each row that names its category on the x-axis. */
    xKey: string;
    /** The fields of `data` to draw, each with a label and an optional `role` (chart-1 … chart-8). Colours follow the palette order by default. */
    series: ChartSeries[];
    /** Height of the chart in px. Default 240. On a laptop it shrinks with the rest of the app. */
    height?: number;
    /** Turns a number into the text shown on the y-axis and in the tooltip. */
    valueFormatter?: (value: number) => string;
    /** Extra classes for the box around the chart. */
    className?: string;
}

/** The sized box every chart lives in. Recharts measures it and fills it. */
// `height` is in pixels at full size; it is set in rem so it shrinks with the text when the app is scaled down on a laptop.
const ChartFrame = ({ height, className, chart, children }: { height: number; className?: string; chart: ReactElement; children?: ReactNode }) => (
    <div className={cx("w-full", className)} style={{ height: `${height / 16}rem` }}>
        <ResponsiveContainer initialDimension={{ width: 1, height: 1 }}>{chart}</ResponsiveContainer>
        {children}
    </div>
);

/** Shared look of the plot area of area and bar charts. */
const PLOT = {
    margin: { top: 8, right: 8, bottom: 0, left: -12 },
    className: "text-tertiary [&_.recharts-text]:text-xs",
};

/** Axis lines and tick marks are left out; the labels take the plot's text colour. */
const QUIET_AXIS = { axisLine: false, tickLine: false, fill: "currentColor" } as const;

const gridLines = () => <CartesianGrid vertical={false} stroke="currentColor" className="text-neutral-100" />;

const topRightLegend = () => <Legend align="right" verticalAlign="top" content={<ChartLegendContent className="-translate-y-2" />} />;

/** Recharts hands values over loosely typed; the formatter always gets a number. */
const withNumber = (format: (value: number) => string) => (value: unknown) => format(Number(value));

/** Trends over time. Each series is a line with a soft fade of its colour underneath. */
export const ChartArea = ({ data, xKey, series, height = 240, valueFormatter = formatPlain, className }: CartesianProps) => {
    // Fade ids are unique to this chart, so two charts on a page never share a gradient.
    const fadePrefix = `compass-area-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const format = withNumber(valueFormatter);

    return (
        <ChartFrame
            height={height}
            className={className}
            chart={
                <AreaChart data={data} {...PLOT}>
                    <defs>
                        {series.map((item, position) => {
                            const tone = toneOf(item.role, position);
                            return (
                                <linearGradient key={item.key} id={`${fadePrefix}-${position}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="currentColor" stopOpacity="0.28" className={tone} />
                                    <stop offset="95%" stopColor="currentColor" stopOpacity="0" className={tone} />
                                </linearGradient>
                            );
                        })}
                    </defs>
                    {gridLines()}
                    <XAxis {...QUIET_AXIS} dataKey={xKey} interval="preserveStartEnd" padding={{ left: 8, right: 8 }} />
                    <YAxis {...QUIET_AXIS} tickFormatter={format} />
                    {topRightLegend()}
                    <Tooltip content={<ChartTooltipContent />} formatter={format} cursor={{ className: "stroke-brand-600 stroke-2" }} />
                    {series.map((item, position) => (
                        <Area
                            key={item.key}
                            dataKey={item.key}
                            name={item.label}
                            type="monotone"
                            isAnimationActive={false}
                            stroke="currentColor"
                            strokeWidth={2}
                            fill={`url(#${fadePrefix}-${position})`}
                            className={toneOf(item.role, position)}
                            activeDot={<ChartActiveDot />}
                        />
                    ))}
                </AreaChart>
            }
        />
    );
};

export interface ChartBarProps extends CartesianProps {
    /** Stacks the series on top of each other. Use it when the parts add up to a total that means something. */
    isStacked?: boolean;
}

/** Comparing categories. Pass `isStacked` to stack the series. */
export const ChartBar = ({ data, xKey, series, height = 240, valueFormatter = formatPlain, isStacked, className }: ChartBarProps) => {
    const format = withNumber(valueFormatter);

    return (
        <ChartFrame
            height={height}
            className={className}
            chart={
                <BarChart data={data} {...PLOT}>
                    {gridLines()}
                    <XAxis {...QUIET_AXIS} dataKey={xKey} />
                    <YAxis {...QUIET_AXIS} tickFormatter={format} />
                    {topRightLegend()}
                    <Tooltip content={<ChartTooltipContent />} formatter={format} cursor={{ className: "fill-neutral-50" }} />
                    {series.map((item, position) => (
                        <Bar
                            key={item.key}
                            dataKey={item.key}
                            name={item.label}
                            isAnimationActive={false}
                            // Side-by-side bars get rounded tops; stacked segments stay square so they join cleanly.
                            stackId={isStacked ? "a" : undefined}
                            radius={isStacked ? undefined : [4, 4, 0, 0]}
                            maxBarSize={28}
                            fill="currentColor"
                            className={toneOf(item.role, position)}
                        />
                    ))}
                </BarChart>
            }
        />
    );
};

/** The label and value shown in the middle of a ring. */
const CenterText = ({ label, value, valueClassName }: { label: ReactNode; value: ReactNode; valueClassName: string }) => (
    <>
        <span className="text-xs font-medium text-tertiary">{label}</span>
        <span className={cx("font-semibold text-primary", valueClassName)}>{value}</span>
    </>
);

/** Share of a whole, with the total in the middle. Keep it to 5 slices or fewer. */
export const ChartDonut = ({
    data,
    variant = "donut",
    height = 220,
    centerLabel,
    centerValue,
    valueFormatter = formatPlain,
    className,
}: {
    /** The parts of the whole. Past five slices, fold the rest into "Other". */
    data: { name: string; value: number; role?: ChartRole }[];
    /** `donut` (default) is a ring with room for a total in the middle; `pie` is a full circle. */
    variant?: "donut" | "pie";
    /** Height of the chart in px. Default 220. On a laptop it shrinks with the rest of the app. */
    height?: number;
    /** Small text in the middle of the ring, for example "Total". */
    centerLabel?: ReactNode;
    /** Large value in the middle of the ring, for example "$48.2k". Nothing is shown in the middle without it. */
    centerValue?: ReactNode;
    /** Turns a number into the text shown in the tooltip. */
    valueFormatter?: (value: number) => string;
    /** Extra classes for the box around the chart. */
    className?: string;
}) => {
    const isRing = variant === "donut";

    return (
        <ChartFrame
            height={height}
            className={cx("relative", className)}
            chart={
                <PieChart>
                    <Legend align="right" verticalAlign="middle" layout="vertical" content={<ChartLegendContent />} />
                    <Tooltip content={<ChartTooltipContent isPieChart />} formatter={withNumber(valueFormatter)} />
                    <Pie
                        data={data}
                        dataKey="value"
                        nameKey="name"
                        isAnimationActive={false}
                        innerRadius={isRing ? "62%" : 0}
                        outerRadius="92%"
                        stroke="none"
                        fill="currentColor"
                    >
                        {data.map((slice, position) => (
                            <Cell key={slice.name} fill="currentColor" className={toneOf(slice.role, position)} />
                        ))}
                    </Pie>
                </PieChart>
            }
        >
            {isRing && centerValue != null && (
                // The legend takes the right-hand 140px, so the ring's middle is the middle of what is left.
                <div className="pointer-events-none absolute inset-y-0 left-0 flex w-[calc(100%-140px)] flex-col items-center justify-center">
                    <CenterText label={centerLabel} value={centerValue} valueClassName="text-display-xs" />
                </div>
            )}
        </ChartFrame>
    );
};

export interface ChartRadarProps {
    /** One row per spoke, for example { day: "Mon", visits: 800, signups: 400 }. */
    data: Record<string, string | number>[];
    /** The field of each row that names its spoke. */
    angleKey: string;
    /** The fields to draw, each with a label and an optional role. Up to three reads well. */
    series: ChartSeries[];
    /** Height of the chart in px. Default 300. On a laptop it shrinks with the rest of the app. */
    height?: number;
    /** Turns a number into the text shown in the tooltip. */
    valueFormatter?: (value: number) => string;
    /** Extra classes for the box around the chart. */
    className?: string;
}

/** Several measures compared across the same categories (for example activity by weekday). Keep it to 3 series and 5–8 spokes. */
export const ChartRadar = ({ data, angleKey, series, height = 300, valueFormatter = formatPlain, className }: ChartRadarProps) => (
    <ChartFrame
        height={height}
        className={className}
        chart={
            <RadarChart data={data} outerRadius="72%">
                <PolarGrid className="stroke-border-secondary" />
                <PolarAngleAxis dataKey={angleKey} tick={{ className: "fill-text-tertiary text-xs font-medium" }} />
                <PolarRadiusAxis tick={false} axisLine={false} />
                <Legend verticalAlign="bottom" content={<ChartLegendContent />} />
                <Tooltip content={<ChartTooltipContent />} formatter={withNumber(valueFormatter)} />
                {series.map((item, position) => (
                    <Radar
                        key={item.key}
                        dataKey={item.key}
                        name={item.label}
                        isAnimationActive={false}
                        stroke="currentColor"
                        strokeWidth={2}
                        fill="currentColor"
                        fillOpacity={0.12}
                        className={toneOf(item.role, position)}
                    />
                ))}
            </RadarChart>
        }
    />
);

export interface ChartGaugeProps {
    /** One ring per item, outermost first: { name, value, max?, role? }. `max` defaults to 100. */
    data: { name: string; value: number; max?: number; role?: ChartRole }[];
    /** Height of the chart in px. Default 220. On a laptop it shrinks with the rest of the app. */
    height?: number;
    /** Small text in the middle, for example "Active users". */
    centerLabel?: ReactNode;
    /** Large value in the middle, for example "1,000". Nothing is shown in the middle without it. */
    centerValue?: ReactNode;
    /** Turns a number into the text shown in the list beside the rings. */
    valueFormatter?: (value: number) => string;
    /** Extra classes for the box around the chart. */
    className?: string;
}

/** Progress of up to 3 related goals as concentric rings (activity gauge). For one goal use ProgressBarCircle. */
export const ChartGauge = ({ data, height = 220, centerLabel, centerValue, valueFormatter = formatPlain, className }: ChartGaugeProps) => {
    const goals = data.map((goal, position) => ({
        ...goal,
        // How full the ring is, as a share of the goal's maximum, never past a full turn.
        pct: Math.min(100, (goal.value / (goal.max ?? 100)) * 100),
        className: toneOf(goal.role, position),
    }));
    // Recharts draws rings from the inside out, so the first goal goes last to end up outermost.
    const insideOut = goals.slice().reverse();
    // The chart's height on screen, which shrinks when the app is scaled down on a laptop.
    const size = height * useRemScale();

    return (
        <ChartFrame
            height={height}
            className={cx("relative", className)}
            chart={
                // The rings fill a square on the left as wide as the chart is tall; the list sits to its right.
                <RadialBarChart data={insideOut} cx={size / 2} innerRadius="48%" outerRadius="100%" startAngle={90} endAngle={-270} barSize={10}>
                    <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                    <RadialBar dataKey="pct" isAnimationActive={false} cornerRadius={99} background={{ className: "fill-bg-tertiary" }} fill="currentColor">
                        {insideOut.map((goal) => (
                            <Cell key={goal.name} fill="currentColor" className={goal.className} />
                        ))}
                    </RadialBar>
                </RadialBarChart>
            }
        >
            {centerValue != null && (
                <div className="pointer-events-none absolute top-0 left-0 flex flex-col items-center justify-center" style={{ width: size, height: size }}>
                    <CenterText label={centerLabel} value={centerValue} valueClassName="text-lg" />
                </div>
            )}
            <ul className="absolute top-1/2 flex -translate-y-1/2 flex-col gap-2" style={{ left: `calc(${size}px + 1.5rem)` }}>
                {goals.map((goal) => (
                    <li key={goal.name} className="flex items-center gap-2 text-sm">
                        <span aria-hidden className={cx("size-2 rounded-full bg-current", goal.className)} />
                        <span className="text-tertiary">{goal.name}</span>
                        <span className="font-medium text-primary">
                            {valueFormatter(goal.value)}
                            {goal.max != null && <span className="text-tertiary"> / {valueFormatter(goal.max)}</span>}
                        </span>
                    </li>
                ))}
            </ul>
        </ChartFrame>
    );
};
