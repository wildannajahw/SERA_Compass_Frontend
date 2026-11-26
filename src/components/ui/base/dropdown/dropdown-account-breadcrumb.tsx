import { useState } from "react";
import { Button as AriaButton, MenuItem as AriaMenuItem, type Selection } from "react-aria-components";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { ChevronsUpDown } from "@/components/ui/icons";
import { cx } from "@/utils/cx";
import { RadioButtonBase } from "../radio-buttons/radio-buttons";

const accounts = [
    { id: "ravi", name: "Ravi Menon", email: "ravi@company.com", avatar: "" },
    { id: "lea", name: "Lea Okafor", email: "lea@company.com", avatar: "" },
];

/** A square avatar set in a thin inset frame, as used in breadcrumbs and switchers. */
const FramedAvatar = ({ src, size }: { src: string; size: "xs" | "sm" }) => (
    <span className={cx("flex bg-primary p-0.5 ring-[0.5px] ring-secondary ring-inset", size === "xs" ? "rounded-lg" : "rounded-[10px]")}>
        <Avatar size={size} src={src} className="shadow-md" contentClassName={cx("before:hidden", size === "xs" ? "rounded-md" : "rounded-lg")} />
    </span>
);

/** Example: a breadcrumb-sized trigger showing the current account, which opens a list to switch to another. */
export const DropdownAccountBreadcrumb = () => {
    const [currentId, setCurrentId] = useState(accounts[0].id);
    const current = accounts.find((account) => account.id === currentId);

    const handleSwitch = (keys: Selection) => {
        if (keys === "all") return;
        const [next] = keys;
        if (next !== undefined) setCurrentId(String(next));
    };

    return (
        <Dropdown.Root>
            <AriaButton
                className={({ isPressed, isFocusVisible }) =>
                    cx(
                        "flex cursor-pointer items-center gap-1.5 rounded-lg outline-0 outline-offset-2 outline-focus-ring",
                        (isPressed || isFocusVisible) && "outline-2",
                    )
                }
            >
                <FramedAvatar size="xs" src={current?.avatar ?? ""} />
                <span className="text-sm font-semibold text-primary">{current?.name}</span>
                <ChevronsUpDown className="size-3 shrink-0 stroke-3 text-fg-quaternary" />
            </AriaButton>

            <Dropdown.Popover className="w-62" placement="bottom left">
                <Dropdown.Menu
                    selectionMode="single"
                    disallowEmptySelection
                    selectedKeys={[currentId]}
                    onSelectionChange={handleSwitch}
                    className="flex flex-col gap-1 px-1.5 py-1.5"
                >
                    {accounts.map((account) => (
                        <AriaMenuItem
                            key={account.id}
                            id={account.id}
                            textValue={account.name}
                            className={({ isSelected }) =>
                                cx(
                                    "relative w-full cursor-pointer rounded-md px-2 py-2 text-left transition duration-100 ease-linear hover:bg-primary_hover",
                                    "outline-focus-ring focus:z-10 focus-visible:outline-2 focus-visible:outline-offset-2",
                                    isSelected && "bg-primary_hover",
                                )
                            }
                        >
                            {({ isSelected }) => (
                                <>
                                    <figure className="group flex min-w-0 flex-1 items-center gap-1.5">
                                        <FramedAvatar size="sm" src={account.avatar} />
                                        <figcaption className="min-w-0 flex-1">
                                            <p className="text-sm font-semibold text-primary">{account.name}</p>
                                            <p className="truncate text-sm text-tertiary">{account.email}</p>
                                        </figcaption>
                                    </figure>
                                    <RadioButtonBase isSelected={isSelected} className="absolute top-2 right-2" />
                                </>
                            )}
                        </AriaMenuItem>
                    ))}
                </Dropdown.Menu>
            </Dropdown.Popover>
        </Dropdown.Root>
    );
};
