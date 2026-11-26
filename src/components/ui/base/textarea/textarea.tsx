import type { CSSProperties, ReactNode, Ref } from "react";
import {
    TextArea as NativeTextArea,
    type TextAreaProps as NativeTextAreaProps,
    TextField as FieldRoot,
    type TextFieldProps as FieldRootProps,
} from "react-aria-components";
import { FieldHelp } from "@/components/ui/base/input/hint-text";
import { Label } from "@/components/ui/base/input/label";
import { cx } from "@/utils/cx";

type FieldSize = "sm" | "md" | "lg";

/**
 * The resize grip in the bottom corner: two short diagonal strokes, as an inline SVG image.
 * A background image cannot read CSS variables, so the stroke color is written into the image, once per theme.
 */
const gripImage = (stroke: string) => {
    const lines = ["M10 2L2 10", "M11 7L7 11"].map((d) => `<path d="${d}" stroke="${stroke}" stroke-linecap="round"/>`).join("");
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none">${lines}</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const GRIP_VARIABLES = {
    "--resize-handle-bg": gripImage("#D5D7DA"),
    "--resize-handle-bg-dark": gripImage("#373A41"),
} as CSSProperties;

const GRIP =
    "[&::-webkit-resizer]:bg-(image:--resize-handle-bg) [&::-webkit-resizer]:bg-contain dark:[&::-webkit-resizer]:bg-(image:--resize-handle-bg-dark)";

const SCALE: Record<FieldSize, string> = {
    sm: "p-3 text-sm",
    md: "px-3.5 py-3 text-md",
    lg: "px-4 py-3.5 text-md",
};

interface TextAreaBaseProps extends NativeTextAreaProps {
    /** Ref to the textarea element. */
    ref?: Ref<HTMLTextAreaElement>;
    /** Padding and text size, matching Input: `sm`, `md` (the default) or `lg`. */
    size?: FieldSize;
}

/** The textarea box on its own: no label, no hint. It must sit inside a React Aria `TextField`. */
export const TextAreaBase = ({ size = "md", className, ...rest }: TextAreaBaseProps) => (
    <NativeTextArea
        {...rest}
        style={GRIP_VARIABLES}
        className={(state) =>
            cx(
                "w-full scroll-py-3 rounded-lg bg-primary text-primary shadow-xs ring-1 ring-primary transition duration-100 ease-linear ring-inset placeholder:text-placeholder autofill:rounded-lg autofill:text-primary focus:outline-hidden",
                SCALE[size],
                GRIP,
                state.isDisabled && "cursor-not-allowed opacity-50",
                state.isInvalid ? (state.isFocused ? "ring-2 ring-error" : "ring-error_subtle") : state.isFocused && !state.isDisabled && "ring-2 ring-brand",
                typeof className === "function" ? className(state) : className,
            )
        }
    />
);

TextAreaBase.displayName = "TextAreaBase";

interface TextFieldProps extends FieldRootProps {
    /** Text of the label above the textarea. */
    label?: string;
    /** Help text under the textarea. */
    hint?: ReactNode;
    /** Error text shown under the hint while the field is invalid. When it is missing, the hint turns red instead. */
    errorMessage?: ReactNode;
    /** Help text shown in a tooltip from a help icon next to the label. */
    tooltip?: string;
    /** Padding and text size of the textarea. */
    size?: TextAreaBaseProps["size"];
    /** Extra classes for the textarea element. */
    textAreaClassName?: TextAreaBaseProps["className"];
    /** Ref to the field root. */
    ref?: Ref<HTMLDivElement>;
    /** Ref to the textarea element. */
    textAreaRef?: TextAreaBaseProps["ref"];
    /** Hides the required mark on the label even when the field is required. */
    isRequiredIndicatorHidden?: boolean;
    /** Text shown while the textarea is empty. */
    placeholder?: string;
    /** Height of the textarea in lines of text. */
    rows?: number;
    /** Width of the textarea in characters. */
    cols?: number;
}

/** A multi-line text field with a label, hint and error message. */
export const TextArea = ({
    label,
    hint,
    errorMessage,
    tooltip,
    size = "md",
    placeholder,
    rows,
    cols,
    className,
    textAreaClassName,
    textAreaRef,
    isRequiredIndicatorHidden,
    ...fieldProps
}: TextFieldProps) => (
    <FieldRoot
        {...fieldProps}
        className={(state) => cx("group flex h-max w-full flex-col items-start justify-start gap-1.5", typeof className === "function" ? className(state) : className)}
    >
        {({ isInvalid, isRequired }) => (
            <>
                {label && (
                    <Label isRequired={isRequiredIndicatorHidden ? false : isRequired} tooltip={tooltip}>
                        {label}
                    </Label>
                )}

                <TextAreaBase ref={textAreaRef} size={size} rows={rows} cols={cols} placeholder={placeholder} className={textAreaClassName} />

                <FieldHelp hint={hint} errorMessage={errorMessage} isInvalid={isInvalid} size={size === "sm" ? "sm" : "md"} />
            </>
        )}
    </FieldRoot>
);

TextArea.displayName = "TextArea";
