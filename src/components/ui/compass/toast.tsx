import type { ReactNode } from "react";
import { CircleCheck, CircleExclamationPoint, Info, TriangleExclamationPoint, X } from "@/components/ui/icons";
import { Button as AriaButton, Text, UNSTABLE_Toast as AriaToast, UNSTABLE_ToastContent as AriaToastContent, UNSTABLE_ToastQueue as AriaToastQueue, UNSTABLE_ToastRegion as AriaToastRegion } from "react-aria-components";
import { cx } from "@/utils/cx";
import { focusRing } from "./focus";

export type ToastTone = "neutral" | "success" | "warning" | "error" | "info";

export interface ToastContent {
    title: ReactNode;
    description?: ReactNode;
    tone?: ToastTone;
    /** One short action, e.g. { label: "Undo", onAction }. */
    action?: { label: string; onAction: () => void };
}

/** The app-wide toast queue. Render <Toaster /> once near the root. */
export const toastQueue = new AriaToastQueue<ToastContent>({ maxVisibleToasts: 3 });

const add = (tone: ToastTone) => (title: ReactNode, options: Omit<ToastContent, "title" | "tone"> & { timeout?: number } = {}) => {
    const { timeout = tone === "error" ? undefined : 5000, ...rest } = options;
    return toastQueue.add({ title, tone, ...rest }, { timeout });
};

/** Show transient feedback: toast.success("Changes saved"). Errors stay until dismissed. */
export const toast = Object.assign(add("neutral"), {
    success: add("success"),
    error: add("error"),
    warning: add("warning"),
    info: add("info"),
    dismiss: (key: string) => toastQueue.close(key),
});

const icons = { success: CircleCheck, error: CircleExclamationPoint, warning: TriangleExclamationPoint, info: Info };
const iconClass = { success: "text-fg-success-primary", error: "text-fg-error-primary", warning: "text-fg-warning-primary", info: "text-fg-brand-primary" };

/** Where toasts appear: bottom-right on desktop, bottom-center on mobile. */
export interface ToasterProps {
    /** The queue to show. Defaults to the app-wide `toastQueue` that `toast()` adds to. */
    queue?: AriaToastQueue<ToastContent>;
    className?: string;
}

export const Toaster = ({ queue = toastQueue, className }: ToasterProps) => (
    <AriaToastRegion queue={queue} className={cx("fixed right-4 bottom-4 z-(--z-toast) flex w-[calc(100%-2rem)] max-w-sm flex-col-reverse gap-3 outline-none", className)}>
        {({ toast: item }) => {
            const { title, description, tone = "neutral", action } = item.content;
            const Icon = tone !== "neutral" ? icons[tone] : null;
            return (
                <AriaToast
                    toast={item}
                    className={cx("flex items-start gap-3 rounded-xl bg-primary p-4 shadow-lg ring-1 ring-secondary ring-inset", focusRing)}
                >
                    {Icon && <Icon className={cx("mt-0.5 size-5 shrink-0", iconClass[tone as keyof typeof iconClass])} aria-hidden="true" />}
                    <AriaToastContent className="min-w-0 flex-1">
                        <Text slot="title" className="block text-sm font-semibold text-primary">{title}</Text>
                        {description && <Text slot="description" className="mt-1 block text-sm text-tertiary">{description}</Text>}
                        {action && (
                            <AriaButton onPress={() => { action.onAction(); queue.close(item.key); }} className={cx("mt-3 cursor-pointer rounded-sm text-sm font-semibold text-brand-secondary hover:text-brand-secondary_hover", focusRing)}>
                                {action.label}
                            </AriaButton>
                        )}
                    </AriaToastContent>
                    <AriaButton slot="close" aria-label="Dismiss" className={cx("-m-1 shrink-0 cursor-pointer rounded-md p-1 text-fg-quaternary hover:bg-primary_hover", focusRing)}>
                        <X className="size-5" aria-hidden="true" />
                    </AriaButton>
                </AriaToast>
            );
        }}
    </AriaToastRegion>
);
