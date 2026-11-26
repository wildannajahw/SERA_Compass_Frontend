import type { ReactNode, Ref } from "react";
import { Text, type TextProps } from "react-aria-components";
import { cx } from "@/utils/cx";

type HelpSize = "sm" | "md";

interface HintTextProps extends TextProps {
    /** Marks the text as an error message: it is announced as the field's error and shown in the error color. */
    isInvalid?: boolean;
    /** Ref to the rendered text element. */
    ref?: Ref<HTMLElement>;
    /** Text size. `sm` is one step smaller; inside a small field the text shrinks on its own. */
    size?: HelpSize;
    /** Stay in the neutral helper color while the field around it is invalid. Use it when the error has its own line. */
    keepColor?: boolean;
    /** The help text, or the error text when `isInvalid` is set. */
    children: ReactNode;
}

/** One line of help under a field. It registers with the field as its description, or as its error message when invalid. */
export const HintText = ({ isInvalid = false, keepColor = false, size = "md", className, ...rest }: HintTextProps) => {
    const tone = isInvalid ? "text-error-primary" : keepColor ? "" : "group-invalid:text-error-primary";
    const scale = size === "sm" ? "text-xs" : "";

    return (
        <Text
            {...rest}
            slot={isInvalid ? "errorMessage" : "description"}
            className={cx("text-sm text-tertiary", scale, "in-data-[input-size=sm]:text-xs", tone, className)}
        />
    );
};

HintText.displayName = "HintText";

interface FieldHelpProps {
    /** Help text that is always shown. */
    hint?: ReactNode;
    /** Error text shown below the hint while the field is invalid. When it is missing, the hint turns red instead. */
    errorMessage?: ReactNode;
    /** Whether the field is currently invalid. */
    isInvalid?: boolean;
    /** Text size passed to each line. */
    size?: HelpSize;
    /** Extra classes for each line. */
    className?: string;
}

/** Everything under a field: the hint and, while the field is invalid, the error message on a line of its own. */
export const FieldHelp = ({ hint, errorMessage, isInvalid, size, className }: FieldHelpProps) => {
    const hasOwnErrorLine = Boolean(isInvalid && errorMessage);

    if (!hasOwnErrorLine) {
        if (!hint) return null;
        return (
            <HintText isInvalid={isInvalid} size={size} className={className}>
                {hint}
            </HintText>
        );
    }

    return (
        <>
            {hint && (
                <HintText keepColor size={size} className={className}>
                    {hint}
                </HintText>
            )}
            <HintText isInvalid size={size} className={cx(hint ? "-mt-1" : undefined, className)}>
                {errorMessage}
            </HintText>
        </>
    );
};
