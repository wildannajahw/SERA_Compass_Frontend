import type { ChangeEvent, ComponentProps, ComponentPropsWithRef, DragEvent as ReactDragEvent, ReactNode } from "react";
import { useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/base/buttons/button";
import { ButtonUtility } from "@/components/ui/base/buttons/button-utility";
import { ProgressBar } from "@/components/ui/base/progress-indicators/progress-indicators";
import { FeaturedIcon } from "@/components/ui/foundations/featured-icon/featured-icon";
import { CircleCheck, CircleX, CloudUpload, FileIcon, Trash } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

const SIZE_UNITS = ["B", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];

/**
 * Turns a byte count into a short label such as "512 KB" or "3 MB".
 * The number is rounded down to a whole unit.
 */
export const getReadableFileSize = (bytes: number) => {
    if (bytes === 0) return "0 KB";
    const unit = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${Math.floor(bytes / 1024 ** unit)} ${SIZE_UNITS[unit]}`;
};

/** Checks one file against an `accept` list of extensions (".csv"), type groups ("image/*") and exact MIME types. */
const matchesAccept = (file: File, accept: string | undefined) => {
    if (!accept) return true;

    const fileName = file.name.toLowerCase();
    const extension = `.${fileName.split(".").pop()}`;

    return accept.split(",").some((entry) => {
        const rule = entry.trim();
        if (rule.startsWith(".")) return extension === rule.toLowerCase();
        if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, rule.indexOf("/") + 1));
        return file.type === rule;
    });
};

/** Packs files into a `FileList`, the shape the callbacks hand out. */
const toFileList = (files: File[]) => {
    const transfer = new DataTransfer();
    for (const file of files) transfer.items.add(file);
    return transfer.files;
};

interface FileUploadDropZoneProps {
    /** Extra classes for the drop zone box. */
    className?: string;
    /** A short line under the upload link that says which files are welcome, such as "CSV, up to 5 MB". */
    hint?: string;
    /** Turns off both dropping and choosing files. */
    isDisabled?: boolean;
    /**
     * The file types to take, as for a file input: extensions, type groups or MIME types,
     * separated by commas. For example ".pdf,image/*".
     */
    accept?: string;
    /** Lets people add several files at once. When false, only the first file of a drop is used. */
    allowsMultiple?: boolean;
    /** The largest file to take, in bytes. */
    maxSize?: number;
    /** Runs with the files that passed the type and size checks. */
    onDropFiles?: (files: FileList) => void;
    /** Runs with the files whose type is not in `accept`. */
    onDropUnacceptedFiles?: (files: FileList) => void;
    /** Runs with the files that are larger than `maxSize`. */
    onSizeLimitExceed?: (files: FileList) => void;
}

/** A box people can drop files on, with a link that opens the file chooser. */
export const FileUploadDropZone = ({
    className,
    hint,
    isDisabled,
    accept,
    allowsMultiple = true,
    maxSize,
    onDropFiles,
    onDropUnacceptedFiles,
    onSizeLimitExceed,
}: FileUploadDropZoneProps) => {
    const inputId = useId();
    const inputRef = useRef<HTMLInputElement>(null);
    const [isHovered, setIsHovered] = useState(false);
    const [hasRejection, setHasRejection] = useState(false);

    const receive = (incoming: File[]) => {
        const candidates = allowsMultiple ? incoming : incoming.slice(0, 1);
        const tooLarge: File[] = [];
        const wrongType: File[] = [];
        const accepted: File[] = [];

        // Size is checked before type, so an oversized file of the wrong type is reported as too large.
        for (const file of candidates) {
            if (maxSize && file.size > maxSize) tooLarge.push(file);
            else if (matchesAccept(file, accept)) accepted.push(file);
            else wrongType.push(file);
        }

        const reportSize = tooLarge.length > 0 && typeof onSizeLimitExceed === "function";
        const reportType = wrongType.length > 0 && typeof onDropUnacceptedFiles === "function";
        setHasRejection(reportSize || reportType);

        if (reportSize) onSizeLimitExceed?.(toFileList(tooLarge));
        if (accepted.length > 0) onDropFiles?.(toFileList(accepted));
        if (reportType) onDropUnacceptedFiles?.(toFileList(wrongType));

        // Emptying the input lets the same file be chosen again straight away.
        if (inputRef.current) inputRef.current.value = "";
    };

    /** Claims a drag event for the drop zone and records whether something is hovering over it. */
    const track = (hovering: boolean) => (event: ReactDragEvent<HTMLDivElement>) => {
        if (isDisabled) return;
        event.preventDefault();
        event.stopPropagation();
        setIsHovered(hovering);
    };
    const enter = track(true);
    const leave = track(false);

    const drop = (event: ReactDragEvent<HTMLDivElement>) => {
        if (isDisabled) return;
        leave(event);
        receive(Array.from(event.dataTransfer.files));
    };

    const choose = (event: ChangeEvent<HTMLInputElement>) => receive(Array.from(event.target.files ?? []));

    return (
        <div
            data-dropzone
            onDragEnter={enter}
            onDragOver={enter}
            onDragLeave={leave}
            onDragEnd={leave}
            onDrop={drop}
            className={cx(
                "relative flex flex-col items-center gap-3 rounded-xl bg-primary px-6 py-4 text-tertiary ring-1 ring-secondary transition duration-100 ease-linear ring-inset",
                isHovered && "ring-2 ring-brand",
                isDisabled && "cursor-not-allowed bg-secondary",
                className,
            )}
        >
            <FeaturedIcon icon={CloudUpload} color="gray" variant="modern" size="md" className={cx(isDisabled && "opacity-50")} />

            <div className="flex flex-col gap-1 text-center">
                <div className="flex justify-center gap-1 text-center">
                    <input
                        ref={inputRef}
                        id={inputId}
                        type="file"
                        className="peer sr-only"
                        accept={accept}
                        multiple={allowsMultiple}
                        disabled={isDisabled}
                        onChange={choose}
                    />
                    <label htmlFor={inputId} className="flex cursor-pointer">
                        <Button variant="link" size="md" isDisabled={isDisabled} onClick={() => inputRef.current?.click()}>
                            Click to upload <span className="md:hidden">and attach files</span>
                        </Button>
                    </label>
                    <span className="text-sm max-md:hidden">or drag and drop</span>
                </div>
                <p className={cx("text-xs transition duration-100 ease-linear", hasRejection && "text-error-primary")}>
                    {hint || "SVG, PNG, JPG or GIF (max. 800x400px)"}
                </p>
            </div>
        </div>
    );
};

export interface FileListItemProps {
    /** The file's name. Long names are cut off with an ellipsis. */
    name: string;
    /** The file's size in bytes. */
    size: number;
    /** How much has uploaded, from 0 to 100. At 100 the item reads as complete. */
    progress: number;
    /** Marks the upload as failed: an error outline, a "Failed" status and a "Try again" link. */
    isFailed?: boolean;
    /** The file type, which picks the icon. */
    type?: ComponentProps<typeof FileIcon>["type"];
    /** Extra classes for the list item. */
    className?: string;
    /** Which look of the file icon to use. */
    fileIconVariant?: ComponentProps<typeof FileIcon>["variant"];
    /** Runs when the delete button is pressed. */
    onDelete?: () => void;
    /** Runs when "Try again" is pressed on a failed upload. */
    onRetry?: () => void;
}

const UPLOAD_DONE = 100;

const Separator = () => <hr className="h-3 w-px rounded-t-full rounded-b-full border-none bg-border-primary" />;

const FileName = ({ children }: { children: ReactNode }) => <p className="truncate text-sm font-medium text-secondary">{children}</p>;

const DeleteAction = ({ onPress }: { onPress?: () => void }) => (
    <ButtonUtility variant="tertiary" size="xs" icon={Trash} tooltip="Delete" className="-mt-2 -mr-2 self-start" onClick={onPress} />
);

const RetryAction = ({ onPress }: { onPress?: () => void }) => (
    <Button variant="link" color="error" size="sm" className="mt-1.5" onClick={onPress}>
        Try again
    </Button>
);

/** The cloud or check mark that goes with an upload that is under way or finished. */
const TransferIcon = ({ isDone }: { isDone: boolean }) =>
    isDone ? <CircleCheck className="size-4 stroke-[2.5px] text-fg-success-primary" /> : <CloudUpload className="size-4 stroke-[2.5px] text-fg-quaternary" />;

/** The status of an upload as an icon with a word: complete, uploading or failed. */
const UploadStatus = ({ isDone, isFailed }: { isDone: boolean; isFailed?: boolean }) => (
    <div className="flex items-center gap-1">
        {isDone && (
            <>
                <TransferIcon isDone />
                <p className="text-sm font-medium text-success-primary">Complete</p>
            </>
        )}
        {!isDone && !isFailed && (
            <>
                <TransferIcon isDone={false} />
                <p className="text-sm font-medium text-quaternary">Uploading...</p>
            </>
        )}
        {isFailed && (
            <>
                <CircleX className="size-4 text-fg-error-primary" />
                <p className="text-sm font-medium text-error-primary">Failed</p>
            </>
        )}
    </div>
);

/** An uploaded file with its progress as a bar under the details. */
export const FileListItemProgressBar = ({ name, size, progress, isFailed, type, fileIconVariant, onDelete, onRetry, className }: FileListItemProps) => (
    <motion.li
        layout="position"
        className={cx(
            "relative flex gap-3 rounded-xl bg-primary p-4 ring-1 ring-secondary transition-shadow duration-100 ease-linear ring-inset",
            isFailed && "ring-2 ring-error",
            className,
        )}
    >
        <FileIcon type={type ?? "empty"} variant={fileIconVariant ?? "default"} className="size-10 shrink-0" />

        <div className="flex min-w-0 flex-1 flex-col items-start">
            <div className="flex w-full max-w-full min-w-0 flex-1">
                <div className="min-w-0 flex-1">
                    <FileName>{name}</FileName>
                    <div className="mt-0.5 flex items-center gap-2">
                        <p className="truncate text-sm whitespace-nowrap text-tertiary">{getReadableFileSize(size)}</p>
                        <Separator />
                        <UploadStatus isDone={progress === UPLOAD_DONE} isFailed={isFailed} />
                    </div>
                </div>
                <DeleteAction onPress={onDelete} />
            </div>

            {isFailed ? (
                <RetryAction onPress={onRetry} />
            ) : (
                <div className="mt-1 w-full">
                    <ProgressBar labelPosition="right" min={0} max={100} value={progress} />
                </div>
            )}
        </div>
    </motion.li>
);

/** An uploaded file whose whole row fills up as the upload progresses. */
export const FileListItemProgressFill = ({ name, size, progress, isFailed, type, fileIconVariant, onDelete, onRetry, className }: FileListItemProps) => {
    const isDone = progress === UPLOAD_DONE;

    return (
        <motion.li layout="position" className={cx("relative flex gap-3 overflow-hidden rounded-xl bg-primary p-4", className)}>
            <div
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className={cx("absolute inset-0 size-full bg-secondary transition duration-75 ease-linear", isDone && "opacity-0")}
                style={{ transform: `translateX(-${100 - progress}%)` }}
            />
            {/* The outline sits above the fill so the fill never covers it. */}
            <div
                className={cx(
                    "absolute inset-0 size-full rounded-[inherit] ring-1 ring-secondary transition duration-100 ease-linear ring-inset",
                    isFailed && "ring-2 ring-error",
                )}
            />

            <FileIcon type={type ?? "empty"} variant={fileIconVariant ?? "solid"} className="relative size-10 shrink-0" />

            <div className="relative flex min-w-0 flex-1">
                <div className="relative flex min-w-0 flex-1 flex-col items-start">
                    <div className="w-full min-w-0 flex-1">
                        <FileName>{name}</FileName>
                        <div className="mt-0.5 flex items-center gap-2">
                            <p className="text-sm text-tertiary">{isFailed ? "Upload failed, please try again" : getReadableFileSize(size)}</p>
                            {!isFailed && (
                                <>
                                    <Separator />
                                    <div className="flex items-center gap-1">
                                        <TransferIcon isDone={isDone} />
                                        <p className="text-sm text-tertiary">{progress}%</p>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                    {isFailed && <RetryAction onPress={onRetry} />}
                </div>
                <DeleteAction onPress={onDelete} />
            </div>
        </motion.li>
    );
};

const FileUploadRoot = ({ className, children, ...rest }: ComponentPropsWithRef<"div">) => (
    <div {...rest} className={cx("flex flex-col gap-4", className)}>
        {children}
    </div>
);

const FileUploadList = ({ className, children, ...rest }: ComponentPropsWithRef<"ul">) => (
    <ul {...rest} className={cx("flex flex-col gap-3", className)}>
        <AnimatePresence initial={false}>{children}</AnimatePresence>
    </ul>
);

/** The upload parts under one name: `Root`, `DropZone`, `List` and the two list items. */
export const FileUpload = {
    Root: FileUploadRoot,
    List: FileUploadList,
    DropZone: FileUploadDropZone,
    ListItemProgressBar: FileListItemProgressBar,
    ListItemProgressFill: FileListItemProgressFill,
};
