import type { FC, HTMLAttributes, MouseEventHandler, ReactNode, RefAttributes } from "react";
import type { LinkProps as AriaLinkProps } from "react-aria-components";
import { Link as AriaLink } from "react-aria-components";
import { Badge } from "@/components/ui/base/badges/badges";
import { focusRing } from "@/components/ui/compass/focus";
import { ChevronDown, ExternalLink } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

/** What every kind of navigation row accepts. */
interface NavItemCommonProps {
    /** Icon drawn in front of the label. */
    icon?: FC<HTMLAttributes<HTMLOrSVGElement>>;
    /** Extra content at the end of the row. A plain string or number is wrapped in a small gray badge. */
    badge?: ReactNode;
    /** Marks the row as the page the person is on. */
    current?: boolean;
    /** Cuts a long label off with an ellipsis instead of letting it wrap. On by default. */
    truncate?: boolean;
    /** Called when the row is clicked. */
    onClick?: MouseEventHandler;
    /** The label of the row. */
    children?: ReactNode;
}

/** A row that opens and closes a group. It renders a `summary`, so place it inside a `details` element. */
export interface NavItemCollapsibleProps extends NavItemCommonProps {
    /** `collapsible` renders the heading row of an expandable group. */
    type: "collapsible";
}

/** A row that navigates. Every React Aria `Link` prop (`routerOptions`, `isDisabled`, `onPress`, …) is passed through. */
export interface NavItemLinkProps extends NavItemCommonProps, Omit<AriaLinkProps, "children" | "className" | "onClick">, RefAttributes<HTMLAnchorElement> {
    /** `link` is a top-level row; `collapsible-child` is an indented row inside an expandable group. */
    type: "link" | "collapsible-child";
    /** Where the row leads. An address starting with `http` opens in a new tab and shows an external-link icon. */
    href?: AriaLinkProps["href"];
}

/** Props of `NavItemBase`: either the expandable heading row or one of the link rows. */
export type NavItemBaseProps = NavItemCollapsibleProps | NavItemLinkProps;

const ROW = cx(
    "group relative flex max-h-9 w-full cursor-pointer items-center rounded-md bg-primary transition duration-100 ease-linear select-none hover:bg-primary_hover focus-visible:z-10",
    focusRing,
);
const ROW_CURRENT = "bg-secondary hover:bg-secondary_hover";
const ROW_DISABLED = "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50";

const isPlainBadge = (badge: ReactNode): badge is string | number => typeof badge === "string" || typeof badge === "number";

const opensElsewhere = (href: NavItemLinkProps["href"]) => Boolean(href?.startsWith("http"));

export const NavItemBase = (props: NavItemBaseProps) => {
    const { icon: LeadingIcon, badge, current = false, truncate = true, onClick, children, ...variantProps } = props;

    const leading = LeadingIcon ? (
        <LeadingIcon
            aria-hidden="true"
            className={cx(
                "mr-2 size-5 shrink-0 text-fg-quaternary transition-inherit-all group-hover/item:text-fg-quaternary_hover",
                current && "text-fg-quaternary_hover",
            )}
        />
    ) : null;

    const text = (
        <span
            className={cx(
                "flex-1 text-sm font-semibold text-secondary transition-inherit-all group-hover/item:text-secondary_hover",
                truncate && "truncate",
                current && "text-secondary_hover",
            )}
        >
            {children}
        </span>
    );

    const trailing =
        badge && isPlainBadge(badge) ? (
            <Badge variant="pill" color="gray" size="sm" className="ml-3">
                {badge}
            </Badge>
        ) : (
            badge
        );

    if (variantProps.type === "collapsible") {
        return (
            <summary onClick={onClick} className={cx("p-2", ROW, current && ROW_CURRENT)}>
                {leading}
                {text}
                {trailing}
                <ChevronDown aria-hidden="true" className="ml-3 size-4 shrink-0 stroke-[2.5px] text-fg-quaternary in-open:-scale-y-100" />
            </summary>
        );
    }

    const { type, href, isDisabled, ...linkProps } = variantProps;
    const external = opensElsewhere(href);
    const isChildRow = type === "collapsible-child";

    return (
        <AriaLink
            target={external ? "_blank" : "_self"}
            rel="noopener noreferrer"
            aria-current={current ? "page" : undefined}
            {...linkProps}
            // A disabled row keeps no address, so it cannot be opened in a new tab either.
            href={isDisabled ? undefined : href}
            isDisabled={isDisabled}
            onClick={onClick}
            className={cx(isChildRow ? "py-2 pr-3 pl-10" : "group/item p-2", ROW, current && ROW_CURRENT, ROW_DISABLED)}
        >
            {!isChildRow && leading}
            {text}
            {external && <ExternalLink className="size-4 stroke-[2.5px] text-fg-quaternary" />}
            {trailing}
        </AriaLink>
    );
};
