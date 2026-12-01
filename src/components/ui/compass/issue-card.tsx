import type { FC, ReactNode } from "react";
import { Bookmark, Bug, Calendar, CheckCheck, ChevronDown, ChevronUp, ChevronsDown, ChevronsUp, CircleExclamationPoint, Equal, GitBranch, MessageSquare, Paperclip, SquareCheck, Zap } from "@/components/ui/icons";
import { Button as AriaButton, Link as AriaLink } from "react-aria-components";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import type { BadgeColors } from "@/components/ui/base/badges/badge-types";
import { Badge, BadgeWithDot } from "@/components/ui/base/badges/badges";
import { cx } from "@/utils/cx";

export type IssueCardType = "task" | "bug" | "story" | "epic" | "subtask";
export type IssueCardPriority = "highest" | "high" | "medium" | "low" | "lowest";

type Icon = FC<{ className?: string }>;

const TYPES: Record<IssueCardType, { label: string; icon: Icon; color: string }> = {
    task: { label: "Task", icon: SquareCheck, color: "text-fg-brand-secondary" },
    bug: { label: "Bug", icon: Bug, color: "text-fg-error-primary" },
    story: { label: "Story", icon: Bookmark, color: "text-fg-success-primary" },
    epic: { label: "Epic", icon: Zap, color: "text-fg-accent-primary" },
    subtask: { label: "Subtask", icon: GitBranch, color: "text-fg-quaternary" },
};

const PRIORITIES: Record<IssueCardPriority, { label: string; icon: Icon; color: string }> = {
    highest: { label: "Highest", icon: ChevronsUp, color: "text-fg-error-primary" },
    high: { label: "High", icon: ChevronUp, color: "text-fg-error-primary" },
    medium: { label: "Medium", icon: Equal, color: "text-fg-warning-primary" },
    low: { label: "Low", icon: ChevronDown, color: "text-fg-quaternary" },
    lowest: { label: "Lowest", icon: ChevronsDown, color: "text-fg-quaternary" },
};

export interface IssueCardLabel {
    label: string;
    /** Groups labels by color. Default `gray`. The word carries the meaning, never the color alone. */
    color?: BadgeColors;
}

export interface IssueCardAssignee {
    name: string;
    avatarUrl?: string;
    /** Shown when there is no photo. Defaults to the first letters of the name. */
    initials?: string;
    /** Gives the initials a soft background color picked from the name, like `Avatar`'s `isColorful`. */
    isColorful?: boolean;
}

export interface IssueCardProps {
    /** The issue's summary. It is the card's main line and, with `href` or `onPress`, the link or button that opens the issue. */
    title: string;
    /** The issue's identifier, e.g. "CMP-142". */
    reference?: string;
    /** The kind of issue, shown as an icon and its name before the reference. */
    type?: IssueCardType;
    /** How urgent it is, shown as an icon and the word. */
    priority?: IssueCardPriority;
    /** The workflow status, as a badge. Leave it out on a board, where the column already says it. */
    status?: { label: string; color?: BadgeColors };
    /** What the issue belongs to, such as its epic, shown as a small line above the title. */
    parent?: string;
    /** Labels shown under the title. */
    labels?: IssueCardLabel[];
    /** Who is working on it. Their picture is shown in the card's corner. */
    assignee?: IssueCardAssignee;
    /** The size of the work, e.g. story points (`5`) or time (`"2d"`). */
    estimate?: string | number;
    /** When it is due, as people should read it: "2 Dec", "Tomorrow". */
    dueDate?: string;
    /** Marks the due date as passed: it turns red and says "Overdue". */
    isOverdue?: boolean;
    /** How many comments the issue has. Hidden when 0 or unset. */
    commentCount?: number;
    /** How many files are attached. Hidden when 0 or unset. */
    attachmentCount?: number;
    /** Progress through the issue's subtasks, shown as "2 of 5". */
    subtasks?: { done: number; total: number };
    /** Makes the title a link to the issue. The whole card is the click target. */
    href?: string;
    /** Makes the title a button that opens the issue. The whole card is the click target. Inside a Board, use the board's `onItemPress` instead. */
    onPress?: () => void;
    /** `outlined` (default) is a framed card that stands on its own; `plain` has no frame or padding, for inside a Board card or a list row. */
    variant?: "outlined" | "plain";
    /** `md` (default), or `sm` for tighter spacing in dense boards and side panels. */
    size?: "sm" | "md";
    /** Extra content under the labels, such as a progress bar. */
    children?: ReactNode;
    className?: string;
}

const initialsOf = (name: string) =>
    name
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

/** An icon with a number, read out in full ("3 comments"). */
const Count = ({ icon: Icon, value, noun }: { icon: Icon; value: ReactNode; noun: string }) => (
    <span className="flex shrink-0 items-center gap-1">
        <Icon className="size-3.5 text-fg-quaternary" aria-hidden="true" />
        <span aria-hidden="true">{value}</span>
        <span className="sr-only">
            {value} {noun}
        </span>
    </span>
);

