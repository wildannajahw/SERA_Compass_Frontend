import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "@/utils/cx";

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
    /** Shape of what will appear. `rounded` (default) for cards and images, `text` for a line of text, `circular` for avatars and icons, `rectangular` for edge-to-edge media. Set the size with classes. */
    variant?: "rounded" | "text" | "circular" | "rectangular";
    /** `pulse` (default) or `false` to stay still. Reduced-motion settings stop the pulse automatically. */
    animation?: "pulse" | false;
}

/** A placeholder block shown while content loads. Match the shape of what will appear. */
export const Skeleton = ({ variant = "rounded", animation = "pulse", className, ...props }: SkeletonProps) => (
    <div
        aria-hidden="true"
        {...props}
        className={cx(
            "bg-tertiary",
            animation === "pulse" && "animate-pulse",
            variant === "rounded" && "rounded-md",
            variant === "text" && "h-3 rounded-full",
            variant === "circular" && "rounded-full",
            variant === "rectangular" && "rounded-none",
            className,
        )}
    />
);

/** Lines of text; the last line is shorter. */
export interface SkeletonTextProps {
    /** Number of lines. Default 3; the last is shorter. */
    lines?: number;
    /** `pulse` (default) or `false`. */
    animation?: SkeletonProps["animation"];
    className?: string;
}

export const SkeletonText = ({ lines = 3, animation, className }: SkeletonTextProps) => (
    <div className={cx("flex flex-col gap-2.5", className)} aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
            <Skeleton key={i} variant="text" animation={animation} className={i === lines - 1 && lines > 1 ? "w-3/5" : "w-full"} />
        ))}
    </div>
);

/** A circle the size of an avatar. `size` matches Avatar sizes. */
export interface SkeletonAvatarProps {
    /** Matches the Avatar size it stands in for. Default `md`. */
    size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
    className?: string;
}

export const SkeletonAvatar = ({ size = "md", className }: SkeletonAvatarProps) => {
    const px = { xs: "size-6", sm: "size-8", md: "size-10", lg: "size-12", xl: "size-14", "2xl": "size-16" }[size];
    return <Skeleton variant="circular" className={cx(px, className)} />;
};

/** Wrap a loading region so screen readers hear one "Loading" instead of empty shapes. */
export interface SkeletonRegionProps {
    /** What screen readers announce, e.g. "Loading invoices". */
    label?: string;
    /** The skeleton shapes. */
    children: ReactNode;
    className?: string;
}

export const SkeletonRegion = ({ label = "Loading", children, className }: SkeletonRegionProps) => (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
        <span className="sr-only">{label}</span>
        {children}
    </div>
);
