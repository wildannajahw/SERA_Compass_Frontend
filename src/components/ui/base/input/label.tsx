import type { ReactNode, Ref } from "react";
import { Label as FieldLabel, type LabelProps as FieldLabelProps } from "react-aria-components";
import { Tooltip, TooltipTrigger } from "@/components/ui/base/tooltip/tooltip";
import { CircleQuestionMark } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

interface LabelProps extends FieldLabelProps {
    /** The label text. The required mark and the help icon come after it. */
    children: ReactNode;
    /** Colors the required mark as an error. Leave it unset to follow the invalid state of the field around the label. */
    isInvalid?: boolean;
    /** Shows the required mark. Leave it unset to show the mark only when the field around the label is required. */
    isRequired?: boolean;
    /** Title of a help tooltip. Adds a help icon after the label, which keeps working while the field is disabled. */
    tooltip?: string;
    /** Extra line under the tooltip title. Has no effect without `tooltip`. */
    tooltipDescription?: string;
    /** Ref to the label element. */
    ref?: Ref<HTMLLabelElement>;
}

/** Decides how the asterisk shows: an explicit prop wins, otherwise the surrounding field's state drives it through CSS. */
const requiredMarkClasses = (isRequired: boolean | undefined, isInvalid: boolean | undefined) =>
    cx(
        "hidden text-brand-tertiary",
        isRequired === undefined ? "group-required:block" : isRequired && "block",
        isInvalid === undefined ? "group-invalid:text-error-primary" : isInvalid && "text-error-primary",
    );

/**
 * The label of a form field. It carries `data-label`, so a field can hide it from outside,
 * for example `className="lg:label:hidden"`.
 */
export const Label = ({ children, isInvalid, isRequired, tooltip, tooltipDescription, className, ...rest }: LabelProps) => (
    <FieldLabel data-label="true" {...rest} className={cx("flex cursor-default items-center gap-0.5 text-sm font-medium text-secondary", className)}>
        {children}

        <span className={requiredMarkClasses(isRequired, isInvalid)}>*</span>

        {tooltip ? (
            <Tooltip title={tooltip} description={tooltipDescription} placement="top">
                {/*
                 * `slot={null}` keeps the icon out of the button slot of a Select or ComboBox, which would
                 * turn it into a second trigger. `isDisabled={false}` keeps help reachable on a disabled field.
                 */}
                <TooltipTrigger
                    slot={null}
                    isDisabled={false}
                    className="cursor-pointer text-fg-quaternary transition duration-200 hover:text-fg-quaternary_hover focus:text-fg-quaternary_hover"
                >
                    <CircleQuestionMark className="size-4" />
                </TooltipTrigger>
            </Tooltip>
        ) : null}
    </FieldLabel>
);

Label.displayName = "Label";
