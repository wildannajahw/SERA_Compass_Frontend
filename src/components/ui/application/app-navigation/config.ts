import type { FC, ReactNode } from "react";

export type NavItemType = {
    /** The text shown for this entry. */
    label: string;
    /** Where the entry leads when it is activated. */
    href?: string;
    /** Icon drawn in front of the label. */
    icon?: FC<{ className?: string }>;
    /** Extra content at the end of the row. A plain string or number is wrapped in a small gray badge. */
    badge?: ReactNode;
    /** Child entries. When present the entry expands in place instead of navigating. */
    items?: { label: string; href: string; icon?: FC<{ className?: string }>; badge?: ReactNode }[];
    /** Marks the entry as a separator line rather than a link. */
    divider?: boolean;
};

export type NavItemDividerType = Omit<NavItemType, "icon" | "label" | "divider"> & {
    /** Optional name for the separator. It is not displayed. */
    label?: string;
    /** Always `true`: this entry draws a separator line. */
    divider: true;
};