/** A summary of one issue, task or ticket: its type, title, priority, labels and who has it. Use it in a Board, a backlog or a list of related issues. */
export const IssueCard = ({
    title,
    reference,
    type,
    priority,
    status,
    parent,
    labels,
    assignee,
    estimate,
    dueDate,
    isOverdue,
    commentCount,
    attachmentCount,
    subtasks,
    href,
    onPress,
    variant = "outlined",
    size = "md",
    children,
    className,
}: IssueCardProps) => {
    const sm = size === "sm";
    const outlined = variant === "outlined";
    const interactive = href !== undefined || onPress !== undefined;
    const Type = type && TYPES[type];
    const Priority = priority && PRIORITIES[priority];
    const hasHeader = Type || reference || status;
    const hasFooter = Priority || dueDate || commentCount || attachmentCount || subtasks || estimate !== undefined || assignee;
    // The title is the one link or button; its ::after covers the card so the whole card can be pressed.
    // The ring is drawn on that ::after, so keyboard focus outlines the card and not just the text.
    const target = "text-left outline-none after:absolute after:inset-0 after:rounded-lg after:outline-focus-ring focus-visible:after:outline-2 focus-visible:after:outline-offset-2";

    return (
        <article
            data-variant={variant}
            className={cx(
                "relative flex min-w-0 flex-col text-left",
                sm ? "gap-1.5" : "gap-2",
                outlined && "rounded-lg bg-primary shadow-xs ring-1 ring-secondary ring-inset",
                outlined && (sm ? "p-3" : "p-3.5"),
                outlined && interactive && "transition duration-base hover:shadow-md",
                className,
            )}
        >
            {hasHeader && (
                <div className="flex min-h-5 items-center gap-1.5 text-xs text-tertiary">
                    {Type && (
                        <span className="flex shrink-0 items-center gap-1 font-medium text-secondary">
                            <Type.icon className={cx("size-3.5", Type.color)} aria-hidden="true" />
                            {Type.label}
                        </span>
                    )}
                    {reference && <span className="truncate font-medium">{reference}</span>}
                    {status && (
                        <BadgeWithDot size="sm" color={status.color ?? "gray"} className="ml-auto shrink-0">
                            {status.label}
                        </BadgeWithDot>
                    )}
                </div>
            )}
            <div>
                {parent && <p className="mb-0.5 truncate text-xs text-tertiary">{parent}</p>}
                <h4 className="text-sm font-medium text-primary">
                    {href !== undefined ? (
                        <AriaLink href={href} className={target}>
                            {title}
                        </AriaLink>
                    ) : onPress ? (
                        <AriaButton onPress={onPress} className={cx(target, "cursor-pointer")}>
                            {title}
                        </AriaButton>
                    ) : (
                        title
                    )}
                </h4>
            </div>
            {labels && labels.length > 0 && (
                <div className="flex flex-wrap gap-1">
                    {labels.map((l) => (
                        <Badge key={l.label} size="sm" color={l.color ?? "gray"}>
                            {l.label}
                        </Badge>
                    ))}
                </div>
            )}
            {children}
            {hasFooter && (
                <div className={cx("flex min-h-6 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-tertiary", !sm && "mt-0.5")}>
                    {Priority && (
                        <span className="flex shrink-0 items-center gap-0.5">
                            <Priority.icon className={cx("size-4", Priority.color)} aria-hidden="true" />
                            <span className="sr-only">Priority: </span>
                            {Priority.label}
                        </span>
                    )}
                    {dueDate && (
                        <span className={cx("flex shrink-0 items-center gap-1", isOverdue && "font-medium text-error-primary")}>
                            {isOverdue ? <CircleExclamationPoint className="size-3.5" aria-hidden="true" /> : <Calendar className="size-3.5 text-fg-quaternary" aria-hidden="true" />}
                            <span className="sr-only">Due </span>
                            {dueDate}
                            {isOverdue && <span>· Overdue</span>}
                        </span>
                    )}
                    {subtasks && <Count icon={CheckCheck} value={`${subtasks.done} of ${subtasks.total}`} noun="subtasks done" />}
                    {!!commentCount && <Count icon={MessageSquare} value={commentCount} noun={commentCount === 1 ? "comment" : "comments"} />}
                    {!!attachmentCount && <Count icon={Paperclip} value={attachmentCount} noun={attachmentCount === 1 ? "attachment" : "attachments"} />}
                    {(estimate !== undefined || assignee) && (
                        <span className="ml-auto flex shrink-0 items-center gap-2">
                            {estimate !== undefined && (
                                <Badge size="sm" color="gray">
                                    <span className="sr-only">Estimate: </span>
                                    {estimate}
                                </Badge>
                            )}
                            {assignee && (
                                <span className="flex" title={assignee.name}>
                                    <Avatar size="xs" src={assignee.avatarUrl} alt={assignee.name} initials={assignee.initials ?? initialsOf(assignee.name)} isColorful={assignee.isColorful} />
                                    <span className="sr-only">Assigned to {assignee.name}</span>
                                </span>
                            )}
                        </span>
                    )}
                </div>
            )}
        </article>
    );
};
