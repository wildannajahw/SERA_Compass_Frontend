import { useControlledState } from "@react-stately/utils";
import { FieldHelp } from "@/components/ui/base/input/hint-text";
import { InputBase, type InputProps, TextField } from "@/components/ui/base/input/input";
import { Label } from "@/components/ui/base/input/label";
import { AmexIcon, DiscoverIcon, MastercardIcon, UnionPayIcon, VisaIcon } from "@/components/ui/foundations/payment-icons";
import { cx } from "@/utils/cx";

type FieldSize = NonNullable<InputProps["size"]>;

const digitsOnly = (text: string) => text.replace(/\D/g, "");

/**
 * How each card network is recognised from the digits typed so far. The first match wins.
 * Visa, Mastercard and Amex are recognised from four digits on; Discover and UnionPay only once the number is complete.
 */
const NETWORKS = [
    { mark: VisaIcon, matches: /^4\d{3,}$/ },
    { mark: MastercardIcon, matches: /^5[1-5]\d{2,}$/ },
    { mark: AmexIcon, matches: /^3[47]\d{2,}$/ },
    { mark: DiscoverIcon, matches: /^6(?:011|5\d\d|4[4-9]\d)\d{12}$/ },
    { mark: UnionPayIcon, matches: /^(?:62|88)\d{14,17}$/ },
];

/** The mark to show for a card number; the Mastercard mark stands in until a network is recognised. */
const markFor = (digits: string) => NETWORKS.find((network) => network.matches.test(digits))?.mark ?? MastercardIcon;

/** Groups a card number into blocks of four digits ("1234 5678 9012 3456"), dropping every other character. */
export const formatCardNumber = (number: string) => (digitsOnly(number).match(/\d{1,4}/g) ?? []).join(" ");

/** Where the card mark sits and how much room the text leaves for it. */
const MARK_LAYOUT: Record<FieldSize, { mark: string; text: string }> = {
    sm: { mark: "left-1.5", text: "pl-12" },
    md: { mark: "left-2", text: "pl-12.5" },
    lg: { mark: "left-2.5", text: "pl-13" },
};

type PaymentInputProps = InputProps;

/** A card number field: it spaces the digits in fours and shows the card network's mark. `onChange` receives digits only. */
export const PaymentInput = ({
    value,
    defaultValue,
    onChange,
    maxLength = 19,
    size = "md",
    type = "text",
    label,
    hint,
    errorMessage,
    isRequiredIndicatorHidden,
    placeholder,
    shortcut,
    tooltip,
    ref,
    groupRef,
    className,
    iconClassName,
    inputClassName,
    wrapperClassName,
    tooltipClassName,
    ...fieldProps
}: PaymentInputProps) => {
    const [typed, setTyped] = useControlledState(value, defaultValue || "", (next: string) => onChange?.(digitsOnly(next)));
    const layout = MARK_LAYOUT[size];

    return (
        <TextField
            aria-label={label ? undefined : placeholder}
            {...fieldProps}
            size={size}
            className={className}
            inputMode="numeric"
            maxLength={maxLength}
            value={formatCardNumber(typed)}
            onChange={setTyped}
        >
            {({ isInvalid, isRequired }) => (
                <>
                    {label && (
                        <Label isRequired={isRequiredIndicatorHidden ? false : isRequired} isInvalid={isInvalid}>
                            {label}
                        </Label>
                    )}

                    <InputBase
                        ref={ref}
                        groupRef={groupRef}
                        size={size}
                        type={type}
                        placeholder={placeholder}
                        shortcut={shortcut}
                        tooltip={tooltip}
                        wrapperClassName={wrapperClassName}
                        tooltipClassName={tooltipClassName}
                        icon={markFor(digitsOnly(typed))}
                        iconClassName={cx("h-6 w-8.5", layout.mark, iconClassName)}
                        inputClassName={cx(layout.text, inputClassName)}
                    />

                    <FieldHelp hint={hint} errorMessage={errorMessage} isInvalid={isInvalid} className={size === "sm" ? "text-xs" : undefined} />
                </>
            )}
        </TextField>
    );
};

PaymentInput.displayName = "PaymentInput";
