import type { SliderProps as AriaSliderProps } from "react-aria-components";
import {
    Label as AriaLabel,
    Slider as AriaSlider,
    SliderOutput as AriaSliderOutput,
    SliderThumb as AriaSliderThumb,
    SliderTrack as AriaSliderTrack,
} from "react-aria-components";
import { cx } from "@/utils/cx";

/** Where the value read-out sits. Each entry is positioned against the thumb it belongs to. */
const valueLabelPlacement = {
    default: "hidden",
    bottom: "absolute top-2 left-1/2 -translate-x-1/2 translate-y-full text-md font-medium text-primary",
    "top-floating":
        "absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full rounded-lg bg-primary px-2 py-1.5 text-xs font-semibold text-secondary shadow-lg ring-1 ring-secondary_alt",
} satisfies Record<string, string>;

interface SliderProps extends AriaSliderProps {
    /** Where the value is shown: `default` hides it, `bottom` puts it under the thumb, `top-floating` puts it in a small bubble above the thumb. */
    labelPosition?: keyof typeof valueLabelPlacement;
    /** Turns a thumb's raw value into the text shown in the label. When left out, the value is shown as a percentage. */
    labelFormatter?: (value: number) => string;
}

/** With no `formatOptions`, values read as whole percentages. */
const wholePercent: Intl.NumberFormatOptions = { style: "percent", maximumFractionDigits: 0 };

const barBase = "absolute top-1/2 h-2 w-full -translate-y-1/2 rounded-full";

/** Works out where the filled part of the bar starts and how long it is, as fractions of the track. One thumb fills from the start; two thumbs fill the span between them. */
const filledSpan = (thumbCount: number, percentOf: (index: number) => number) => {
    if (thumbCount === 1) return { start: 0, length: percentOf(0) };

    const start = percentOf(0);
    return { start, length: percentOf(1) - start };
};

export const Slider = ({ labelPosition = "default", minValue = 0, maxValue = 100, labelFormatter, formatOptions, ...sliderProps }: SliderProps) => (
    <AriaSlider {...sliderProps} minValue={minValue} maxValue={maxValue} formatOptions={formatOptions ?? wholePercent}>
        <AriaLabel />
        <AriaSliderTrack className="relative h-6 w-full">
            {({ state }) => {
                const span = filledSpan(state.values.length, state.getThumbPercent);

                return (
                    <>
                        <span className={cx(barBase, "bg-quaternary")} />
                        <span className={cx(barBase, "bg-brand-solid")} style={{ left: `${span.start * 100}%`, width: `${span.length * 100}%` }} />

                        {state.values.map((_, thumb) => {
                            const thumbValue = state.getThumbValue(thumb);

                            return (
                                <AriaSliderThumb
                                    key={thumb}
                                    index={thumb}
                                    className={(renderProps) =>
                                        cx(
                                            "top-1/2 box-border size-6 rounded-full bg-slider-handle-bg shadow-md ring-2 ring-slider-handle-border ring-inset",
                                            renderProps.isDragging ? "cursor-grabbing" : "cursor-grab",
                                            renderProps.isFocusVisible && "outline-2 outline-offset-2 outline-focus-ring",
                                        )
                                    }
                                >
                                    <AriaSliderOutput className={cx("whitespace-nowrap", valueLabelPlacement[labelPosition])}>
                                        {labelFormatter ? labelFormatter(thumbValue) : state.getFormattedValue(thumbValue / 100)}
                                    </AriaSliderOutput>
                                </AriaSliderThumb>
                            );
                        })}
                    </>
                );
            }}
        </AriaSliderTrack>
    </AriaSlider>
);
