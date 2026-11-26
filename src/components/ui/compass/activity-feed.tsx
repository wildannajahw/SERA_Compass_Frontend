import { Fragment } from "react";
import type { FC, ReactNode } from "react";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { cx } from "@/utils/cx";
import { Skeleton, SkeletonAvatar, SkeletonRegion } from "./skeleton";

export interface ActivityActor {
    name: string;
    avatarUrl?: string;
    /** Shown when there is no photo. Defaults to the first letters of the name. */
    initials?: string;
}

export interface ActivityItem {
    id: string;
    /** Who did it. Omit for system events and pass `icon` instead. */
    actor?: ActivityActor;
    /** An icon for system events (e.g. an import finishing), shown in place of the avatar. */
    icon?: FC<{ className?: string }>;
    /** What happened, starting with a verb: "commented on", "changed the status of". */
    action: ReactNode;
    /** What it happened to, e.g. a link to "INV-1046". */
    target?: ReactNode;
    /** When, as people should read it: "2 hours ago", "Mon 09:14". Put the full date in `dateTime` for the tooltip. */
    timestamp: string;
    /** Machine-readable date (ISO 8601) for the `<time>` element and its tooltip. */
    dateTime?: string;
    /** Extra content under the line: a comment, an attachment, or a Badge showing the new status. */
    content?: ReactNode;
    /** Group label ("Today", "Yesterday", "Earlier"). Consecutive items with the same group share one heading. */
    group?: string;
    /** Marks the item as new since the person last looked. */
    isUnread?: boolean;
}

export interface ActivityFeedProps {
    /** The events, newest first. */
    items: ActivityItem[];
    /** `timeline` (default) joins items with a line; `list` separates them with hairlines. */
    variant?: "timeline" | "list";
    /** `sm` for side panels and cards, `md` (default) for full pages. */
    size?: "sm" | "md";
    /** Shows placeholder rows while the feed loads. */
    isLoading?: boolean;
    /** Shown when there are no items, e.g. "No activity yet." */
    emptyState?: ReactNode;
    /** Accessible name for the feed. Default "Activity". */
    "aria-label"?: string;
    className?: string;
}

const initialsOf = (name: string) =>
    name
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

/** A history of what happened and who did it: changes, comments, audit events. */
export const ActivityFeed = ({ items, variant = "timeline", size = "md", isLoading, emptyState = "No activity yet.", "aria-label": ariaLabel = "Activity", className }: ActivityFeedProps) => {
    const sm = size === "sm";
    const timeline = variant === "timeline";

    if (isLoading) {
        return (
            <SkeletonRegion label="Loading activity" className={cx("flex flex-col", sm ? "gap-4" : "gap-5", className)}>
                {[0, 1, 2].map((i) => (
                    <div key={i} className="flex gap-3">
                        <SkeletonAvatar size={sm ? "sm" : "md"} />
                        <div className="flex flex-1 flex-col gap-2 pt-1">
                            <Skeleton variant="text" className="w-3/4" />
                            <Skeleton variant="text" className="w-1/3" />
                        </div>
                    </div>
                ))}
            </SkeletonRegion>
        );
    }

    if (items.length === 0) {
        return <p className={cx("py-6 text-center text-sm text-tertiary", className)}>{emptyState}</p>;
    }

    return (
        <section aria-label={ariaLabel} className={className}>
            <ol className="flex flex-col">
                {items.map((item, i) => {
                    const showGroup = item.group && item.group !== items[i - 1]?.group;
                    const last = i === items.length - 1 || (items[i + 1]?.group !== undefined && items[i + 1]?.group !== item.group);
                    const Icon = item.icon;
                    return (
                        <Fragment key={item.id}>
                            {showGroup && (
                                <li aria-hidden={false} className={cx("text-xs font-semibold text-tertiary uppercase", i > 0 && (sm ? "mt-4" : "mt-6"), sm ? "mb-2" : "mb-3")}>
                                    {item.group}
                                </li>
                            )}
                            <li className={cx("relative flex gap-3", timeline ? (last ? "" : sm ? "pb-4" : "pb-6") : cx("border-b border-secondary last:border-b-0", sm ? "py-3" : "py-4"))}>
                                {timeline && !last && (
                                    <span aria-hidden className={cx("absolute bottom-1 w-px bg-border-secondary", sm ? "top-9 left-4" : "top-11 left-5")} />
                                )}
                                <div className="relative shrink-0">
                                    {Icon ? (
                                        <span className={cx("flex items-center justify-center rounded-full bg-secondary ring-1 ring-secondary ring-inset", sm ? "size-8" : "size-10")}>
                                            <Icon className={cx("text-fg-quaternary", sm ? "size-4" : "size-5")} aria-hidden="true" />
                                        </span>
                                    ) : (
                                        <Avatar
                                            size={sm ? "sm" : "md"}
                                            src={item.actor?.avatarUrl}
                                            alt={item.actor?.name}
                                            initials={item.actor ? (item.actor.initials ?? initialsOf(item.actor.name)) : undefined}
                                        />
                                    )}
                                </div>
                                <div className={cx("min-w-0 flex-1", sm ? "pt-1" : "pt-0.5")}>
                                    <p className={cx("text-tertiary", sm ? "text-xs" : "text-sm")}>
                                        {item.actor && <span className="font-semibold text-secondary">{item.actor.name} </span>}
                                        {item.action}
                                        {item.target && <span className="font-medium text-secondary"> {item.target}</span>}
                                        <span className="whitespace-nowrap text-quaternary">
                                            {" · "}
                                            <time dateTime={item.dateTime} title={item.dateTime}>
                                                {item.timestamp}
                                            </time>
                                        </span>
                                        {item.isUnread && (
                                            <>
                                                <span aria-hidden className="ml-2 inline-block size-2 rounded-full bg-brand-solid align-middle" />
                                                <span className="sr-only"> (new)</span>
                                            </>
                                        )}
                                    </p>
                                    {item.content && <div className={cx("text-secondary", sm ? "mt-2 text-xs" : "mt-2.5 text-sm")}>{item.content}</div>}
                                </div>
                            </li>
                        </Fragment>
                    );
                })}
            </ol>
        </section>
    );
};

/** A quoted comment inside an activity item. */
export const ActivityComment = ({ children, className }: { /** The comment text. */ children: ReactNode; className?: string }) => (
    <div className={cx("rounded-lg rounded-tl-none bg-secondary px-3.5 py-2.5 text-sm text-secondary ring-1 ring-secondary ring-inset", className)}>{children}</div>
);
