import type { ReactNode } from "react";
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/base/button-group/button-group";
import { Button } from "@/components/ui/base/buttons/button";
import { InputBase } from "@/components/ui/base/input/input";
import { Select } from "@/components/ui/base/select/select";
import { focusRing } from "@/components/ui/compass/focus";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "@/components/ui/icons";
import { useBreakpoint } from "@/hooks/use-breakpoint";
import { cx } from "@/utils/cx";
import type { PaginationRootProps } from "./pagination-base";
import { Pagination } from "./pagination-base";

const PAGE_SIZES = [10, 25, 50, 100];

/** Padding and top rule shared by the variants that sit at the bottom of a card. */
const cardFooter = "border-t border-secondary px-4 py-3 md:px-6 md:pt-3 md:pb-4";
/** Layout and top rule shared by the variants that sit at the bottom of a page. */
const pageFooter = "flex w-full items-center justify-between gap-3 border-t border-secondary pt-4 md:pt-5";

/** "Page 2 of 10", with the two numbers emphasized. */
const PageOfTotal = ({ page, total }: { page: number; total: number }) => (
    <>
        Page <span className="font-medium">{page}</span> of <span className="font-medium">{total}</span>
    </>
);

interface PageNumbersProps {
    /** Draws the page buttons as circles. */
    isRounded?: boolean;
    /** Extra classes for the "Page x of y" text that replaces the numbers on small screens. */
    summaryClassName?: string;
}

/** The numbered page buttons on medium screens and up, and a "Page x of y" summary below that. */
const PageNumbers = ({ isRounded, summaryClassName }: PageNumbersProps) => (
    <Pagination.Context>
        {({ pages, currentPage, total }) => (
            <>
                <div className="hidden justify-center gap-0.5 md:flex">
                    {pages.map((entry, position) =>
                        entry.type === "ellipsis" ? (
                            <Pagination.Ellipsis key={position} className="flex size-9 shrink-0 items-center justify-center text-tertiary">
                                …
                            </Pagination.Ellipsis>
                        ) : (
                            <Pagination.Item
                                key={position}
                                value={entry.value}
                                isCurrent={entry.isCurrent}
                                className={({ isSelected }) =>
                                    cx(
                                        "flex size-9 cursor-pointer items-center justify-center p-3 text-sm font-medium transition duration-100 ease-linear",
                                        "hover:bg-primary_hover hover:text-secondary focus-visible:z-10 focus-visible:bg-primary_hover",
                                        focusRing,
                                        isRounded ? "rounded-full" : "rounded-lg",
                                        isSelected ? "bg-primary_hover text-secondary" : "text-quaternary",
                                    )
                                }
                            >
                                {entry.value}
                            </Pagination.Item>
                        ),
                    )}
                </div>

                <div className={cx("flex justify-center text-sm whitespace-pre text-fg-secondary md:hidden", summaryClassName)}>
                    <PageOfTotal page={currentPage} total={total} />
                </div>
            </>
        )}
    </Pagination.Context>
);

interface StepButtonProps {
    /** Which way the button moves. */
    direction: "prev" | "next";
    /** The button style: a bordered button or a plain gray link. */
    variant: "secondary" | "link";
    /** Classes passed to the trigger, used to show or hide the button at a breakpoint. */
    className?: string;
}

/** A "Previous" or "Next" button with an arrow. The word is dropped below the `md` breakpoint. */
const StepButton = ({ direction, variant, className }: StepButtonProps) => {
    const showsWord = useBreakpoint("md");
    const look = variant === "link" ? ({ variant: "link", color: "gray" } as const) : ({ variant: "secondary" } as const);

    if (direction === "prev") {
        return (
            <Pagination.PrevTrigger asChild className={className}>
                <Button iconLeading={ArrowLeft} size="sm" {...look}>
                    {showsWord ? "Previous" : undefined}
                </Button>
            </Pagination.PrevTrigger>
        );
    }

    return (
        <Pagination.NextTrigger asChild className={className}>
            <Button iconTrailing={ArrowRight} size="sm" {...look}>
                {showsWord ? "Next" : undefined}
            </Button>
        </Pagination.NextTrigger>
    );
};

/** Previous on the left, page numbers in the middle, next on the right, all with bordered buttons. */
const CenteredNumbers = ({ isRounded }: { isRounded?: boolean }) => (
    <>
        <div className="flex flex-1 justify-start">
            <StepButton direction="prev" variant="secondary" />
        </div>
        <PageNumbers isRounded={isRounded} />
        <div className="flex flex-1 justify-end">
            <StepButton direction="next" variant="secondary" />
        </div>
    </>
);

interface PaginationProps extends Partial<Omit<PaginationRootProps, "children">> {
    /** Draws the page buttons as circles instead of rounded squares. */
    isRounded?: boolean;
}

