import type { ReactNode } from "react";
import { useContext } from "react";
import type { SelectState as AriaSelectState } from "react-aria-components";
import { SelectStateContext as AriaSelectStateContext } from "react-aria-components";
import { cx } from "@/utils/cx";
import type { SelectFooterContent, SelectItemType } from "./select-shared";

/** Places `footer` content in the dropdown. A function footer is called with the select's React Aria state; plain content is shown as it is. */
export const SelectFooterSlot = <M extends "single" | "multiple">({ footer }: { footer: SelectFooterContent<M> }) => {
    const selectState = useContext(AriaSelectStateContext) as AriaSelectState<SelectItemType, M> | null;

    if (typeof footer === "function") return selectState ? footer(selectState) : null;

    return footer;
};

interface SelectFooterProps {
    /** The actions to show, usually one or two `Button` elements. */
    children?: ReactNode;
    /** Extra classes for the row. */
    className?: string;
}

/** A row of actions separated from the options by a line and fixed to the bottom of the dropdown. */
export const SelectFooter = ({ children, className }: SelectFooterProps) => (
    <div className={cx("flex items-center justify-between gap-3 border-t border-secondary p-3", className)}>{children}</div>
);
