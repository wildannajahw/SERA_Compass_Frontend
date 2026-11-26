import type { ReactNode } from "react";
import type { Key } from "react-aria-components";
import { ChevronDown } from "@/components/ui/icons";
import { Button, Disclosure, DisclosureGroup, DisclosurePanel, Heading } from "react-aria-components";
import { cx } from "@/utils/cx";
import { focusRing } from "./focus";

export interface AccordionItem {
    id: string;
    title: ReactNode;
    content: ReactNode;
    /** Supporting line under the title. */
    description?: ReactNode;
    /** The item can't be opened or closed. */
    isDisabled?: boolean;
}

export interface AccordionProps {
    /** The sections: `{ id, title, content, description?, isDisabled? }`. */
    items: AccordionItem[];
    /** Let several panels stay open at once. Default false. */
    allowsMultipleExpanded?: boolean;
    /** Open items (controlled). Pair with `onExpandedChange`. */
    expandedKeys?: Iterable<Key>;
    /** Items open on first render (uncontrolled). */
    defaultExpandedKeys?: Iterable<Key>;
    /** Called with the ids of the open items when one opens or closes. */
    onExpandedChange?: (keys: Set<Key>) => void;
    /** `divided` (default): rows split by hairlines; `card`: each item in its own card. */
    variant?: "divided" | "card";
    /** Title size and row height. `sm` 14px titles for side panels, `md` (default) 16px, `lg` 18px for FAQ pages. */
    size?: "sm" | "md" | "lg";
    /** Where the chevron sits. `end` (default) or `start`, which keeps the indicator next to the title for low-vision users. */
    chevronPosition?: "start" | "end";
    /** Disables every item. */
    isDisabled?: boolean;
    className?: string;
}

const SIZE = {
    sm: { trigger: "py-3 text-sm", panel: "text-sm pb-4", icon: "size-4" },
    md: { trigger: "py-4 text-md", panel: "text-md pb-5", icon: "size-5" },
    lg: { trigger: "py-5 text-lg", panel: "text-md pb-6", icon: "size-5" },
};

/** Sections that expand and collapse: FAQs, advanced settings, grouped details. */
export const Accordion = ({
    items,
    allowsMultipleExpanded,
    expandedKeys,
    defaultExpandedKeys,
    onExpandedChange,
    variant = "divided",
    size = "md",
    chevronPosition = "end",
    isDisabled,
    className,
}: AccordionProps) => {
    const s = SIZE[size];
    const card = variant === "card";
    return (
        <DisclosureGroup
            allowsMultipleExpanded={allowsMultipleExpanded}
            expandedKeys={expandedKeys}
            defaultExpandedKeys={defaultExpandedKeys}
            onExpandedChange={onExpandedChange}
            isDisabled={isDisabled}
            className={cx(card ? "flex flex-col gap-3" : "divide-y divide-border-secondary border-y border-secondary", className)}
        >
            {items.map((item) => {
                const chevron = (
                    <ChevronDown
                        className={cx(s.icon, "shrink-0 text-fg-quaternary transition-transform duration-moderate ease-standard group-data-[expanded]:rotate-180")}
                        aria-hidden="true"
                    />
                );
                return (
                    <Disclosure
                        key={item.id}
                        id={item.id}
                        isDisabled={item.isDisabled}
                        className={cx("group data-[disabled]:opacity-60", card && "rounded-xl bg-primary shadow-xs ring-1 ring-secondary ring-inset")}
                    >
                        <Heading className="m-0">
                            <Button
                                slot="trigger"
                                className={cx(
                                    "flex w-full cursor-pointer items-center gap-3 rounded-lg text-left font-semibold text-primary disabled:cursor-not-allowed",
                                    chevronPosition === "end" && "justify-between",
                                    s.trigger,
                                    card && "px-5",
                                    focusRing,
                                )}
                            >
                                {chevronPosition === "start" && chevron}
                                <span className="min-w-0 flex-1">
                                    <span className="block">{item.title}</span>
                                    {item.description && <span className="mt-0.5 block text-sm font-normal text-tertiary">{item.description}</span>}
                                </span>
                                {chevronPosition === "end" && chevron}
                            </Button>
                        </Heading>
                        <DisclosurePanel className={cx("text-tertiary", s.panel, card && "px-5", chevronPosition === "start" && (size === "sm" ? "pl-7" : "pl-8"), card && chevronPosition === "start" && (size === "sm" ? "pl-12" : "pl-13"))}>
                            {item.content}
                        </DisclosurePanel>
                    </Disclosure>
                );
            })}
        </DisclosureGroup>
    );
};