export const PaginationPageDefault = ({ isRounded, page = 1, total = 10, className, ...rootProps }: PaginationProps) => (
    <Pagination.Root {...rootProps} page={page} total={total} className={cx(pageFooter, className)}>
        <div className="hidden flex-1 justify-start md:flex">
            <StepButton direction="prev" variant="link" />
        </div>
        <StepButton direction="prev" variant="secondary" className="md:hidden" />

        <PageNumbers isRounded={isRounded} />

        <div className="hidden flex-1 justify-end md:flex">
            <StepButton direction="next" variant="link" />
        </div>
        <StepButton direction="next" variant="secondary" className="md:hidden" />
    </Pagination.Root>
);

export const PaginationPageMinimalCenter = ({ isRounded, page = 1, total = 10, className, ...rootProps }: PaginationProps) => (
    <Pagination.Root {...rootProps} page={page} total={total} className={cx(pageFooter, className)}>
        <CenteredNumbers isRounded={isRounded} />
    </Pagination.Root>
);

export const PaginationCardDefault = ({ isRounded, page = 1, total = 10, ...rootProps }: PaginationProps) => (
    <Pagination.Root {...rootProps} page={page} total={total} className={cx("flex w-full items-center justify-between gap-3", cardFooter)}>
        <CenteredNumbers isRounded={isRounded} />
    </Pagination.Root>
);

interface CompactPagerProps {
    /** The page being viewed. */
    page: number;
    /** How many pages there are. */
    total: number;
    /** Called with the new page number. */
    onPageChange?: (page: number) => void;
}

/** Small-screen pager: two arrow buttons either side of "Page x of y". Hidden from `md` up. */
const CompactPager = ({ page, total, onPageChange }: CompactPagerProps) => (
    <nav aria-label="Pagination" className="flex items-center justify-between md:hidden">
        <Button
            aria-label="Go to previous page"
            iconLeading={ArrowLeft}
            variant="secondary"
            size="sm"
            onClick={() => onPageChange?.(Math.max(0, page - 1))}
        />
        <span className="text-sm text-fg-secondary">
            <PageOfTotal page={page} total={total} />
        </span>
        <Button aria-label="Go to next page" iconLeading={ArrowRight} variant="secondary" size="sm" onClick={() => onPageChange?.(Math.min(total, page + 1))} />
    </nav>
);

interface PaginationCardMinimalProps {
    /** The page being viewed. */
    page?: number;
    /** How many pages there are. */
    total?: number;
    /** How many rows a page holds. Shown in the page size picker. */
    pageSize?: number;
    /** Where the buttons sit: on the left, split around a centered page size picker, or on the right. */
    align?: "left" | "center" | "right";
    /** Extra classes for the outer element. */
    className?: string;
    /** Called with the new page number when the person moves to another page. */
    onPageChange?: (page: number) => void;
    /** Called with the new number of rows per page when the person picks one. */
    onPageSizeChange?: (pageSize: number) => void;
}

export const PaginationCardMinimal = ({
    page = 1,
    total = 10,
    pageSize = 10,
    align = "left",
    onPageChange,
    className,
    onPageSizeChange,
}: PaginationCardMinimalProps) => {
    const isCentered = align === "center";
    const slot = (side: "justify-start" | "justify-end", content: ReactNode) => <div className={cx(isCentered && "flex flex-1", isCentered && side)}>{content}</div>;

    return (
        <div className={cx(cardFooter, className)}>
            <CompactPager page={page} total={total} onPageChange={onPageChange} />

            <nav aria-label="Pagination" className={cx("hidden items-center gap-3 md:flex", isCentered && "justify-between")}>
                {slot(
                    "justify-start",
                    <Button isDisabled={page === 1} variant="secondary" size="sm" onClick={() => onPageChange?.(Math.max(0, page - 1))}>
                        Previous
                    </Button>,
                )}

                <div
                    className={cx(
                        "flex items-center gap-3",
                        align === "right" && "order-first mr-auto",
                        align === "left" && "order-last ml-auto flex-row-reverse",
                    )}
                >
                    <span className="text-sm font-medium text-fg-secondary">
                        Page {page} of {total}
                    </span>
                    <Select
                        aria-label="Page Size"
                        size="sm"
                        value={pageSize}
                        onChange={(value) => onPageSizeChange?.(value as number)}
                        items={PAGE_SIZES.map((rows) => ({ id: rows, label: `${rows} per page` }))}
                    >
                        {(option) => (
                            <Select.Item id={option.id} key={option.id}>
                                {String(option.id)}
                            </Select.Item>
                        )}
                    </Select>
                </div>

                {slot(
                    "justify-end",
                    <Button isDisabled={page === total} variant="secondary" size="sm" onClick={() => onPageChange?.(Math.min(total, page + 1))}>
                        Next
                    </Button>,
                )}
            </nav>
        </div>
    );
};

interface PaginationButtonGroupProps extends Partial<Omit<PaginationRootProps, "children">> {
    /** Where the group sits in its row. */
    align?: "left" | "center" | "right";
}

const GROUP_ALIGNMENT = { left: "justify-start", center: "justify-center", right: "justify-end" };

