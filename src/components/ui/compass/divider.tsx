import type { ReactNode } from "react";
import { Separator } from "react-aria-components";
import { cx } from "@/utils/cx";

/** A hairline that separates groups of content, optionally with a centered label ("or", a date). */
export interface DividerProps {
    /** Centered text such as "or" or a date (horizontal only). */
    label?: ReactNode;
    /** `horizontal` (default) or `vertical`, which stretches to the row height. */
    orientation?: "horizontal" | "vertical";
    className?: string;
}

export const Divider = ({ label, orientation = "horizontal", className }: DividerProps) => {
    if (orientation === "vertical") return <Separator orientation="vertical" className={cx("w-px self-stretch bg-border-secondary", className)} />;
    if (!label) return <Separator className={cx("h-px w-full border-0 bg-border-secondary", className)} />;
    return (
        <div className={cx("flex items-center gap-3", className)} role="separator">
            <span className="h-px flex-1 bg-border-secondary" />
            <span className="text-sm font-medium text-tertiary">{label}</span>
            <span className="h-px flex-1 bg-border-secondary" />
        </div>
    );
};
