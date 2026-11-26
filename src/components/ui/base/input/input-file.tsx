import { type ReactNode, useRef, useState } from "react";
import { Button } from "@/components/ui/base/buttons/button";
import { InputBase } from "@/components/ui/base/input/input";
import { InputGroup } from "@/components/ui/base/input/input-group";
import { cx } from "@/utils/cx";

interface InputFileProps {
    /**
     * Height and text size of the field and its button.
     * @default "sm"
     */
    size?: "sm" | "md" | "lg";
    /** Text of the label above the field. */
    label?: string;
    /** Help text under the field. */
    hint?: ReactNode;
    /** Text shown until a file has been chosen. */
    placeholder?: string;
    /** Whether the field and its button are disabled. */
    isDisabled?: boolean;
    /** Whether the field shows the error look. */
    isInvalid?: boolean;
    /** Whether a file must be chosen. */
    isRequired?: boolean;
    /** Hides the required mark on the label even when the field is required. */
    isRequiredIndicatorHidden?: boolean;
    /** MIME types or extensions the file dialog offers. */
    acceptedFileTypes?: string[];
    /** Whether more than one file can be chosen at once. */
    allowsMultiple?: boolean;
    /** Shows a spinner inside the field while the chosen file uploads. */
    isLoading?: boolean;
    /** Called with the chosen files, or `null` when the choice was cleared. */
    onChange?: (files: FileList | null) => void;
    /** Extra classes for the field root. */
    className?: string;
    /**
     * Text of the button that opens the file dialog.
     * @default "Upload"
     */
    buttonText?: string;
}

/** A small ring with a rotating arc, drawn over the end of the field while a file uploads. */
const UploadSpinner = () => (
    <svg viewBox="0 0 16 16" fill="none" className="pointer-events-none absolute top-1/2 right-3 z-20 size-4 -translate-y-1/2 text-fg-quaternary">
        <circle cx="8" cy="8" r="6.5" strokeWidth="1.5" className="stroke-current opacity-30" />
        <circle cx="8" cy="8" r="6.5" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="10 40" className="origin-center animate-spin stroke-current" />
    </svg>
);

/** A read-only field that shows the chosen file names, with a button that opens the file dialog. */
export const InputFile = ({
    size = "sm",
    label,
    hint,
    placeholder = "Choose a file",
    buttonText = "Upload",
    isDisabled,
    isInvalid,
    isRequired,
    isRequiredIndicatorHidden,
    isLoading,
    acceptedFileTypes,
    allowsMultiple,
    onChange,
    className,
}: InputFileProps) => {
    const pickerRef = useRef<HTMLInputElement>(null);
    const [summary, setSummary] = useState("");

    const openDialog = () => {
        const picker = pickerRef.current;
        if (!picker) return;
        // Start from an empty selection so that choosing the same file again still reports a change.
        if (picker.value) picker.value = "";
        picker.click();
    };

    const reportSelection = () => {
        const files = pickerRef.current?.files ?? null;
        const names = files ? Array.from(files, (file) => file.name) : [];
        setSummary(names.join(", "));
        onChange?.(files);
    };

    return (
        <>
            <InputGroup
                size={size}
                label={label}
                hint={hint}
                className={className}
                isDisabled={isDisabled}
                isInvalid={isInvalid}
                isRequired={isRequired}
                isRequiredIndicatorHidden={isRequiredIndicatorHidden}
                trailingAddon={
                    <Button size={size} variant="secondary" isDisabled={isDisabled} onClick={openDialog}>
                        {buttonText}
                    </Button>
                }
            >
                <div className="relative flex min-w-0 flex-1">
                    <InputBase
                        readOnly
                        value={summary}
                        placeholder={placeholder}
                        onClick={openDialog}
                        wrapperClassName="cursor-pointer"
                        inputClassName={cx("cursor-pointer", isLoading && "pr-9")}
                    />
                    {isLoading && <UploadSpinner />}
                </div>
            </InputGroup>

            <input
                ref={pickerRef}
                type="file"
                className="hidden"
                disabled={isDisabled}
                multiple={allowsMultiple}
                accept={acceptedFileTypes?.join(",")}
                onChange={reportSelection}
            />
        </>
    );
};

InputFile.displayName = "InputFile";
