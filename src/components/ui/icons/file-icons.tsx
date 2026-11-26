// Compass's own file-type icons: a page with a folded corner and a label band that names the type.
// Colors are semantic tokens, so one drawing works in light and dark.
import type { SVGProps } from "react";
import { cx } from "@/utils/cx";

/** The file types with their own label. Anything else falls back to a MIME category or a blank page. */
export const FILE_ICON_TYPES = [
    "empty", "folder", "document", "spreadsheets", "image", "img", "video", "video-01", "video-02", "audio", "code",
    "aep", "ai", "avi", "css", "csv", "dmg", "doc", "docx", "eps", "exe", "fig", "gif", "html", "indd", "java", "jpeg", "jpg", "js", "json",
    "mkv", "mp3", "mp4", "mpeg", "pdf", "pdf-simple", "png", "ppt", "pptx", "psd", "rar", "rss", "sql", "svg", "tiff", "txt", "wav", "webp",
    "xls", "xlsx", "xml", "zip",
] as const;

/** A known file type, a file extension, or a MIME type such as `application/pdf`. */
export type FileIconType = (typeof FILE_ICON_TYPES)[number] | (string & {});
export type FileIconVariant = "default" | "gray" | "solid";

export interface FileIconProps extends Omit<SVGProps<SVGSVGElement>, "type"> {
    /** What the file is: an extension (`pdf`, `csv`), a category (`image`, `folder`, `empty`) or a MIME type (`application/pdf`). Default `empty`. */
    type?: FileIconType;
    /** `default`: an outlined page with a colored label. `gray`: the same with a neutral label. `solid`: a page filled with the type's color. */
    variant?: FileIconVariant;
    /** Width and height in pixels when no `size-*` class is given. Default 40. */
    size?: number;
}

type Tone = "error" | "brand" | "success" | "warning" | "accent" | "gray";

const tones: Record<Tone, string> = {
    error: "fill-bg-error-solid",
    brand: "fill-bg-brand-solid",
    success: "fill-bg-success-solid",
    warning: "fill-bg-warning-solid",
    accent: "fill-bg-accent-solid",
    gray: "fill-bg-secondary-solid",
};

const group = (tone: Tone, types: string) => Object.fromEntries(types.split(" ").map((type) => [type, tone]));
const toneByType: Record<string, Tone> = {
    ...group("error", "pdf"),
    ...group("brand", "doc docx txt rss"),
    ...group("success", "xls xlsx csv"),
    ...group("warning", "ppt pptx mp3 mp4 wav avi mkv mpeg aud vid"),
    ...group("accent", "img jpg jpeg png gif svg webp tiff psd fig ai eps indd aep"),
    ...group("gray", "code css html java js json sql xml zip rar exe dmg"),
};

// Categories and long names, as the label they show.
const aliases: Record<string, string> = {
    document: "doc", spreadsheets: "xls", image: "img", video: "vid", "video-01": "vid", "video-02": "vid", audio: "aud", "pdf-simple": "pdf",
};

// MIME subtypes that don't already read as an extension.
const mimeSubtypes: Record<string, string> = {
    plain: "txt", "svg+xml": "svg", javascript: "js", msword: "doc", "x-zip-compressed": "zip", "vnd.rar": "rar", "vnd.ms-excel": "xls", "vnd.ms-powerpoint": "ppt",
    "vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
    "vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
    "vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
};
const mimeCategories: Record<string, string> = { image: "img", video: "vid", audio: "aud", text: "txt" };

/** The label for a type: at most four characters, or nothing for a blank page. */
const labelFor = (type: string): string => {
    const value = type.trim().toLowerCase().replace(/^\./, "");
    if (!value || value === "empty") return "";
    if (value.includes("/")) {
        const [category, subtype = ""] = value.split("/");
        const known = mimeSubtypes[subtype] ?? (subtype in toneByType ? subtype : mimeCategories[category]);
        return known ?? "";
    }
    const label = aliases[value] ?? value;
    return /^[a-z0-9]{1,4}$/.test(label) ? label : "";
};

/**
 * A file-type icon. Decorative by default (`aria-hidden`): put the file's name or type in text next to it.
 *
 * @example
 * <FileIcon type="pdf" className="size-10" />
 * <FileIcon type="text/csv" variant="solid" />
 */
export const FileIcon = ({ type = "empty", variant = "default", size = 40, className, ...props }: FileIconProps) => {
    const isFolder = type === "folder";
    const label = isFolder ? "" : labelFor(type);
    const tone = variant === "gray" ? tones.gray : tones[isFolder ? "brand" : (toneByType[label] ?? "gray")];
    const isSolid = variant === "solid";
    const outline = "fill-bg-primary stroke-border-primary";
    const text = { textAnchor: "middle" as const, dominantBaseline: "central" as const, fontSize: label.length > 3 ? 7 : 8, fontWeight: 700, className: "fill-fg-white" };

    return (
        <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" {...props} className={cx("shrink-0", className)}>
            {isFolder ? (
                <>
                    <path d="M4 10a3 3 0 0 1 3-3h8.3a3 3 0 0 1 2.2 1l1.6 1.7a1 1 0 0 0 .7.3H33a3 3 0 0 1 3 3v4H4z" strokeWidth={1.5} className={isSolid ? cx(tone, "opacity-70") : "fill-bg-tertiary stroke-border-primary"} />
                    <rect x={4} y={14} width={32} height={19} rx={3} strokeWidth={1.5} className={isSolid ? tone : outline} />
                </>
            ) : (
                <>
                    <path d="M10 1.75h15.5l9.75 9.75V35A3.25 3.25 0 0 1 32 38.25H10A3.25 3.25 0 0 1 6.75 35V5A3.25 3.25 0 0 1 10 1.75Z" strokeWidth={1.5} strokeLinejoin="round" className={isSolid ? tone : outline} />
                    {isSolid ? (
                        <path d="M25.5 1.75v6.75a3 3 0 0 0 3 3h6.75z" className="fill-bg-primary opacity-40" />
                    ) : (
                        <path d="M25.5 1.75v6.75a3 3 0 0 0 3 3h6.75" strokeWidth={1.5} strokeLinejoin="round" className="stroke-border-primary" />
                    )}
                    {label && !isSolid && <rect x={1} y={18.5} width={28} height={14} rx={3} className={tone} />}
                    {label && (
                        <text x={isSolid ? 21 : 15} y={isSolid ? 27 : 25.75} {...text}>
                            {label.toUpperCase()}
                        </text>
                    )}
                </>
            )}
        </svg>
    );
};
