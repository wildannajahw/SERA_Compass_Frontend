const BOX = 60;
const STROKE = 6;
const RADIUS = (BOX - STROKE) / 2 - 1;

/** A small fixed-size ring that fills clockwise from the top, with the percentage in the middle. */
export const CircleProgressBar = (props: {
    /** Where the progress currently stands, between `min` and `max`. It sets how much of the ring is filled and the percentage shown inside. */
    value: number;
    /**
     * The value that counts as nothing done.
     * @default 0
     */
    min?: 0;
    /**
     * The value that counts as finished.
     * @default 100
     */
    max?: 100;
}) => {
    const { value, min = 0, max = 100 } = props;
    const percent = ((value - min) * 100) / (max - min);
    const ring = { cx: BOX / 2, cy: BOX / 2, r: RADIUS, fill: "none", strokeWidth: STROKE };

    return (
        <div role="progressbar" aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} className="relative flex w-max items-center justify-center">
            <svg viewBox={`0 0 ${BOX} ${BOX}`} className="size-16 -rotate-90">
                <circle {...ring} className="stroke-bg-quaternary" />
                {/* The path is measured as 100 units, so the dash offset is simply what is left to do. */}
                <circle
                    {...ring}
                    className="stroke-fg-brand-primary"
                    pathLength="100"
                    strokeDasharray="100"
                    strokeLinecap="round"
                    style={{ strokeDashoffset: 100 - percent }}
                />
            </svg>
            <span className="absolute text-sm font-medium text-primary">{percent}%</span>
        </div>
    );
};
