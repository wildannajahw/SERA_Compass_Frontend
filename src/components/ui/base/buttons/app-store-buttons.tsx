import type { AnchorHTMLAttributes, FC, ReactNode } from "react";
import { Download } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

/*
 * Download links for the app stores.
 * Each store's official badge is a trademark with strict rules on how it may be used, so Compass does not ship
 * the artwork. These are neutral stand-ins in the Compass style: an icon slot, a short lead-in and the store name.
 * In production, use the official badge from Apple, Google, Samsung or Huawei, or hand the store's mark to `icon`.
 */
type StoreButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
    /** The height of the button: `md` is 40px, `lg` is 48px. */
    size?: "md" | "lg";
    /** The store's official mark, taken from its brand kit. */
    icon?: FC<{ className?: string }>;
    /** `dark` (the default) is filled, `light` is white with a border, and `outline` is see-through with a border, for colored or image backgrounds. */
    variant?: "dark" | "light" | "outline";
};

type Store = {
    /** The small line above the store name. */
    leadIn: string;
    /** The store name. */
    name: string;
};

const measures = {
    md: { box: "h-10", icon: "size-5", leadIn: "text-[0.625rem]", name: "text-sm" },
    lg: { box: "h-12 px-4", icon: "size-6", leadIn: "text-xs", name: "text-md" },
};

const surfaces = {
    dark: "bg-primary-solid text-white ring-transparent",
    light: "bg-primary text-primary ring-border-primary",
    outline: "bg-transparent text-primary ring-border-primary",
};

/** Makes the download button for one store. The link's accessible name is the lead-in followed by the store name. */
const storeButton = ({ leadIn, name }: Store) => {
    const StoreLink = ({ size = "md", icon: Icon = Download, variant = "dark", className, ...anchorProps }: StoreButtonProps) => {
        const measure = measures[size];

        return (
            <a
                aria-label={`${leadIn} ${name}`}
                href="#"
                {...anchorProps}
                className={cx(
                    "inline-flex items-center gap-2.5 rounded-lg px-3.5 ring-1 outline-focus-ring ring-inset focus-visible:outline-2 focus-visible:outline-offset-2",
                    measure.box,
                    surfaces[variant],
                    className,
                )}
            >
                <Icon aria-hidden="true" className={cx("shrink-0", measure.icon)} />
                <span className="flex flex-col items-start leading-none">
                    <span className={cx("font-medium opacity-80", measure.leadIn)}>{leadIn}</span>
                    <span className={cx("font-semibold", measure.name)}>{name}</span>
                </span>
            </a>
        );
    };
    return StoreLink;
};

const AppStoreLink = storeButton({ leadIn: "Download on the", name: "App Store" });
const GooglePlayLink = storeButton({ leadIn: "Get it on", name: "Google Play" });
const GalaxyStoreLink = storeButton({ leadIn: "Available on", name: "Galaxy Store" });
const AppGalleryLink = storeButton({ leadIn: "Explore it on", name: "AppGallery" });

export const AppStoreButton = (props: StoreButtonProps) => <AppStoreLink {...props} />;
export const GooglePlayButton = (props: StoreButtonProps) => <GooglePlayLink {...props} />;
export const GooglePlayWhiteButton = (props: StoreButtonProps) => <GooglePlayLink variant="light" {...props} />;
export const GalaxyStoreButton = (props: StoreButtonProps) => <GalaxyStoreLink {...props} />;
export const AppGalleryButton = (props: StoreButtonProps) => <AppGalleryLink {...props} />;

export type { StoreButtonProps };

/** Lays several store buttons out in a row that wraps. */
export const StoreButtonRow = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap gap-3">{children}</div>;
