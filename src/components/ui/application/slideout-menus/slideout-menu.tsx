import type { ComponentPropsWithRef, ReactNode, RefAttributes } from "react";
import type {
    DialogProps as AriaDialogProps,
    ModalOverlayProps as AriaModalOverlayProps,
    ModalRenderProps as AriaModalRenderProps,
} from "react-aria-components";
import { Dialog as AriaDialog, DialogTrigger as AriaDialogTrigger, Modal as AriaModal, ModalOverlay as AriaModalOverlay } from "react-aria-components";
import { CloseButton } from "@/components/ui/base/buttons/close-button";
import { cx } from "@/utils/cx";

type OverlayClassName = AriaModalOverlayProps["className"];
type OverlayState = Parameters<Extract<OverlayClassName, (...args: never[]) => unknown>>[0];

/** `className` may be a string or a function of the overlay state; this returns the string either way. */
const classFor = (className: OverlayClassName, state: OverlayState) => (typeof className === "function" ? className(state) : className);

interface ModalOverlayProps extends AriaModalOverlayProps, RefAttributes<HTMLDivElement> {}

/** The dimmed backdrop. It keeps the panel against the right edge of the window. */
export const ModalOverlay = ({ className, ...overlayProps }: ModalOverlayProps) => (
    <AriaModalOverlay
        {...overlayProps}
        className={(state) =>
            cx(
                "fixed inset-0 flex min-h-dvh w-full items-center justify-end bg-overlay/70 pl-6 outline-hidden ease-linear md:pl-10",
                state.isEntering && "duration-300 animate-in fade-in",
                state.isExiting && "duration-500 animate-out fade-out",
                classFor(className, state),
            )
        }
    />
);
ModalOverlay.displayName = "ModalOverlay";

interface ModalProps extends AriaModalOverlayProps, RefAttributes<HTMLDivElement> {}

/** The panel that slides in from the right, full height and at most 400px wide. */
export const Modal = ({ className, ...modalProps }: ModalProps) => (
    <AriaModal
        {...modalProps}
        className={(state) =>
            cx(
                "inset-y-0 right-0 h-full w-full max-w-100 shadow-xl transition",
                state.isEntering && "duration-300 animate-in slide-in-from-right",
                state.isExiting && "duration-500 animate-out slide-out-to-right",
                classFor(className, state),
            )
        }
    />
);
Modal.displayName = "Modal";

interface DialogProps extends AriaDialogProps, RefAttributes<HTMLElement> {}

/** The dialog inside the panel: a column holding the header, content and footer. */
export const Dialog = ({ className, ...dialogProps }: DialogProps) => (
    <AriaDialog
        role="dialog"
        aria-label="Slideout menu"
        {...dialogProps}
        className={cx("relative flex size-full flex-col items-start gap-6 overflow-y-auto bg-primary ring-1 ring-secondary_alt outline-hidden", className)}
    />
);
Dialog.displayName = "Dialog";

interface SlideoutMenuProps extends Omit<AriaModalOverlayProps, "children">, RefAttributes<HTMLDivElement> {
    /** What the panel shows. Pass a function to receive the overlay state together with a `close` function. */
    children: ReactNode | ((children: AriaModalRenderProps & { close: () => void }) => ReactNode);
    /** Extra classes for the dialog inside the panel. `className` goes to the sliding panel itself. */
    dialogClassName?: string;
}

const Panel = ({ children, dialogClassName, ...overlayProps }: SlideoutMenuProps) => (
    <ModalOverlay {...overlayProps}>
        <Modal className={(state) => cx(classFor(overlayProps.className, state))}>
            {(modalState) => (
                <Dialog className={dialogClassName}>
                    {({ close }) => (typeof children === "function" ? children({ ...modalState, close }) : children)}
                </Dialog>
            )}
        </Modal>
    </ModalOverlay>
);
Panel.displayName = "SlideoutMenu";

/** The scrolling body of the panel. */
const Content = ({ role = "main", className, ...divProps }: ComponentPropsWithRef<"div">) => (
    <div role={role} {...divProps} className={cx("flex size-full flex-col gap-6 overflow-y-auto overscroll-auto px-4 md:px-6", className)} />
);
Content.displayName = "SlideoutContent";

interface SlideoutHeaderProps extends ComponentPropsWithRef<"header"> {
    /** Called when the close button in the top right corner is pressed. */
    onClose?: () => void;
}

/** The top of the panel: a title area with a close button in the corner. */
const Header = ({ className, children, onClose, ...headerProps }: SlideoutHeaderProps) => (
    <header {...headerProps} className={cx("relative z-1 w-full px-4 pt-6 md:px-6", className)}>
        {children}
        <CloseButton size="sm" onClick={onClose} className="absolute top-3 right-3 shrink-0" />
    </header>
);
Header.displayName = "SlideoutHeader";

/** The bottom of the panel, separated by a line. Usually holds the actions. */
const Footer = ({ className, ...footerProps }: ComponentPropsWithRef<"footer">) => (
    <footer {...footerProps} className={cx("w-full p-4 shadow-[inset_0px_1px_0px_0px] shadow-border-secondary md:px-6", className)} />
);
Footer.displayName = "SlideoutFooter";

const SlideoutMenu = Object.assign(Panel, {
    Trigger: AriaDialogTrigger,
    Content,
    Header,
    Footer,
});

export { SlideoutMenu };
