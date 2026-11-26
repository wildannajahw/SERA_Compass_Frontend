"use client";

import type { ReactNode } from "react";
import { Check, Copy } from "@/components/ui/icons";
import { Button as AriaButton } from "react-aria-components";
import { useClipboard } from "@/hooks/use-clipboard";
import { cx } from "@/utils/cx";
import { focusRing } from "./focus";
import { Skeleton } from "./skeleton";

export interface DescriptionListItem {
    /** Identifies the item. Default: its position. */
    id?: string;
    /** The field name, e.g. "Customer". */
    label: ReactNode;
    /** The value: text, a Badge, a link, an AvatarLabelGroup. Empty values show a dash. */
    value?: ReactNode;
    /** A short note under the value, e.g. "Changed 2 days ago by Ravi". */
    hint?: ReactNode;
    /** Adds a copy button that copies this text (ids, emails, account numbers). */
    copyValue?: string;
    /** A control at the end of the row, e.g. an "Edit" link button. */
    action?: ReactNode;
    /** In the `stacked` layout, how many columns the item spans. `full` takes the whole row (addresses, notes). */
    span?: 1 | 2 | 3 | "full";
}

export interface DescriptionListProps {
    /** The fields to show, in reading order. */
    items: DescriptionListItem[];
    /** `horizontal` (default): label beside value, one field per row. `stacked`: label above value, in a grid of `columns`. */
    layout?: "horizontal" | "stacked";
    /** Columns in the `stacked` layout on wide screens. Default 2. */
    columns?: 1 | 2 | 3;
    /** `sm` for side panels and expanded table rows; `md` (default). */
    size?: "sm" | "md";
    /** Hairlines between rows in the `horizontal` layout. Default true. */
    isDivided?: boolean;
    /** Shows placeholders in place of values while the record loads. */
    isLoading?: boolean;
    /** Names the list for screen readers when there is no visible heading, e.g. "Invoice details". */
    "aria-label"?: string;
    className?: string;
}

const COLUMNS = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3" };
const SPAN = { 1: "", 2: "sm:col-span-2", 3: "sm:col-span-2 lg:col-span-3", full: "col-span-full" };

const CopyButton = ({ text, label }: { text: string; label: ReactNode }) => {
    const { copied, copy } = useClipboard();
    return (
        <AriaButton
            aria-label={typeof label === "string" ? `Copy ${label}` : "Copy"}
            onPress={() => copy(text)}
            className={cx("flex shrink-0 cursor-pointer rounded p-1 text-fg-quaternary hover:bg-primary_hover hover:text-fg-quaternary_hover", focusRing)}
        >
            {copied ? <Check aria-hidden="true" className="size-4 text-fg-success-primary" /> : <Copy aria-hidden="true" className="size-4" />}
            <span aria-live="polite" className="sr-only">
                {copied ? "Copied" : ""}
            </span>
        </AriaButton>
    );
};

/** Read-only label and value pairs for a record's detail page or side panel. For editable fields use a form. */
export const DescriptionList = ({ items, layout = "horizontal", columns = 2, size = "md", isDivided: divider = true, isLoading, className, ...props }: DescriptionListProps) => {
    const sm = size === "sm";
    const horizontal = layout === "horizontal";
    const text = sm ? "text-sm" : "text-md";

    return (
        <dl
            aria-label={props["aria-label"]}
            aria-busy={isLoading || undefined}
            className={cx(horizontal ? cx("flex flex-col", divider && "divide-y divide-border-secondary") : cx("grid grid-cols-1", COLUMNS[columns], sm ? "gap-x-6 gap-y-4" : "gap-x-8 gap-y-6"), className)}
        >
            {items.map((item, i) => {
                const empty = item.value === undefined || item.value === null || item.value === "";
                const value = isLoading ? (
                    <Skeleton className={cx("w-40 max-w-full", sm ? "h-4" : "h-5")} />
                ) : empty ? (
                    <>
                        <span aria-hidden="true" className="text-quaternary">
                            –
                        </span>
                        <span className="sr-only">Not set</span>
                    </>
                ) : (
                    item.value
                );
                return (
                    <div
                        key={item.id ?? i}
                        className={cx(
                            horizontal
                                ? cx("grid grid-cols-1 gap-1 sm:grid-cols-[minmax(8rem,1fr)_2fr] sm:gap-6", sm ? "py-3" : "py-4", !divider && (sm ? "py-1.5" : "py-2"))
                                : cx("flex min-w-0 flex-col gap-1", SPAN[item.span ?? 1]),
                        )}
                    >
                        <dt className={cx("font-medium text-tertiary", horizontal ? "text-sm" : "text-xs", horizontal && !sm && "pt-0.5")}>{item.label}</dt>
                        <dd className="flex min-w-0 items-start gap-2">
                            <div className="min-w-0 flex-1">
                                <div className={cx("flex min-w-0 items-center gap-1 font-medium break-words text-primary", text)}>
                                    <span className="min-w-0">{value}</span>
                                    {item.copyValue && !isLoading && <CopyButton text={item.copyValue} label={item.label} />}
                                </div>
                                {item.hint && !isLoading && <p className={cx("mt-0.5 font-normal text-tertiary", sm ? "text-xs" : "text-sm")}>{item.hint}</p>}
                            </div>
                            {item.action && <div className="shrink-0">{item.action}</div>}
                        </dd>
                    </div>
                );
            })}
        </dl>
    );
};
