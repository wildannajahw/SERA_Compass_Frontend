import type { DialogProps as AriaDialogProps, ModalOverlayProps as AriaModalOverlayProps, ModalRenderProps } from "react-aria-components";
import { Dialog as AriaDialog, DialogTrigger as AriaDialogTrigger, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { cx } from "@/utils/cx";

/** Pairs a trigger (its first child, usually a button) with the modal it opens. */
export const DialogTrigger = AriaDialogTrigger;

/** `className` may be a string or a function of the overlay state; this returns the string either way. */
const classFor = (className: AriaModalOverlayProps["className"], state: ModalRenderProps & { defaultClassName: string | undefined }) =>
    typeof className === "function" ? className(state) : className;

/**
 * The dimmed, blurred backdrop that covers the page and positions the modal:
 * at the bottom on phones, in the middle from the `sm` breakpoint up.
 * It also defines `--modal-pt` and `--modal-pb`, the space kept free above and below the modal.
 */
export const ModalOverlay = ({ className, ...overlayProps }: AriaModalOverlayProps) => (
    <AriaModalOverlay
        {...overlayProps}
        className={(state) =>
            cx(
                "fixed inset-0 z-50 flex min-h-dvh w-full items-end justify-center bg-overlay/70 px-4 outline-hidden backdrop-blur-[6px] sm:items-center sm:justify-center sm:px-8",
                "pt-(--modal-pt) pb-(--modal-pb) [--modal-pb:clamp(16px,8vh,64px)] [--modal-pt:16px] sm:[--modal-pb:32px] sm:[--modal-pt:32px]",
                state.isEntering && "duration-300 ease-out animate-in fade-in",
                state.isExiting && "duration-200 ease-in animate-out fade-out",
                classFor(className, state),
            )
        }
    />
);

/**
 * The modal surface. Set its width with `className` (for example `max-w-md`).
 * It never grows taller than the visible viewport minus the overlay's top and bottom space.
 */
export const Modal = ({ className, ...modalProps }: AriaModalOverlayProps) => (
    <AriaModal
        {...modalProps}
        className={(state) =>
            cx(
                "w-full rounded-xl bg-primary align-middle shadow-xl outline-hidden max-sm:overflow-y-auto sm:rounded-2xl",
                "max-h-[calc(var(--visual-viewport-height)-var(--modal-pt)-var(--modal-pb))]",
                state.isEntering && "duration-300 ease-out animate-in zoom-in-95",
                state.isExiting && "duration-200 ease-in animate-out zoom-out-95",
                classFor(className, state),
            )
        }
    />
);

/** The dialog inside a modal: it holds the content, scrolls when the content is taller than the modal, and receives focus. */
export const Dialog = ({ className, ...dialogProps }: AriaDialogProps) => (
    <AriaDialog {...dialogProps} className={cx("relative max-h-[inherit] w-full overflow-y-auto outline-hidden", className)} />
);
