import { type ComponentPropsWithRef, createContext, useContext, useId } from "react";
import { OTPInput, OTPInputContext } from "input-otp";
import { HintText } from "@/components/ui/base/input/hint-text";
import { Label as FieldLabel } from "@/components/ui/base/input/label";
import { cx } from "@/utils/cx";

type PinInputSize = "xxxs" | "xxs" | "xs" | "sm" | "md" | "lg";

type PinInputContextType = {
    /** Size chosen on the root; the boxes and the caret take their dimensions and text size from it. */
    size: PinInputSize;
    /** Whether the root is disabled. */
    disabled: boolean;
    /** Id shared by the input, its label and its description, so they reference each other. */
    id: string;
    /** Whether the root marks the entered code as wrong. */
    invalid: boolean;
};

const PinInputContext = createContext<PinInputContextType>({ id: "", size: "sm", disabled: false, invalid: false });

/** Reads the size, state and shared id of the `PinInput` around the caller. */
export const usePinInputContext = () => {
    const pin = useContext(PinInputContext);

    if (!pin) {
        throw new Error("The 'usePinInputContext' hook must be used within a '<PinInput />'");
    }

    return pin;
};

/** The ids that tie the hidden input, the label and the description together. */
const partIds = (id: string) => ({
    input: `pin-input-${id}`,
    label: `pin-input-label-${id}`,
    description: `pin-input-description-${id}`,
});

/** Compact sizes are as tall as a text input and use body text; the larger ones are square tiles with display text. */
const TEXT: Record<PinInputSize, string> = {
    xxxs: "text-sm font-medium",
    xxs: "text-md font-medium",
    xs: "text-md font-medium",
    sm: "text-display-lg font-medium",
    md: "text-display-lg font-medium",
    lg: "text-display-xl font-medium",
};

const ROW: Record<PinInputSize, string> = {
    xxxs: "h-9 gap-1.5",
    xxs: "h-10 gap-2",
    xs: "h-11 gap-2",
    sm: "h-16.5 gap-2",
    md: "h-20.5 gap-3",
    lg: "h-24.5 gap-3",
};

const BOX: Record<PinInputSize, string> = {
    xxxs: "size-9 rounded-lg px-3 py-2 text-placeholder/50",
    xxs: "size-10 rounded-lg px-3 py-2 text-placeholder/50",
    xs: "size-11 rounded-lg px-3.5 py-2.5 text-placeholder/50",
    sm: "size-16 px-2 py-0.5",
    md: "size-20 px-2 py-2.5",
    lg: "size-24 px-2 py-3",
};

interface RootProps extends ComponentPropsWithRef<"div"> {
    /** Size of each box, its corner radius and text size, and the gap between boxes. The parts read it from context. */
    size?: PinInputSize;
    /** Whether the code cannot be edited. Disables the input and dims the boxes. */
    isDisabled?: boolean;
    /** Whether the entered code is wrong. Gives the boxes the error look and marks each one `aria-invalid`. */
    isInvalid?: boolean;
}

const Root = ({ size = "md", isDisabled = false, isInvalid = false, className, ...rest }: RootProps) => {
    const id = useId();

    return (
        <PinInputContext.Provider value={{ id, size, disabled: isDisabled, invalid: isInvalid }}>
            <div role="group" className={cx("flex h-max flex-col gap-1.5", className)} {...rest} />
        </PinInputContext.Provider>
    );
};
Root.displayName = "Root";

type GroupProps = ComponentPropsWithRef<typeof OTPInput> & {
    /** Width of the hidden input in characters (its native `size` attribute). Called `width` because `size` already means the pin input's size. */
    width?: number;
    /** Extra classes for the hidden input that sits behind the boxes and takes the typing. */
    inputClassName?: string;
};

const Group = ({ width, maxLength = 4, inputClassName, containerClassName, ...rest }: GroupProps) => {
    const { id, size, disabled } = usePinInputContext();
    const ids = partIds(id);

    return (
        <OTPInput
            {...rest}
            id={ids.input}
            size={width}
            maxLength={maxLength}
            disabled={disabled}
            aria-label="Enter your pin"
            aria-labelledby={ids.label}
            aria-describedby={ids.description}
            className={cx("disabled:cursor-not-allowed", inputClassName)}
            containerClassName={cx("flex flex-row", ROW[size], containerClassName)}
        />
    );
};
Group.displayName = "Group";

/** The blinking bar shown in the active box while it is empty. */
const Caret = ({ size }: { size: PinInputSize }) => <div className={cx("pointer-events-none h-[1em] w-0.5 animate-caret-blink bg-fg-brand-primary", TEXT[size])} />;

type SlotProps = ComponentPropsWithRef<"div"> & {
    /** Position of the box in the group, counting from zero. It decides which character the box shows, whether it holds the caret, and what its `aria-label` says. */
    index: number;
};

const Slot = ({ index, className, ...rest }: SlotProps) => {
    const { size, disabled, invalid } = usePinInputContext();
    const otp = useContext(OTPInputContext);
    const cell = otp.slots[index];

    const isCurrent = Boolean(otp.isFocused && cell?.isActive);
    const isFilled = Boolean(cell?.char);

    return (
        <div
            {...rest}
            aria-invalid={invalid}
            aria-label={`Enter digit ${index + 1} of ${otp.slots.length}`}
            className={cx(
                "relative flex items-center justify-center rounded-xl bg-primary text-center text-placeholder/40 shadow-xs ring-1 ring-primary transition-[box-shadow,background-color] duration-100 ease-linear ring-inset",
                BOX[size],
                TEXT[size],
                isCurrent && "ring-2 ring-brand outline-2 outline-offset-2 outline-brand",
                isFilled && "text-brand-tertiary_alt ring-2 ring-brand",
                disabled && "opacity-50",
                invalid && "text-error-primary ring-error_subtle",
                className,
            )}
        >
            {isFilled ? cell?.char : cell?.hasFakeCaret ? <Caret size={size} /> : 0}
        </div>
    );
};
Slot.displayName = "Slot";

const Separator = ({ className, ...rest }: ComponentPropsWithRef<"div">) => (
    <div role="separator" {...rest} className={cx("text-center text-display-xl font-medium text-neutral-300", className)}>
        -
    </div>
);
Separator.displayName = "Separator";

const Label = (props: ComponentPropsWithRef<typeof FieldLabel>) => {
    const ids = partIds(usePinInputContext().id);

    return <FieldLabel {...props} htmlFor={ids.input} id={ids.label} />;
};
Label.displayName = "Label";

const Description = (props: ComponentPropsWithRef<typeof HintText>) => {
    const { id, size } = usePinInputContext();

    return <HintText {...props} id={partIds(id).description} role="description" className={size === "xxxs" ? "text-xs" : undefined} />;
};
Description.displayName = "Description";

/**
 * A one-time code field drawn as a row of boxes, one per character.
 * Compose it from `PinInput.Label`, `PinInput.Group` (holding `PinInput.Slot` and `PinInput.Separator`) and `PinInput.Description`.
 */
const PinInput = Object.assign(Root, { Slot, Label, Group, Separator, Description });

export { PinInput };