export const PaginationButtonGroup = ({ align = "left", page = 1, total = 10, ...rootProps }: PaginationButtonGroupProps) => {
    const showsWord = useBreakpoint("md");
    const cell = "size-9 items-center justify-center";

    return (
        <div className={cx("flex", cardFooter, GROUP_ALIGNMENT[align])}>
            <Pagination.Root {...rootProps} page={page} total={total}>
                <Pagination.Context>
                    {({ pages }) => (
                        <ButtonGroup size="sm">
                            <Pagination.PrevTrigger asChild>
                                <ButtonGroupItem iconLeading={ArrowLeft}>{showsWord ? "Previous" : undefined}</ButtonGroupItem>
                            </Pagination.PrevTrigger>

                            {pages.map((entry, position) =>
                                entry.type === "ellipsis" ? (
                                    <Pagination.Ellipsis key={position}>
                                        <ButtonGroupItem className={cx("pointer-events-none rounded-none!", cell)}>…</ButtonGroupItem>
                                    </Pagination.Ellipsis>
                                ) : (
                                    <Pagination.Item key={position} value={entry.value} isCurrent={entry.isCurrent} asChild>
                                        <ButtonGroupItem isSelected={entry.isCurrent} className={cell}>
                                            {entry.value}
                                        </ButtonGroupItem>
                                    </Pagination.Item>
                                ),
                            )}

                            <Pagination.NextTrigger asChild>
                                <ButtonGroupItem iconTrailing={ArrowRight}>{showsWord ? "Next" : undefined}</ButtonGroupItem>
                            </Pagination.NextTrigger>
                        </ButtonGroup>
                    )}
                </Pagination.Context>
            </Pagination.Root>
        </div>
    );
};

interface PaginationCardAdvancedProps {
    /** The page being viewed. Also shown in the editable page field. */
    page?: number;
    /** How many pages there are. */
    total?: number;
    /** How many rows a page holds. Shown in the rows per page picker. */
    pageSize?: number;
    /** Whether the controls spread across the row or the page buttons sit in the center. */
    align?: "space-between" | "center";
    /** Extra classes for the outer element. */
    className?: string;
    /** Called with the new page number when the person moves to another page or types one. */
    onPageChange?: (page: number) => void;
    /** Called with the new number of rows per page when the person picks one. */
    onPageSizeChange?: (pageSize: number) => void;
}

export const PaginationCardAdvanced = ({
    page = 1,
    total = 10,
    pageSize = 10,
    align = "space-between",
    onPageChange,
    className,
    onPageSizeChange,
}: PaginationCardAdvancedProps) => {
    const isCentered = align === "center";

    return (
        <div className={cx(cardFooter, className)}>
            <Pagination.Root page={page} total={total} onPageChange={onPageChange} className={cx("flex items-center gap-3", isCentered && "justify-between")}>
                <div className="hidden items-center gap-2 text-sm font-medium whitespace-nowrap text-fg-secondary md:flex">
                    Page
                    <InputBase
                        aria-label="Page"
                        size="sm"
                        value={String(page)}
                        onChange={(event) => onPageChange?.(Number(event.target.value))}
                        wrapperClassName="min-w-9"
                        inputClassName="text-center min-w-9 field-sizing-content"
                    />
                    of {total}
                </div>

                <hr className={cx("mx-1 h-4 w-px border-l border-primary max-md:hidden", isCentered && "hidden")} />

                <div className={cx("hidden items-center gap-2 md:flex", isCentered && "order-last")}>
                    <span className="text-sm font-medium whitespace-nowrap text-secondary">Rows per page</span>
                    <Select
                        aria-label="Page Size"
                        size="sm"
                        value={pageSize}
                        onChange={(value) => onPageSizeChange?.(value as number)}
                        items={PAGE_SIZES.map((rows) => ({ id: rows, label: String(rows) }))}
                    >
                        {(option) => (
                            <Select.Item selectionIndicator="none" id={option.id}>
                                {option.label}
                            </Select.Item>
                        )}
                    </Select>
                </div>

                <div className={cx("flex flex-1 items-center gap-4 md:ml-auto", isCentered ? "md:justify-center" : "md:justify-end")}>
                    <div className="flex gap-2">
                        <Button iconLeading={ChevronsLeft} variant="secondary" size="sm" isDisabled={page === 1} onClick={() => onPageChange?.(1)} />
                        <Pagination.PrevTrigger asChild>
                            <Button iconLeading={ChevronLeft} variant="secondary" size="sm" />
                        </Pagination.PrevTrigger>
                    </div>

                    <PageNumbers summaryClassName="flex-1" />

                    <div className="flex gap-2">
                        <Button iconTrailing={ChevronsRight} variant="secondary" size="sm" isDisabled={page === total} onClick={() => onPageChange?.(total)} />
                        <Pagination.NextTrigger asChild>
                            <Button iconTrailing={ChevronRight} variant="secondary" size="sm" />
                        </Pagination.NextTrigger>
                    </div>
                </div>
            </Pagination.Root>
        </div>
    );
};
