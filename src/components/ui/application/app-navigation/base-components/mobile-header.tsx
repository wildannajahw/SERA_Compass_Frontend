import type { PropsWithChildren } from "react";
import { Button as AriaButton, Dialog as AriaDialog, DialogTrigger as AriaDialogTrigger, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { focusRing } from "@/components/ui/compass/focus";
import { CompassLogo } from "@/components/ui/foundations/logo/compass-logo";
import { Menu, X } from "@/components/ui/icons";
import { cx } from "@/utils/cx";

const ICON_FADE = "size-6 transition duration-200 ease-in-out";

/**
 * The top bar shown below the `lg` breakpoint: the logo and a menu button.
 * The button opens `children` (usually a sidebar) in a drawer that slides over the page.
 */
export const MobileNavigationHeader = ({ children }: PropsWithChildren) => (
    <AriaDialogTrigger>
        <header className="flex h-14 items-center justify-between border-b border-secondary bg-primary p-3 pl-4 lg:hidden">
            <CompassLogo className="h-6" />

            <AriaButton
                aria-label="Expand navigation menu"
                className={cx(
                    "group flex items-center justify-center rounded-lg bg-primary p-2 text-fg-secondary hover:bg-primary_hover hover:text-fg-secondary_hover",
                    focusRing,
                )}
            >
                <Menu className={cx(ICON_FADE, "group-aria-expanded:opacity-0")} />
                <X className={cx(ICON_FADE, "absolute opacity-0 group-aria-expanded:opacity-100")} />
            </AriaButton>
        </header>

        <AriaModalOverlay
            isDismissable
            className={({ isEntering, isExiting }) =>
                cx(
                    "fixed inset-0 z-50 cursor-pointer bg-overlay/70 pr-16 backdrop-blur-md lg:hidden",
                    isEntering && "duration-300 ease-in-out animate-in fade-in",
                    isExiting && "duration-200 ease-in-out animate-out fade-out",
                )
            }
        >
            {({ state }) => (
                <>
                    <AriaButton
                        aria-label="Close navigation menu"
                        onPress={() => state.close()}
                        className={cx(
                            "fixed top-2.5 right-3 flex cursor-pointer items-center justify-center rounded-lg p-2 text-fg-white/70 hover:bg-white/10 hover:text-fg-white",
                            focusRing,
                        )}
                    >
                        <X className="size-6" />
                    </AriaButton>

                    <AriaModal className="w-full max-w-74 cursor-auto will-change-transform">
                        <AriaDialog className="h-dvh outline-hidden focus:outline-hidden">{children}</AriaDialog>
                    </AriaModal>
                </>
            )}
        </AriaModalOverlay>
    </AriaDialogTrigger>
);
