import { focusRing } from "@/components/ui/compass/focus";
import { cx } from "@/utils/cx";
import type { PaginationRootProps } from "./pagination-base";
import { Pagination } from "./pagination-base";

interface PaginationDotProps extends Omit<PaginationRootProps, "children"> {
    /** How large the dots are. */
    size?: "md" | "lg";
    /** Use on a brand-colored surface: the dots switch to colors that stay visible there. */
    isBrand?: boolean;
    /** Puts the dots on a translucent pill, for use on top of images. */
    isFramed?: boolean;
}

const DOT_SIZE = {
    md: { row: "gap-3", frame: "p-2", dot: "h-2 w-2 after:-inset-x-1.5 after:-inset-y-2" },
    lg: { row: "gap-4", frame: "p-3", dot: "h-2.5 w-2.5 after:-inset-x-2 after:-inset-y-3" },
};

const dotColor = (isCurrent: boolean, isBrand?: boolean) => {
    if (isBrand) return isCurrent ? "bg-fg-white" : "bg-fg-brand-secondary";
    return isCurrent ? "bg-fg-brand-primary_alt" : "bg-quaternary";
};

export const PaginationDot = ({ isFramed, className, size = "md", isBrand, ...rootProps }: PaginationDotProps) => {
    const scale = DOT_SIZE[size];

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
                                    scale.dot,
                                    dotColor(entry.isCurrent, isBrand),
                                )}
                            />
                        ),
                    )
                }
            </Pagination.Context>
        </Pagination.Root>
    );
};
