import type { FC, ReactNode } from "react";
import { useEffect } from "react";
import { Search } from "@/components/ui/icons";
import {
    Autocomplete,
    Collection,
    Dialog,
    Header,
    Input,
    Menu,
    MenuItem,
    MenuSection,
    Modal,
    ModalOverlay,
    SearchField,
    useFilter,
} from "react-aria-components";
import { cx } from "@/utils/cx";
import { Kbd } from "./kbd";

export interface CommandItem {
    id: string;
    label: string;
    icon?: FC<{ className?: string }>;
    /** Shown on the right, e.g. "⌘N". */
    shortcut?: string;
    /** Extra words that should match the search. */
    keywords?: string;
    onAction?: () => void;
}

export interface CommandGroup {
    title: string;
    items: CommandItem[];
}

export interface CommandPaletteProps {
    /** Whether the palette is open (controlled). Open it with `useCommandPaletteShortcut`. */
    isOpen: boolean;
    /** Called when the palette should open or close (Esc, outside click, after an action). */
    onOpenChange: (open: boolean) => void;
    /** Sections of commands: `{ title, items: [{ id, label, icon?, shortcut?, keywords?, onAction }] }`. Navigation first, then create actions, then settings. */
    groups: CommandGroup[];
    /** Search field placeholder. Default "Search or jump to…". */
    placeholder?: string;
    /** Shown when nothing matches. */
    emptyState?: ReactNode;
}

/** Open on ⌘K / Ctrl+K anywhere in the app. Call once near the root. */
export const useCommandPaletteShortcut = (onOpen: () => void) => {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                onOpen();
            }
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [onOpen]);
};

/** Search-driven navigation and actions (⌘K). Type to filter; arrow keys move; Enter runs; Esc closes. */
export const CommandPalette = ({ isOpen, onOpenChange, groups, placeholder = "Search or jump to…", emptyState = "No results." }: CommandPaletteProps) => {
    const { contains } = useFilter({ sensitivity: "base" });
    return (
        <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable className="fixed inset-0 z-(--z-modal) flex items-start justify-center bg-overlay/70 px-4 pt-[12vh] backdrop-blur-[2px]">
            <Modal className="w-full max-w-xl overflow-hidden rounded-xl bg-primary shadow-xl ring-1 ring-secondary">
                <Dialog aria-label="Command palette" className="outline-none">
                    <Autocomplete filter={(text, input) => contains(text, input)}>
                        <SearchField aria-label="Search commands" autoFocus className="flex items-center gap-3 border-b border-secondary px-4">
                            <Search className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                            <Input placeholder={placeholder} className="h-14 w-full bg-transparent text-md text-primary outline-none placeholder:text-placeholder" />
                            <Kbd>Esc</Kbd>
                        </SearchField>
                        <Menu
                            items={groups}
                            className="max-h-[min(60vh,420px)] overflow-y-auto p-2 outline-none"
                            renderEmptyState={() => <p className="px-3 py-8 text-center text-sm text-tertiary">{emptyState}</p>}
                            onAction={(key) => {
                                const item = groups.flatMap((g) => g.items).find((i) => i.id === key);
                                item?.onAction?.();
                                onOpenChange(false);
                            }}
                        >
                            {(group) => (
                                <MenuSection id={group.title} className="[&+&]:mt-2">
                                    <Header className="px-3 pt-2 pb-1 text-xs font-semibold text-tertiary">{group.title}</Header>
                                    <Collection items={group.items}>
                                        {(item) => {
                                            const Icon = item.icon;
                                            return (
                                                <MenuItem
                                                    id={item.id}
                                                    textValue={`${item.label} ${item.keywords ?? ""}`}
                                                    className={({ isFocused }) =>
                                                        cx("flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-secondary outline-none", isFocused && "bg-primary_hover text-primary")
                                                    }
                                                >
                                                    {Icon && <Icon className="size-5 shrink-0 text-fg-quaternary" aria-hidden="true" />}
                                                    <span className="flex-1 truncate">{item.label}</span>
                                                    {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
                                                </MenuItem>
                                            );
                                        }}
                                    </Collection>
                                </MenuSection>
                            )}
                        </Menu>
                    </Autocomplete>
                </Dialog>
            </Modal>
        </ModalOverlay>
    );
};
