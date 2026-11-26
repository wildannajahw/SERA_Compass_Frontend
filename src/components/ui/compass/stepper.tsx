import type { ReactNode } from "react";
import { Check, CircleExclamationPoint } from "@/components/ui/icons";
import { Button as AriaButton } from "react-aria-components";
import { cx } from "@/utils/cx";
import { focusRing } from "./focus";

export type StepStatus = "complete" | "current" | "upcoming" | "error";

export interface Step {
    title: ReactNode;
    description?: ReactNode;
    /** Overrides the status worked out from `current`. Use `error` for a step that needs fixing. */
    status?: StepStatus;
    /** The step can't be selected with `onStepPress`. */
    isDisabled?: boolean;
}

export interface StepperProps {
    /** The steps in order: `{ title, description?, status?, isDisabled? }`. Keep it to 3–5. */
    steps: Step[];
    /** Index of the current step (0-based). Earlier steps show as complete. */
    current: number;
    /** `horizontal` (default) across the page, or `vertical` in a side panel. */
    orientation?: "horizontal" | "vertical";
    /** `sm` (24px markers, 12px text) for side panels; `md` (default, 32px). */
    size?: "sm" | "md";
    /** Makes completed and errored steps buttons, so people can go back. Upcoming steps stay inert. */
    onStepPress?: (index: number) => void;
    className?: string;
}

const LABEL: Record<StepStatus, string> = { complete: "complete", current: "current step", upcoming: "not started", error: "needs attention" };

/** Progress through a fixed sequence (onboarding, checkout, setup). Not for navigation between unrelated pages; use Tabs. */
export const Stepper = ({ steps, current, orientation = "horizontal", size = "md", onStepPress, className }: StepperProps) => {
    const vertical = orientation === "vertical";
    const sm = size === "sm";
    const dot = sm ? "size-6 text-xs" : "size-8 text-sm";
    return (
        <ol className={cx("flex", vertical ? "flex-col" : "w-full items-start", className)}>
            {steps.map((step, i) => {
                const status: StepStatus = step.status ?? (i < current ? "complete" : i === current ? "current" : "upcoming");
                const last = i === steps.length - 1;
                const pressable = !!onStepPress && !step.isDisabled && (status === "complete" || status === "error");

                const marker = (
                    <span
                        className={cx(
                            "relative flex shrink-0 items-center justify-center rounded-full font-semibold",
                            dot,
                            status === "complete" && "bg-brand-solid text-white",
                            status === "current" && "bg-primary text-brand-secondary ring-2 ring-brand ring-offset-2 ring-offset-bg-primary",
                            status === "upcoming" && "bg-primary text-quaternary ring-1 ring-secondary ring-inset",
                            status === "error" && "bg-error-50 text-fg-error-primary ring-1 ring-error-300 ring-inset",
                        )}
                    >
                        {status === "complete" ? (
                            <Check className={sm ? "size-3.5" : "size-4"} aria-hidden="true" />
                        ) : status === "error" ? (
                            <CircleExclamationPoint className={sm ? "size-3.5" : "size-4"} aria-hidden="true" />
                        ) : (
                            i + 1
                        )}
                    </span>
                );
                const text = (
                    <span className={cx("block", vertical ? (sm ? "pt-0.5" : "pt-1") : sm ? "mt-2 px-2" : "mt-3 px-2")}>
                        <span className={cx("block font-semibold", sm ? "text-xs" : "text-sm", status === "upcoming" ? "text-secondary" : status === "error" ? "text-error-primary" : "text-brand-secondary")}>
                            {step.title}
                        </span>
                        {step.description && <span className={cx("mt-0.5 block text-tertiary", sm ? "text-xs" : "text-sm")}>{step.description}</span>}
                        <span className="sr-only"> ({LABEL[status]})</span>
                    </span>
                );
                const body = cx("relative flex text-left", vertical ? (sm ? "gap-3" : "gap-4") : "flex-col items-center text-center");

                return (
                    <li
                        key={i}
                        aria-current={status === "current" ? "step" : undefined}
                        className={cx("relative flex", vertical ? (sm ? "pb-6 last:pb-0" : "pb-8 last:pb-0") : "flex-1 flex-col items-center")}
                    >
                        {!last && (
                            <span
                                aria-hidden
                                className={cx(
                                    "absolute",
                                    vertical
                                        ? cx("bottom-1 w-0.5 -translate-x-1/2", sm ? "top-7 left-3" : "top-9 left-4")
                                        : sm
                                          ? "top-3 left-[calc(50%+18px)] h-0.5 w-[calc(100%-36px)]"
                                          : "top-4 left-[calc(50%+22px)] h-0.5 w-[calc(100%-44px)]",
                                    i < current ? "bg-brand-solid" : "bg-border-secondary",
                                )}
                            />
                        )}
                        {pressable ? (
                            <AriaButton onPress={() => onStepPress!(i)} className={cx(body, "cursor-pointer rounded-lg", focusRing)}>
                                {marker}
                                {text}
                            </AriaButton>
                        ) : (
                            <div className={body}>
                                {marker}
                                {text}
                            </div>
                        )}
                    </li>
                );
            })}
        </ol>
    );
};
