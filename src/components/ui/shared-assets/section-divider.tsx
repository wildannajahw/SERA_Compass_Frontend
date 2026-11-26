import type { HTMLAttributes } from "react";
import { cx } from "@/utils/cx";

/** A thin horizontal rule between page sections, kept inside the page container and its side padding. */
export const SectionDivider = ({ className, ...wrapperProps }: HTMLAttributes<HTMLDivElement>) => (
    <div {...wrapperProps} className={cx("mx-auto max-w-container px-4 md:px-8", className)}>
        <hr className="h-px w-full border-none bg-border-secondary" />
    </div>
);
