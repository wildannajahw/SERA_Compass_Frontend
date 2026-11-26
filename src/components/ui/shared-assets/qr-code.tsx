import type { HTMLAttributes } from "react";
import { useEffect, useRef } from "react";
import QRCodeStyling, { type Options as QRCodeStylingOptions } from "qr-code-styling";
import { cx } from "@/utils/cx";

const scanFade = "radial-gradient(52.19% 100% at 50% 0%, black 0%, transparent 95.31%)";

/** A tinted band with a bright top edge that fades downward, laid over the lower half of a QR code to suggest a scanner. */
export const GradientScan = ({ className, style, ...bandProps }: HTMLAttributes<HTMLDivElement>) => (
    <div
        {...bandProps}
        className={cx("absolute bottom-0 h-1/2 w-full border-t border-brand bg-brand-solid/10", className)}
        style={{ maskImage: scanFade, WebkitMaskImage: scanFade, ...style }}
    />
);

/** Code width in pixels and the padding between the code and its corner brackets. */
const dimensions = {
    md: { pixels: 96, padding: "p-2" },
    lg: { pixels: 128, padding: "p-3" },
} as const;

/** One bracket per corner, each drawn with the two borders that meet there. */
const cornerBrackets = [
    "top-0 left-0 rounded-tl border-t-2 border-l-2",
    "top-0 right-0 rounded-tr border-t-2 border-r-2",
    "right-0 bottom-0 rounded-br border-r-2 border-b-2",
    "bottom-0 left-0 rounded-bl border-b-2 border-l-2",
];

interface QRCodeProps {
    /** The text or URL the QR code stands for. */
    value: string;
    /** Extra `qr-code-styling` options, such as dot shapes, colors or a center image. They are applied over the defaults. */
    options?: QRCodeStylingOptions;
    /**
     * How large the code is drawn: `md` is 96 pixels, `lg` is 128 pixels.
     *
     * @default "md"
     */
    size?: "md" | "lg";
    /** Classes added to the wrapper around the code and its corner brackets. */
    className?: string;
}

export const QRCode = ({ size = "md", value, options, className }: QRCodeProps) => {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const { pixels, padding } = dimensions[size];

    useEffect(() => {
        const mount = mountRef.current;
        if (!mount) return;

        // Start from an empty mount so a changed value replaces the old code.
        mount.replaceChildren();
        new QRCodeStyling({ width: pixels, height: pixels, data: value, type: "svg", ...options }).append(mount);
    }, [options, pixels, value]);

    return (
        <div className={cx("relative flex items-center justify-center", padding, className)}>
            <div ref={mountRef} />
            {cornerBrackets.map((corner) => (
                <div key={corner} aria-hidden="true" className={cx("absolute size-3 border-brand_alt", corner)} />
            ))}
        </div>
    );
};
