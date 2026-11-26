import type { SVGProps } from "react";

/*
 * Card-network slots, used by PaymentInput. The real network logos are trademarks and are
 * not part of Compass, so each slot is a plain card outline holding the network's name as text.
 * Products that are licensed to show the official marks can swap them in under the same export names.
 */

type NetworkIconProps = SVGProps<SVGSVGElement>;

/** Long names do not fit the 34 pixel slot, so they are cut to their first four letters. */
const shortName = (name: string) => (name.length > 6 ? name.slice(0, 4) : name).toUpperCase();

const networkSlot = (name: string) => {
    const NetworkIcon = (props: NetworkIconProps) => (
        <svg viewBox="0 0 34 24" fill="none" role="img" aria-label={name} {...props}>
            <rect x="0.5" y="0.5" width="33" height="23" rx="3.5" className="fill-primary stroke-border-secondary" />
            <text x="17" y="15" textAnchor="middle" fontSize="7" fontWeight="700" fontFamily="inherit" className="fill-fg-tertiary">
                {shortName(name)}
            </text>
        </svg>
    );
    NetworkIcon.displayName = `${name}Icon`;
    return NetworkIcon;
};

export const VisaIcon = networkSlot("Visa");
export const MastercardIcon = networkSlot("Mastercard");
export const AmexIcon = networkSlot("Amex");
export const DiscoverIcon = networkSlot("Discover");
export const UnionPayIcon = networkSlot("UnionPay");
