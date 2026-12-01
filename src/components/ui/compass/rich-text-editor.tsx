import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { FC, ReactNode } from "react";
import { createPortal } from "react-dom";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import Mention from "@tiptap/extension-mention";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import type { Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { AtSign, Code, Heading2, Heading3, Italic, LetterB, Link, List, ListChecks, ListOrdered, Redo2, SquareCode, Strikethrough, TextQuote, Underline, Undo2 } from "@/components/ui/icons";
import {
    Button as AriaButton,
    Dialog as AriaDialog,
    DialogTrigger as AriaDialogTrigger,
    Group as AriaGroup,
    Input as AriaInput,
    Popover as AriaPopover,
    Separator as AriaSeparator,
    TextField as AriaTextField,
    ToggleButton as AriaToggleButton,
    Toolbar as AriaToolbar,
    useFilter,
} from "react-aria-components";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { Button } from "@/components/ui/base/buttons/button";
import { Tooltip } from "@/components/ui/base/tooltip/tooltip";
import { cx } from "@/utils/cx";
import { focusRing } from "./focus";

export type RichTextEditorTool = "history" | "heading" | "bold" | "italic" | "underline" | "strike" | "code" | "bulletList" | "orderedList" | "taskList" | "blockquote" | "codeBlock" | "link";

export interface RichTextEditorMention {
    id: string;
    name: string;
    avatarUrl?: string;
    /** Shown when there is no photo. Defaults to the first letters of the name. */
    initials?: string;
    /** A second line in the list, such as an email address or a role. */
    description?: string;
}

export interface RichTextEditorProps {
    /** What is being written, e.g. "Description". Shown above the editor and used to name it for screen readers. */
    label: string;
    /** Hides the visible label, e.g. for a comment box under a "Comments" heading. The label still names the editor for screen readers. */
    isLabelHidden?: boolean;
    /** The content as an HTML string (controlled). An empty editor is an empty string. */
    value?: string;
    /** The HTML the editor starts with, when it keeps the content itself. */
    defaultValue?: string;
    /** Called with the content as HTML on every change. An empty editor gives an empty string. */
    onChange?: (html: string) => void;
    /** The people who can be mentioned. Setting it turns mentions on: typing "@" opens a list of them, filtered by name as the person types. Decide this when the editor is created; the list itself can change later. */
    mentions?: RichTextEditorMention[];
    /** Called with the text typed after "@", for loading matching people from a server into `mentions`. */
    onMentionSearchChange?: (text: string) => void;
    /** Shown while the editor is empty, e.g. "Add a description". */
    placeholder?: string;
    /** Which formats are available, shown as toolbar buttons in a fixed order. Default: all of them. A format left out has no button or shortcut and is removed from pasted text. `history` only adds the Undo and Redo buttons: their shortcuts always work. */
    tools?: RichTextEditorTool[];
    /** Hides the toolbar. Keyboard shortcuts and typing shortcuts such as "- " for a list still work. */
    isToolbarHidden?: boolean;
    /** The text size: `md` (default) or `sm` for comments and side panels. */
    size?: "sm" | "md";
    /** The shortest the writing area can be, in pixels. Default 120. On a laptop it shrinks with the rest of the app. */
    minHeight?: number;
    /** The tallest the writing area can grow, in pixels, before it scrolls. Without it the editor grows with its content. On a laptop it shrinks with the rest of the app. */
    maxHeight?: number;
    /** Help text under the editor. */
    hint?: ReactNode;
    /** An error to show under the editor. It also turns the frame red. */
    errorMessage?: ReactNode;
    /** Shows the content as formatted text with no frame or toolbar. Use it to display what was saved. */
    isReadOnly?: boolean;
    /** Dims the editor and stops typing. */
    isDisabled?: boolean;
    /** Puts the cursor in the editor when it appears. */
    autoFocus?: boolean;
    className?: string;
}

type Icon = FC<{ className?: string }>;

const ALL_TOOLS: RichTextEditorTool[] = ["history", "heading", "bold", "italic", "underline", "strike", "code", "bulletList", "orderedList", "taskList", "blockquote", "codeBlock", "link"];
const GROUPS: { label: string; tools: RichTextEditorTool[] }[] = [
    { label: "History", tools: ["history"] },
    { label: "Headings", tools: ["heading"] },
    { label: "Text style", tools: ["bold", "italic", "underline", "strike", "code"] },
    { label: "Lists", tools: ["bulletList", "orderedList", "taskList"] },
    { label: "Blocks", tools: ["blockquote", "codeBlock", "link"] },
];

// How saved content looks. The same classes style the editor and the read-only view, so text looks the same before and after saving.
const CONTENT = cx(
    "text-primary outline-hidden [&>*+*]:mt-3",
    "[&_h2]:text-lg [&_h2]:font-semibold [&_h3]:text-md [&_h3]:font-semibold",
    "[&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 [&_li+li]:mt-1 [&_li>ul]:mt-1 [&_li>ol]:mt-1",
    "[&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:pl-0 [&_ul[data-type=taskList]>li]:flex [&_ul[data-type=taskList]>li]:gap-2 [&_ul[data-type=taskList]>li>div]:min-w-0 [&_ul[data-type=taskList]>li>div]:flex-1 [&_ul[data-type=taskList]>li>label]:mt-0.5 [&_ul[data-type=taskList]>li>label]:select-none",
    "[&_input[type=checkbox]]:size-4 [&_input[type=checkbox]]:cursor-pointer [&_input[type=checkbox]]:accent-bg-brand-solid",
    "[&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-3 [&_blockquote]:text-secondary",
    "[&_code]:rounded-xs [&_code]:bg-secondary [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.875em]",
    "[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-secondary [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0",
    "[&_a]:cursor-pointer [&_a]:text-brand-secondary [&_a]:underline [&_hr]:border-secondary",
    "[&_[data-type=mention]]:rounded-sm [&_[data-type=mention]]:bg-brand-primary [&_[data-type=mention]]:px-1 [&_[data-type=mention]]:py-0.5 [&_[data-type=mention]]:font-medium [&_[data-type=mention]]:text-brand-secondary",
    // The placeholder is drawn on the first empty paragraph.
    "[&_p.is-editor-empty:first-child::before]:pointer-events-none [&_p.is-editor-empty:first-child::before]:float-left [&_p.is-editor-empty:first-child::before]:h-0 [&_p.is-editor-empty:first-child::before]:text-placeholder [&_p.is-editor-empty:first-child::before]:content-[attr(data-placeholder)]",
);

const toolClass = (isSelected?: boolean) =>
    cx(
        "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-editor-icon-fg transition duration-fast hover:bg-primary_hover disabled:cursor-not-allowed disabled:opacity-50",
        isSelected && "bg-secondary text-editor-icon-fg_active hover:bg-secondary",
        focusRing,
    );

/** A toolbar button that turns a format on or off and shows whether it applies at the cursor. */
const Toggle = ({ label, icon: Icon, isSelected, isDisabled, onPress }: { label: string; icon: Icon; isSelected: boolean; isDisabled?: boolean; onPress: () => void }) => (
    <Tooltip title={label} isDisabled={isDisabled}>
        <AriaToggleButton aria-label={label} isSelected={isSelected} isDisabled={isDisabled} onChange={onPress} className={({ isSelected: on }) => toolClass(on)}>
            <Icon className="size-4.5" aria-hidden="true" />
        </AriaToggleButton>
    </Tooltip>
);

const Action = ({ label, icon: Icon, isDisabled, onPress }: { label: string; icon: Icon; isDisabled?: boolean; onPress: () => void }) => (
    <Tooltip title={label} isDisabled={isDisabled}>
        <AriaButton aria-label={label} isDisabled={isDisabled} onPress={onPress} className={toolClass()}>
            <Icon className="size-4.5" aria-hidden="true" />
        </AriaButton>
    </Tooltip>
);

/** The content as HTML: empty when there is no text, and without the empty line the editor keeps after a list or code block so there is somewhere to click. */
const toHtml = (editor: Editor) => (editor.isEmpty ? "" : editor.getHTML().replace(/(<p><\/p>)+$/, ""));

const initialsOf = (name: string) =>
    name
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase();

/** The `id`s of the people mentioned in a piece of saved HTML, each once, in the order they first appear. Use it to decide who to notify. */
export const getMentionedIds = (html: string): string[] => {
    const ids: string[] = [];
    for (const tag of html.match(/<span\b[^>]*data-type="mention"[^>]*>/g) ?? []) {
        const id = /data-id="([^"]*)"/.exec(tag)?.[1];
        if (id && !ids.includes(id)) ids.push(id);
    }
    return ids;
};

