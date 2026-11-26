import { type HTMLAttributes, type ReactElement, type ReactNode, Children, cloneElement, useState } from "react";
import { filterDOMProps } from "@react-aria/utils";

interface FileTriggerProps {
    /**
     * MIME types or extensions the file dialog offers.
     */
    acceptedFileTypes?: Array<string>;
    /**
     * Whether more than one file can be chosen at once.
     */
    allowsMultiple?: boolean;
    /**
     * On devices with a camera, capture a new photo or video with the front (`user`) or back (`environment`) camera instead of browsing files.
     */
    defaultCamera?: "user" | "environment";
    /**
     * Called with the chosen files, or `null` when there are none.
     */
    onSelect?: (files: FileList | null) => void;
    /**
     * The single element that opens the file dialog when clicked, usually a button.
     */
    children: ReactNode;
    /**
     * Choose whole folders instead of single files.
     */
    acceptDirectory?: boolean;
}

/**
 * Turns its only child into a file picker: clicking the child opens the browser's file dialog.
 */
export const FileTrigger = ({ children, onSelect, acceptedFileTypes, allowsMultiple, defaultCamera, acceptDirectory, ...rest }: FileTriggerProps) => {
    // The picker element is kept in state (through a callback ref) so the click handler given to the child reads a plain value.
    const [picker, setPicker] = useState<HTMLInputElement | null>(null);

    const opener = Children.only(children) as ReactElement<HTMLAttributes<HTMLElement>>;

    // `webkitdirectory` is not in every version of the React types, so it is added as a loose attribute.
    const folderMode: Record<string, string> = acceptDirectory ? { webkitdirectory: "" } : {};

    return (
        <>
            {cloneElement(opener, { onClick: () => picker?.click() })}
            <input
                {...filterDOMProps(rest)}
                {...folderMode}
                ref={setPicker}
                type="file"
                style={{ display: "none" }}
                accept={acceptedFileTypes?.join(",")}
                multiple={allowsMultiple}
                capture={defaultCamera}
                // Forget the last choice as the dialog opens, so choosing the same file again still reports a change.
                onClick={(event) => {
                    event.currentTarget.value = "";
                }}
                onChange={(event) => onSelect?.(event.target.files)}
            />
        </>
    );
};
