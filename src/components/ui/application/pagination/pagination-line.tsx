import { focusRing } from "@/components/ui/compass/focus";
import { cx } from "@/utils/cx";
import type { PaginationRootProps } from "./pagination-base";
import { Pagination } from "./pagination-base";

interface PaginationLineProps extends Omit<PaginationRootProps, "children"> {
    /** How thick the segments are and how far apart they sit. */
    size?: "md" | "lg";
    /** Puts the segments on a translucent pill, for use on top of images. */
    isFramed?: boolean;
}

const LINE_SIZE = {
    md: { row: "gap-2", frame: "p-2", segment: "h-1.5 w-full after:-inset-x-1.5 after:-inset-y-2" },
    lg: { row: "gap-3", frame: "p-3", segment: "h-2 w-full after:-inset-x-2 after:-inset-y-3" },
};

export const PaginationLine = ({ isFramed, className, size = "md", ...rootProps }: PaginationLineProps) => {
    const scale = LINE_SIZE[size];

    return (
        <Pagination.Root
            {...rootProps}
            className={cx("flex h-max w-max", scale.row, isFramed && scale.frame, isFramed && "rounded-full bg-alpha-white/90 backdrop-blur", className)}
        >
            <Pagination.Context>
                {({ pages }) =>
                    pages.map((entry, position) =>
                        entry.type === "ellipsis" ? (
                            <Pagination.Ellipsis {...entry} key={position} />
                        ) : (
                            <Pagination.Item
                                key={position}
                                value={entry.value}
                                isCurrent={entry.isCurrent}
                                className={cx(
                                    "relative cursor-pointer rounded-full after:absolute",
                                    focusRing,
                                    scale.segment,
                                    entry.isCurrent ? "bg-fg-brand-primary_alt" : "bg-quaternary",
                                )}
                            />
                        ),
                    )
                }
            </Pagination.Context>
        </Pagination.Root>
    );
};