/** Adds "https://" to an address typed without it. */
const toHref = (text: string) => {
    const url = text.trim();
    return !url || /^(https?:|mailto:|tel:|\/|#)/i.test(url) ? url : `https://${url}`;
};

const LinkTool = ({ editor, isActive, isDisabled }: { editor: Editor; isActive: boolean; isDisabled?: boolean }) => {
    const [isOpen, setOpen] = useState(false);
    const [url, setUrl] = useState("");
    // Closing the popover hands focus back to the Link button; after that has happened, put it in the text so typing carries on.
    const closeToText = () => {
        setOpen(false);
        requestAnimationFrame(() => requestAnimationFrame(() => editor.commands.focus()));
    };
    const apply = () => {
        const href = toHref(url);
        const chain = editor.chain().extendMarkRange("link");
        if (href) chain.setLink({ href }).run();
        else chain.unsetLink().run();
        closeToText();
    };
    return (
        <AriaDialogTrigger
            isOpen={isOpen}
            onOpenChange={(open) => {
                if (open) setUrl((editor.getAttributes("link").href as string | undefined) ?? "");
                setOpen(open);
            }}
        >
            <AriaButton aria-label="Link" aria-pressed={isActive} isDisabled={isDisabled} className={toolClass(isActive)}>
                <Link className="size-4.5" aria-hidden="true" />
            </AriaButton>
            <AriaPopover placement="bottom start" offset={6} className="w-80 rounded-lg bg-primary p-3 shadow-lg ring-1 ring-secondary_alt outline-hidden">
                <AriaDialog aria-label="Link" className="outline-hidden">
                    <form
                        className="flex flex-col gap-3"
                        onSubmit={(e) => {
                            e.preventDefault();
                            apply();
                        }}
                    >
                        <AriaTextField aria-label="Link address" value={url} onChange={setUrl} autoFocus>
                            <AriaInput
                                placeholder="https://example.com"
                                className="w-full rounded-lg bg-primary px-3 py-2 text-sm text-primary shadow-xs ring-1 ring-primary outline-hidden ring-inset placeholder:text-placeholder focus:ring-2 focus:ring-brand"
                            />
                        </AriaTextField>
                        <div className="flex justify-end gap-2">
                            {isActive && (
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    color="error"
                                    onClick={() => {
                                        editor.chain().extendMarkRange("link").unsetLink().run();
                                        closeToText();
                                    }}
                                >
                                    Remove link
                                </Button>
                            )}
                            <Button size="sm" type="submit">
                                {isActive ? "Update link" : "Add link"}
                            </Button>
                        </div>
                    </form>
                </AriaDialog>
            </AriaPopover>
        </AriaDialogTrigger>
    );
};

const EditorToolbar = ({ editor, tools, hasMentions, isDisabled }: { editor: Editor; tools: RichTextEditorTool[]; hasMentions: boolean; isDisabled?: boolean }) => {
    const on = useEditorState({
        editor,
        selector: ({ editor: e }) => ({
            bold: e.isActive("bold"),
            italic: e.isActive("italic"),
            underline: e.isActive("underline"),
            strike: e.isActive("strike"),
            code: e.isActive("code"),
            h2: e.isActive("heading", { level: 2 }),
            h3: e.isActive("heading", { level: 3 }),
            bulletList: e.isActive("bulletList"),
            orderedList: e.isActive("orderedList"),
            taskList: e.isActive("taskList"),
            blockquote: e.isActive("blockquote"),
            codeBlock: e.isActive("codeBlock"),
            link: e.isActive("link"),
            canUndo: e.can().undo(),
            canRedo: e.can().redo(),
        }),
    });
    // Every command returns focus to the text, so typing carries on where it left off.
    const run = () => editor.chain().focus();
    const buttons: Record<RichTextEditorTool, ReactNode> = {
        history: (
            <>
                <Action label="Undo" icon={Undo2} isDisabled={isDisabled || !on.canUndo} onPress={() => run().undo().run()} />
                <Action label="Redo" icon={Redo2} isDisabled={isDisabled || !on.canRedo} onPress={() => run().redo().run()} />
            </>
        ),
        heading: (
            <>
                <Toggle label="Heading" icon={Heading2} isSelected={on.h2} isDisabled={isDisabled} onPress={() => run().toggleHeading({ level: 2 }).run()} />
                <Toggle label="Subheading" icon={Heading3} isSelected={on.h3} isDisabled={isDisabled} onPress={() => run().toggleHeading({ level: 3 }).run()} />
            </>
        ),
        bold: <Toggle label="Bold" icon={LetterB} isSelected={on.bold} isDisabled={isDisabled} onPress={() => run().toggleBold().run()} />,
        italic: <Toggle label="Italic" icon={Italic} isSelected={on.italic} isDisabled={isDisabled} onPress={() => run().toggleItalic().run()} />,
        underline: <Toggle label="Underline" icon={Underline} isSelected={on.underline} isDisabled={isDisabled} onPress={() => run().toggleUnderline().run()} />,
        strike: <Toggle label="Strikethrough" icon={Strikethrough} isSelected={on.strike} isDisabled={isDisabled} onPress={() => run().toggleStrike().run()} />,
        code: <Toggle label="Code" icon={Code} isSelected={on.code} isDisabled={isDisabled} onPress={() => run().toggleCode().run()} />,
        bulletList: <Toggle label="Bulleted list" icon={List} isSelected={on.bulletList} isDisabled={isDisabled} onPress={() => run().toggleBulletList().run()} />,
        orderedList: <Toggle label="Numbered list" icon={ListOrdered} isSelected={on.orderedList} isDisabled={isDisabled} onPress={() => run().toggleOrderedList().run()} />,
        taskList: <Toggle label="Checklist" icon={ListChecks} isSelected={on.taskList} isDisabled={isDisabled} onPress={() => run().toggleTaskList().run()} />,
        blockquote: <Toggle label="Quote" icon={TextQuote} isSelected={on.blockquote} isDisabled={isDisabled} onPress={() => run().toggleBlockquote().run()} />,
        codeBlock: <Toggle label="Code block" icon={SquareCode} isSelected={on.codeBlock} isDisabled={isDisabled} onPress={() => run().toggleCodeBlock().run()} />,
        link: <LinkTool editor={editor} isActive={on.link} isDisabled={isDisabled} />,
    };
    const groups = GROUPS.map((g) => ({ ...g, tools: g.tools.filter((t) => tools.includes(t)) })).filter((g) => g.tools.length > 0);
    // Types the "@" that opens the list of people, with a space before it when it would otherwise join a word.
    const startMention = () => {
        const { $from } = editor.state.selection;
        const before = $from.parent.textBetween(Math.max(0, $from.parentOffset - 1), $from.parentOffset, undefined, " ");
        run()
            .insertContent(before && before !== " " ? " @" : "@")
            .run();
    };
    return (
        <AriaToolbar aria-label="Formatting" className="flex flex-wrap items-center gap-1 border-b border-secondary px-2 py-1.5">
            {groups.map((g, i) => (
                <span key={g.label} className="contents">
                    {i > 0 && <AriaSeparator orientation="vertical" className="mx-1 h-5 w-px bg-border-secondary" />}
                    <AriaGroup aria-label={g.label} className="flex items-center gap-0.5">
                        {g.tools.map((t) => (
                            <span key={t} className="contents">
                                {buttons[t]}
                            </span>
                        ))}
                    </AriaGroup>
                </span>
            ))}
            {hasMentions && (
                <>
                    {groups.length > 0 && <AriaSeparator orientation="vertical" className="mx-1 h-5 w-px bg-border-secondary" />}
                    <Action label="Mention someone" icon={AtSign} isDisabled={isDisabled} onPress={startMention} />
                </>
            )}
        </AriaToolbar>
    );
};

/** A text editor with formatting: headings, bold and italic, lists, checklists, quotes, code and links. For descriptions, comments and notes. */
export const RichTextEditor = ({
    label,
    isLabelHidden,
    value,
    defaultValue,
    onChange,
    placeholder,
    mentions,
    onMentionSearchChange,
    tools = ALL_TOOLS,
    isToolbarHidden,
    size = "md",
    minHeight = 120,
    maxHeight,
    hint,
    errorMessage,
    isReadOnly,
    isDisabled,
    autoFocus,
    className,
}: RichTextEditorProps) => {
    const id = useId();
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;
    const editable = !isReadOnly && !isDisabled;

    // Mentions. The editor reports the text typed after "@" and where it is; the list is drawn here and driven from the editor's keys.
    const hasMentions = useRef(mentions !== undefined).current;
    const { contains } = useFilter({ sensitivity: "base" });
    const [asking, setAsking] = useState<{ query: string; rect: DOMRect | null; pick: (attrs: { id: string; label: string }) => void } | null>(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const matches = useMemo(() => (asking ? (mentions ?? []).filter((m) => contains(m.name, asking.query)).slice(0, 6) : []), [asking, mentions, contains]);
    const mentionState = useRef({ matches, activeIndex, onMentionSearchChange });
    mentionState.current = { matches, activeIndex, onMentionSearchChange };
    const describedBy = errorMessage ? `${id}-error` : hint ? `${id}-hint` : undefined;

    const pickRef = useRef<((attrs: { id: string; label: string }) => void) | null>(null);
    pickRef.current = asking?.pick ?? null;

    // Formats that are not in `tools` are switched off entirely, so they can't be typed or pasted in either.
    // Undo and redo always work from the keyboard; the `history` tool only adds their buttons.
    const extensions = useMemo(() => {
        const has = (t: RichTextEditorTool) => tools.includes(t);
        const off = (t: RichTextEditorTool) => (has(t) ? undefined : (false as const));
        return [
            StarterKit.configure({
                heading: has("heading") ? { levels: [2, 3] } : false,
                bold: off("bold"),
                italic: off("italic"),
                underline: off("underline"),
                strike: off("strike"),
                code: off("code"),
                bulletList: off("bulletList"),
                orderedList: off("orderedList"),
                blockquote: off("blockquote"),
                codeBlock: off("codeBlock"),
                link: has("link") ? { openOnClick: false, autolink: true, defaultProtocol: "https" } : false,
            }),
            ...(has("taskList") ? [TaskList, TaskItem.configure({ nested: true })] : []),
            Placeholder.configure({ placeholder: placeholder ?? "" }),
            ...(hasMentions
                ? [
                      Mention.configure({
                          suggestion: {
                              char: "@",
                              items: () => [],
                              render: () => {
                                  const show = (p: { query: string; clientRect?: (() => DOMRect | null) | null; command: (attrs: { id: string; label: string }) => void }) => {
                                      setAsking({ query: p.query, rect: p.clientRect?.() ?? null, pick: p.command });
                                      setActiveIndex(0);
                                      mentionState.current.onMentionSearchChange?.(p.query);
                                  };
                                  return {
                                      onStart: show,
                                      onUpdate: show,
                                      onExit: () => setAsking(null),
                                      onKeyDown: ({ event }) => {
                                          const { matches: found, activeIndex: at } = mentionState.current;
                                          if (found.length === 0) return false;
                                          if (event.key === "ArrowDown") setActiveIndex((at + 1) % found.length);
                                          else if (event.key === "ArrowUp") setActiveIndex((at - 1 + found.length) % found.length);
                                          else if (event.key === "Enter" || event.key === "Tab") pickRef.current?.({ id: found[at].id, label: found[at].name });
                                          else return false;
                                          return true;
                                      },
                                  };
                              },
                          },
                      }),
                  ]
                : []),
        ];
        // The set of formats is fixed when the editor is created.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const editor = useEditor({
        extensions,
        content: value ?? defaultValue ?? "",
        editable,
        autofocus: autoFocus ? "end" : false,
        // Rendered after mount, so it also works when the page is rendered on a server.
        immediatelyRender: false,
        onUpdate: ({ editor: e }) => onChangeRef.current?.(toHtml(e)),
    });

    // Keep the editor in step with props that change after it is created.
    useEffect(() => {
        if (!editor) return;
        editor.setEditable(editable, false);
        editor.setOptions({
            editorProps: {
                attributes: {
                    role: "textbox",
                    "aria-multiline": "true",
                    "aria-labelledby": `${id}-label`,
                    ...(describedBy ? { "aria-describedby": describedBy } : {}),
                    ...(errorMessage ? { "aria-invalid": "true" } : {}),
                    ...(isReadOnly ? { "aria-readonly": "true" } : {}),
                    ...(isDisabled ? { "aria-disabled": "true" } : {}),
                    class: cx(
                        CONTENT,
                        size === "sm" ? "text-sm" : "text-md",
                        // When only showing content, drop the empty last line the editor keeps after a list so there is somewhere to click.
                        isReadOnly ? "[&>p:last-child:has(>br.ProseMirror-trailingBreak:only-child)]:hidden" : size === "sm" ? "px-3 py-2.5" : "px-3.5 py-3",
                    ),
                    // In rem (minHeight is pixels at full size), so it shrinks with the text when the app is scaled down on a laptop.
                    style: isReadOnly ? "" : `min-height:${minHeight / 16}rem`,
                },
            },
        });
    }, [editor, editable, id, describedBy, errorMessage, isReadOnly, isDisabled, size, minHeight]);

    // While the list of people is open, tell screen readers about it and which person is highlighted.
    const listOpen = matches.length > 0;
    useEffect(() => {
        const el = editor?.view.dom;
        if (!el || !hasMentions) return;
        if (listOpen) {
            el.setAttribute("aria-controls", `${id}-mentions`);
            el.setAttribute("aria-activedescendant", `${id}-mention-${activeIndex}`);
        } else {
            el.removeAttribute("aria-controls");
            el.removeAttribute("aria-activedescendant");
        }
    }, [editor, hasMentions, listOpen, activeIndex, id]);

    useEffect(() => {
        if (!editor || value === undefined) return;
        if (value !== toHtml(editor)) editor.commands.setContent(value, { emitUpdate: false });
    }, [editor, value]);

    const labelEl = (
        <span id={`${id}-label`} className={isLabelHidden ? "sr-only" : "mb-1.5 block text-sm font-medium text-secondary"}>
            {label}
        </span>
    );

    if (isReadOnly) {
        return (
            <div data-rich-text data-readonly className={cx("min-w-0", className)}>
                {labelEl}
                <EditorContent editor={editor} />
            </div>
        );
    }

    return (
        <div data-rich-text className={cx("min-w-0", className)}>
            {labelEl}
            <div
                className={cx(
                    "rounded-lg bg-primary shadow-xs ring-1 transition-shadow duration-fast ring-inset focus-within:ring-2",
                    errorMessage ? "ring-error_subtle focus-within:ring-error" : "ring-primary focus-within:ring-brand",
                    isDisabled && "cursor-not-allowed bg-secondary opacity-50",
                )}
            >
                {!isToolbarHidden && editor && <EditorToolbar editor={editor} tools={tools} hasMentions={hasMentions} isDisabled={isDisabled} />}
                <EditorContent editor={editor} className="overflow-y-auto" style={{ minHeight: `${minHeight / 16}rem`, maxHeight: maxHeight === undefined ? undefined : `${maxHeight / 16}rem` }} />
            </div>
            {listOpen &&
                asking?.rect &&
                createPortal(
                    <ul
                        id={`${id}-mentions`}
                        role="listbox"
                        aria-label="People to mention"
                        // Opens under the "@", or above it when there is no room below.
                        style={
                            asking.rect.bottom + 280 > window.innerHeight
                                ? { left: asking.rect.left, bottom: window.innerHeight - asking.rect.top + 4 }
                                : { left: asking.rect.left, top: asking.rect.bottom + 4 }
                        }
                        className="fixed z-50 w-64 rounded-lg bg-primary p-1 shadow-lg ring-1 ring-secondary_alt"
                    >
                        {matches.map((m, i) => (
                            <li
                                key={m.id}
                                id={`${id}-mention-${i}`}
                                role="option"
                                aria-selected={i === activeIndex}
                                // Keep the cursor in the text while the list is clicked.
                                onMouseDown={(e) => e.preventDefault()}
                                onMouseEnter={() => setActiveIndex(i)}
                                onClick={() => asking.pick({ id: m.id, label: m.name })}
                                className={cx("flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 select-none", i === activeIndex && "bg-primary_hover")}
                            >
                                <span aria-hidden="true" className="flex shrink-0">
                                    <Avatar size="xs" src={m.avatarUrl} alt="" initials={m.initials ?? initialsOf(m.name)} />
                                </span>
                                <span className="flex min-w-0 flex-col">
                                    <span className="truncate text-sm font-medium text-primary">{m.name}</span>
                                    {m.description && <span className="truncate text-xs text-tertiary">{m.description}</span>}
                                </span>
                            </li>
                        ))}
                    </ul>,
                    document.body,
                )}
            {errorMessage ? (
                <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-error-primary">
                    {errorMessage}
                </p>
            ) : (
                hint && (
                    <p id={`${id}-hint`} className="mt-1.5 text-sm text-tertiary">
                        {hint}
                    </p>
                )
            )}
        </div>
    );
};
