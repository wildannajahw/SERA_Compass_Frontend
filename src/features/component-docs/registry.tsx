import type { ReactNode } from "react";
import { useState } from "react";
import { ChartColumn, ChevronDown, CircleQuestionMark, CreditCard, Download, Folder, House, LifeBuoy, ListFilter, Mail, Plus, Search, Settings, Share2, Star, Trash, Users } from "@/components/ui/icons";
import type { Play } from "./playground";
import * as C from "@/components/ui";

export interface Page {
    /** Matches docs/previews/<id>.html and docs/content/<id>.md. */
    id: string;
    title: string;
    group: string;
    /** One line under the title. Default: the first paragraph of docs/content/<id>.md. */
    summary?: string;
    /** Components with a live playground. Empty for ready-made pieces and templates, which only show examples. */
    plays: Play[];
    /** False for examples that open over the whole page (a modal), where the playground shows them instead. */
    examples?: boolean;
}

export const GROUPS = ["Actions", "Forms", "Display", "Back office", "Charts", "Feedback", "Navigation", "Templates"];

const BASE = "base/";
const APP = "application/";
const OWN = "compass/";
const FOUND = "foundations/";
const ASSET = "shared-assets/";
const noop = () => {};

/* ---------- sample data ---------- */

const people = [
    { id: "dw", label: "Dana Whitfield", supportingText: "@dana" },
    { id: "rm", label: "Ravi Menon", supportingText: "@ravi" },
    { id: "lo", label: "Lea Okafor", supportingText: "@lea" },
];
const teams = [
    { id: "design", label: "Design", supportingText: "8 people" },
    { id: "product", label: "Product", supportingText: "5 people" },
    { id: "eng", label: "Engineering", supportingText: "21 people" },
];
const roles = [
    { id: "owner", label: "Owner" },
    { id: "admin", label: "Admin" },
    { id: "member", label: "Member" },
    { id: "viewer", label: "Viewer" },
];
const navItems = [
    { label: "Home", href: "/", icon: House },
    { label: "Projects", href: "/projects", icon: Folder, badge: 8, items: [{ label: "All projects", href: "/projects" }, { label: "Archived", href: "/projects/archived" }] },
    { label: "Reports", href: "/reports", icon: ChartColumn },
    { label: "Team", href: "/team", icon: Users },
    { label: "Billing", href: "/billing", icon: CreditCard },
];
const navFooter = [
    { label: "Support", href: "/support", icon: LifeBuoy },
    { label: "Settings", href: "/settings", icon: Settings },
];
const invoiceColumns = [
    { id: "id", header: "Invoice", width: 120, pin: "left", isRowHeader: true, allowsSorting: true, allowsHiding: false },
    { id: "customer", header: "Customer", width: 200, allowsSorting: true, editor: "text" },
    { id: "owner", header: "Owner", width: 160, editor: "text" },
    { id: "status", header: "Status", width: 130, editor: { options: [{ id: "Paid", label: "Paid" }, { id: "Due", label: "Due" }, { id: "Overdue", label: "Overdue" }] } },
    { id: "issued", header: "Issued", width: 130 },
    { id: "due", header: "Due", width: 130 },
    { id: "amount", header: "Amount (USD)", width: 140, align: "end", pin: "right", editor: "number", allowsSorting: true },
];
const invoiceRows = [
    { id: "INV-1048", customer: "Northwind Labs", owner: "Ravi Menon", status: "Paid", issued: "18 Nov 2026", due: "18 Dec 2026", amount: "2480.00" },
    { id: "INV-1047", customer: "Halcyon Studio", owner: "Lea Okafor", status: "Due", issued: "15 Nov 2026", due: "15 Dec 2026", amount: "640.00" },
    { id: "INV-1046", customer: "Brightline Co.", owner: "Dana Whitfield", status: "Overdue", issued: "02 Nov 2026", due: "16 Nov 2026", amount: "12000.00" },
    { id: "INV-1045", customer: "Juniper Health", owner: "Ravi Menon", status: "Paid", issued: "28 Oct 2026", due: "27 Nov 2026", amount: "3150.00" },
    { id: "INV-1044", customer: "Atlas Freight", owner: "Mei Tanaka", status: "Paid", issued: "21 Oct 2026", due: "20 Nov 2026", amount: "980.00" },
];
const auditRows = Array.from({ length: 10000 }, (_, i) => ({
    id: `EVT-${100000 + i}`,
    event: ["Invoice paid", "Refund issued", "Invoice sent", "Card updated", "Reminder sent"][i % 5],
    customer: ["Northwind Labs", "Halcyon Studio", "Brightline Co.", "Juniper Health", "Atlas Freight", "Kestrel Bank", "Marlow & Finch", "Orchard Foods"][i % 8],
    region: ["Jakarta", "Singapore", "Sydney", "London", "Toronto"][i % 5],
    actor: i % 3 === 0 ? "System" : "Ravi Menon",
}));
const importFields = [
    { id: "name", label: "Full name", isRequired: true, example: "Ana Pratama" },
    { id: "email", label: "Email", isRequired: true, type: "email", isUnique: true, aliases: ["e-mail"], example: "ana@example.com" },
    { id: "company", label: "Company", example: "Northwind Labs" },
    { id: "seats", label: "Seats", type: "number", example: "12" },
    { id: "start", label: "Start date", type: "date", example: "2026-11-02" },
];
const importFile = {
    name: "customers-november.csv",
    text: "Full name,E-mail,Company,Seats,Start date\nAna Pratama,ana@northwind.example,Northwind Labs,12,2026-11-02\nBudi Santoso,budi@halcyon,Halcyon Studio,5,2026-11-09\nCitra Dewi,citra@brightline.example,Brightline Co.,forty,2026-11-12\n,dimas@juniper.example,Juniper Health,3,12/11/2026\nEka Wijaya,ana@northwind.example,Atlas Freight,8,2026-11-20\nFajar Nugroho,fajar@kestrel.example,Kestrel Bank,140,2026-11-21",
};
const importArgs = { noun: { singular: "customer", plural: "customers" }, maxRows: 5000, fields: importFields, onImport: () => new Promise<void>((resolve) => setTimeout(resolve, 800)), onCancel: noop };
const permissionGroups = [
    { id: "billing", name: "Billing", description: "Invoices, refunds and payment methods", permissions: [{ id: "invoice.view", name: "View invoices" }, { id: "invoice.create", name: "Create and send invoices" }, { id: "refund.issue", name: "Issue refunds", description: "Up to the refund limit set in Billing settings." }] },
    { id: "customers", name: "Customers", permissions: [{ id: "customer.view", name: "View customers" }, { id: "customer.edit", name: "Edit customer details" }] },
    { id: "team", name: "Team", permissions: [{ id: "member.invite", name: "Invite people" }, { id: "role.manage", name: "Change roles and permissions", lockedRoles: ["admin"] }] },
];
const allPermissions = permissionGroups.flatMap((g) => g.permissions.map((p) => p.id));
const trendData = [
    { month: "Jan", active: 1200, trial: 300 },
    { month: "Feb", active: 1480, trial: 420 },
    { month: "Mar", active: 1720, trial: 390 },
    { month: "Apr", active: 1690, trial: 510 },
    { month: "May", active: 2100, trial: 560 },
    { month: "Jun", active: 2480, trial: 610 },
];

/* ---------- demos that need their own state ---------- */

const MultiSelectDemo = (args: Record<string, any>) => {
    const [keys, setKeys] = useState<any>(new Set(["design", "product"]));
    return (
        <C.MultiSelect {...args} selectedKeys={keys} onSelectionChange={setKeys}>
            {(item: any) => (
                <C.MultiSelect.Item id={item.id} supportingText={item.supportingText} selectionIndicator="checkbox" selectionIndicatorAlign="left">
                    {item.label}
                </C.MultiSelect.Item>
            )}
        </C.MultiSelect>
    );
};

const TagSelectDemo = (args: Record<string, any>) => {
    const selected = C.useListData({ initialItems: [{ id: "design", label: "Design" }] });
    return (
        <C.TagSelect {...(args as any)} selectedItems={selected as any}>
            {(item: any) => <C.TagSelect.Item id={item.id}>{item.label}</C.TagSelect.Item>}
        </C.TagSelect>
    );
};

const statusColor: Record<string, "success" | "warning" | "error"> = { Paid: "success", Due: "warning", Overdue: "error" };
const DataGridDemo = ({ rows: initialRows, columns, ...args }: Record<string, any>) => {
    const [rows, setRows] = useState<any[]>(initialRows);
    const [sort, setSort] = useState<any>(undefined);
    const sorted = sort ? [...rows].sort((a, b) => String(a[sort.column]).localeCompare(String(b[sort.column]), undefined, { numeric: true }) * (sort.direction === "ascending" ? 1 : -1)) : rows;
    const withCells = (columns as any[]).map((c) => (c.id === "status" ? { ...c, cell: (r: any) => <C.BadgeWithDot variant="pill" size="sm" color={statusColor[r.status] ?? "gray"}>{r.status}</C.BadgeWithDot> } : c));
    return (
        <C.DataGrid
            aria-label="Invoices"
            {...args}
            columns={withCells}
            rows={sorted}
            sortDescriptor={sort}
            onSortChange={setSort}
            onCellEdit={(e: any) => {
                setRows((current) => current.map((r) => (r.id === e.rowId ? { ...r, [e.columnId]: e.value } : r)));
                args.onCellEdit?.(e);
            }}
        />
    );
};

const OverlayDemo = ({ label, children }: { label: string; children: (close: () => void) => ReactNode }) => (
    <C.DialogTrigger>
        <C.Button variant="secondary" size="md">
            {label}
        </C.Button>
        {children(noop)}
    </C.DialogTrigger>
);

const CommandPaletteDemo = (args: Record<string, any>) => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <C.Button variant="secondary" size="md" iconLeading={Search} onClick={() => setOpen(true)}>
                Open command palette
            </C.Button>
            <C.CommandPalette {...(args as any)} isOpen={open} onOpenChange={setOpen} />
        </>
    );
};

const ToastDemo = (args: Record<string, any>) => (
    <div className="flex flex-wrap justify-center gap-3">
        <C.Button variant="secondary" size="md" onClick={() => C.toast.success("Changes saved")}>
            Show success
        </C.Button>
        <C.Button variant="secondary" size="md" onClick={() => C.toast("3 invoices deleted", { action: { label: "Undo", onAction: noop } })}>
            Show with undo
        </C.Button>
        <C.Button variant="secondary" size="md" onClick={() => C.toast.error("Export failed", { description: "The file was too large. Try a shorter date range." })}>
            Show error
        </C.Button>
        <C.Toaster {...args} />
    </div>
);

/* ---------- pages ---------- */

export const pages: Page[] = [
    /* Actions */
    { id: "Button", title: "Button", group: "Actions", plays: [{ name: "Button", component: C.Button, doc: BASE + "buttons/button.tsx#Button", args: { children: "Create project", variant: "primary", size: "md", iconLeading: Plus, onPress: noop }, options: { variant: ["primary", "secondary", "tertiary", "link"], color: ["brand", "gray", "accent", "success", "warning", "error"], size: ["xs", "sm", "md", "lg", "xl"] }, optional: ["href"], hide: ["href"] }] },
    {
        id: "ButtonUtility",
        title: "ButtonUtility",
        group: "Actions",
        plays: [
            { name: "ButtonUtility", component: C.ButtonUtility, doc: BASE + "buttons/button-utility.tsx#ButtonUtility", args: { icon: Settings, tooltip: "Settings", variant: "secondary", size: "sm", onPress: noop }, optional: ["href"], hide: ["href"] },
            { name: "CloseButton", component: C.CloseButton, doc: BASE + "buttons/close-button.tsx#CloseButton", args: { label: "Close", size: "sm", variant: "light", onPress: noop } },
        ],
    },
    {
        id: "ButtonGroup",
        title: "ButtonGroup",
        group: "Actions",
        plays: [
            {
                name: "ButtonGroup",
                component: C.ButtonGroup,
                doc: BASE + "button-group/button-group.tsx#ButtonGroup",
                args: { size: "md", selectionMode: "single", defaultSelectedKeys: ["30d"], onSelectionChange: noop },
                inner: '<ButtonGroupItem id="12m">12 months</ButtonGroupItem>\n<ButtonGroupItem id="30d">30 days</ButtonGroupItem>\n<ButtonGroupItem id="7d">7 days</ButtonGroupItem>',
                render: (a) => (
                    <C.ButtonGroup {...a}>
                        <C.ButtonGroupItem id="12m">12 months</C.ButtonGroupItem>
                        <C.ButtonGroupItem id="30d">30 days</C.ButtonGroupItem>
                        <C.ButtonGroupItem id="7d">7 days</C.ButtonGroupItem>
                    </C.ButtonGroup>
                ),
            },
        ],
    },
    {
        id: "Dropdown",
        title: "Dropdown",
        group: "Actions",
        plays: [
            {
                name: "Dropdown.Item",
                component: C.Dropdown.Item,
                doc: BASE + "dropdown/dropdown.tsx#DropdownItem",
                args: { label: "Edit", addon: "⌘E", icon: Settings, isDisabled: false, onAction: noop },
                render: (a) => (
                    <C.Dropdown.Root>
                        <C.Button variant="secondary" size="md" iconTrailing={ChevronDown}>
                            Actions
                        </C.Button>
                        <C.Dropdown.Popover className="w-56">
                            <C.Dropdown.Menu>
                                <C.Dropdown.Item {...a} />
                                <C.Dropdown.Item icon={Share2} label="Share" />
                                <C.Dropdown.Separator />
                                <C.Dropdown.Item icon={Trash} label="Delete" />
                            </C.Dropdown.Menu>
                        </C.Dropdown.Popover>
                    </C.Dropdown.Root>
                ),
            },
        ],
    },
    { id: "DropdownVariants", title: "Dropdown variants", group: "Actions", plays: [] },
    { id: "DropdownIntegration", title: "DropdownIntegration", group: "Actions", plays: [] },
    { id: "AppleSignInButton", title: "AppleSignInButton", group: "Actions", plays: [{ name: "AppleSignInButton", component: C.AppleSignInButton, doc: BASE + "buttons/apple-sign-in-button.tsx#AppleSignInButton", args: { clientId: "com.example.compass", redirectURI: "https://example.com/auth/apple", color: "auto", label: "sign in", hasBorder: true, size: "lg", scope: "name email" }, wrap: "w-80 flex-col" }] },
    { id: "SocialButton", title: "SocialButton", group: "Actions", plays: [{ name: "SocialButton", component: C.SocialButton, doc: BASE + "buttons/social-button.tsx#SocialButton", args: { social: "google", variant: "color", size: "md", children: "Continue with Google", onPress: noop }, wrap: "w-80 flex-col", optional: ["href"], hide: ["href"] }] },
    {
        id: "AppStoreButtons",
        title: "App store buttons",
        group: "Actions",
        plays: [
            { name: "AppStoreButton", component: C.AppStoreButton, doc: BASE + "buttons/app-store-buttons.tsx#AppStoreButton", args: { href: "#", size: "md" } },
            { name: "GooglePlayButton", component: C.GooglePlayButton, doc: BASE + "buttons/app-store-buttons.tsx#GooglePlayButton", args: { href: "#", size: "md" } },
        ],
    },

    /* Forms */
    { id: "Input", title: "Input", group: "Forms", plays: [{ name: "Input", component: C.Input, doc: BASE + "input/input.tsx#Input", wrap: "w-80 flex-col", args: { label: "Email", placeholder: "dana@company.com", hint: "We will never share your email.", size: "md", icon: Mail, onChange: noop } }] },
    {
        id: "InputGroup",
        title: "InputGroup",
        group: "Forms",
        plays: [
            {
                name: "InputGroup",
                component: C.InputGroup,
                doc: BASE + "input/input-group.tsx#InputGroup",
                wrap: "w-80 flex-col",
                args: { label: "Website", hint: "Shown on your public profile.", size: "md" },
                hide: ["prefix"],
                inner: '<InputBase placeholder="www.company.com" />',
                render: (a) => (
                    <C.InputGroup {...a} leadingAddon={<C.InputGroup.Prefix>https://</C.InputGroup.Prefix>}>
                        <C.InputBase placeholder="www.company.com" />
                    </C.InputGroup>
                ),
            },
        ],
    },
    { id: "InputNumber", title: "InputNumber", group: "Forms", plays: [{ name: "InputNumber", component: C.InputNumber, doc: BASE + "input/input-number.tsx#InputNumber", wrap: "w-64 flex-col", args: { label: "Seats", defaultValue: 10, minValue: 1, maxValue: 500, step: 1, orientation: "horizontal", size: "md", onChange: noop } }] },
    { id: "InputTags", title: "InputTags", group: "Forms", plays: [{ name: "InputTags", component: C.InputTags, doc: BASE + "input/input-tags.tsx#InputTags", wrap: "w-96 flex-col", args: { label: "Labels", placeholder: "Type and press Enter", defaultValue: ["Design", "Q4", "Urgent"], onChange: noop } }] },
    {
        id: "PinInput",
        title: "PinInput",
        group: "Forms",
        plays: [
            {
                name: "PinInput",
                component: C.PinInput,
                doc: BASE + "input/pin-input.tsx#PinInput",
                args: { size: "md", isDisabled: false, isInvalid: false },
                hide: ["disabled", "invalid"],
                inner: "<PinInput.Label>Verification code</PinInput.Label>\n<PinInput.Group maxLength={6}>{/* six <PinInput.Slot index={i} /> */}</PinInput.Group>\n<PinInput.Description>Enter the 6-digit code we sent to your email.</PinInput.Description>",
                render: (a) => (
                    <C.PinInput {...a}>
                        <C.PinInput.Label>Verification code</C.PinInput.Label>
                        <C.PinInput.Group maxLength={6}>
                            {[0, 1, 2, 3, 4, 5].map((i) => (
                                <C.PinInput.Slot key={i} index={i} />
                            ))}
                        </C.PinInput.Group>
                        <C.PinInput.Description>Enter the 6-digit code we sent to your email.</C.PinInput.Description>
                    </C.PinInput>
                ),
            },
        ],
    },
    { id: "PaymentInput", title: "PaymentInput", group: "Forms", plays: [{ name: "PaymentInput", component: C.PaymentInput, doc: BASE + "input/input-payment.tsx#PaymentInput", wrap: "w-96 flex-col", args: { label: "Card number", placeholder: "1234 1234 1234 1234", defaultValue: "4242424242424242", hint: "We never store your full card number.", size: "md" } }] },
    {
        id: "Select",
        title: "Select",
        group: "Forms",
        plays: [
            {
                name: "Select",
                component: C.Select,
                doc: BASE + "select/select.tsx#Select",
                wrap: "w-72 flex-col",
                args: { label: "Role", placeholder: "Select a role", hint: "Admins can manage billing.", size: "md", defaultSelectedKey: "member", items: roles, onSelectionChange: noop },
                inner: "{(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}",
                render: (a) => <C.Select {...(a as any)}>{(item: any) => <C.Select.Item id={item.id}>{item.label}</C.Select.Item>}</C.Select>,
            },
        ],
    },
    {
        id: "ComboBox",
        title: "ComboBox",
        group: "Forms",
        plays: [
            {
                name: "Select.ComboBox",
                component: C.Select.ComboBox,
                doc: BASE + "select/combobox.tsx#ComboBox",
                wrap: "w-80 flex-col",
                args: { label: "Assign to", placeholder: "Search people", size: "md", items: people, onSelectionChange: noop },
                inner: "{(item) => <Select.Item id={item.id} supportingText={item.supportingText}>{item.label}</Select.Item>}",
                render: (a) => (
                    <C.Select.ComboBox {...(a as any)}>
                        {(item: any) => (
                            <C.Select.Item id={item.id} supportingText={item.supportingText}>
                                {item.label}
                            </C.Select.Item>
                        )}
                    </C.Select.ComboBox>
                ),
            },
        ],
    },
    {
        id: "MultiSelect",
        title: "MultiSelect",
        group: "Forms",
        plays: [{ name: "MultiSelect", component: C.MultiSelect, doc: BASE + "select/multi-select.tsx#MultiSelect", wrap: "w-80 flex-col", args: { label: "Teams", placeholder: "Select teams", size: "md", items: teams }, inner: "{(item) => <MultiSelect.Item id={item.id}>{item.label}</MultiSelect.Item>}", render: (a) => <MultiSelectDemo {...a} /> }],
    },
    {
        id: "TagSelect",
        title: "TagSelect",
        group: "Forms",
        plays: [{ name: "TagSelect", component: C.TagSelect, doc: BASE + "select/tag-select.tsx#TagSelect", wrap: "w-96 flex-col", args: { label: "Teams", placeholder: "Add a team", size: "md", items: teams.map(({ id, label }) => ({ id, label })) }, inner: "{(item) => <TagSelect.Item id={item.id}>{item.label}</TagSelect.Item>}", render: (a) => <TagSelectDemo {...a} /> }],
    },
    { id: "NativeSelect", title: "NativeSelect", group: "Forms", plays: [{ name: "NativeSelect", component: C.NativeSelect, doc: BASE + "select/select-native.tsx#NativeSelect", wrap: "w-80 flex-col", args: { label: "Time zone", hint: "Used for reports and reminders.", size: "md", options: [{ label: "Jakarta (GMT+7)", value: "jkt" }, { label: "Singapore (GMT+8)", value: "sgp" }, { label: "London (GMT+0)", value: "lon" }] } }] },
    { id: "TextArea", title: "TextArea", group: "Forms", plays: [{ name: "TextArea", component: C.TextArea, doc: BASE + "textarea/textarea.tsx#TextArea", wrap: "w-96 flex-col", args: { label: "Description", placeholder: "What is this project about?", hint: "Shown on the project page.", rows: 4, size: "md", onChange: noop } }] },
    { id: "Checkbox", title: "Checkbox", group: "Forms", plays: [{ name: "Checkbox", component: C.Checkbox, doc: BASE + "checkbox/checkbox.tsx#Checkbox", args: { label: "Email me weekly reports", hint: "A summary every Monday.", size: "sm", defaultSelected: true, onChange: noop } }] },
    {
        id: "RadioGroup",
        title: "RadioGroup",
        group: "Forms",
        plays: [
            {
                name: "RadioButton",
                component: C.RadioButton,
                doc: BASE + "radio-buttons/radio-buttons.tsx#RadioButton",
                args: { value: "pro", label: "Pro", hint: "Up to 50 members, SSO.", size: "sm", isDisabled: false },
                render: (a) => (
                    <C.RadioGroup aria-label="Plan" defaultValue="pro">
                        <C.RadioButton value="basic" label="Basic" hint="Up to 10 members." size={a.size} />
                        <C.RadioButton {...(a as any)} />
                        <C.RadioButton value="ent" label="Enterprise" hint="Unlimited members, audit log." size={a.size} />
                    </C.RadioGroup>
                ),
            },
        ],
    },
    { id: "RadioCardGroup", title: "RadioCardGroup", group: "Forms", plays: [{ name: "RadioCardGroup", component: C.RadioCardGroup, doc: OWN + "radio-card-group.tsx#RadioCardGroup", wrap: "w-[44rem] flex-col", args: { label: "Plan", hint: "You can change plans at any time.", orientation: "horizontal", size: "md", indicator: "radio", defaultValue: "team", items: [{ id: "starter", title: "Starter", description: "Up to 5 people and 10 projects.", trailing: "$0" }, { id: "team", title: "Team", description: "Unlimited projects, roles and audit log.", trailing: "$12" }, { id: "enterprise", title: "Enterprise", description: "SSO and a dedicated contact.", trailing: "Custom" }], onChange: noop } }] },
    { id: "Toggle", title: "Toggle", group: "Forms", plays: [{ name: "Toggle", component: C.Toggle, doc: BASE + "toggle/toggle.tsx#Toggle", args: { label: "Product updates", hint: "News about features and changes.", size: "sm", defaultSelected: true, onChange: noop } }] },
    { id: "Slider", title: "Slider", group: "Forms", plays: [{ name: "Slider", component: C.Slider, doc: BASE + "slider/slider.tsx#Slider", wrap: "w-96 flex-col pt-6", args: { "aria-label": "Price range", defaultValue: [20, 80], minValue: 0, maxValue: 100, step: 1, labelPosition: "bottom", onChange: noop } }] },
    {
        id: "Tags",
        title: "Tags",
        group: "Forms",
        plays: [
            {
                name: "Tag",
                component: C.Tag,
                doc: BASE + "tags/tags.tsx#Tag",
                args: { id: "eng", children: "Engineering", count: 12, isDotVisible: false },
                render: (a) => (
                    <C.TagGroup label="Filters" size="md">
                        <C.TagList className="flex flex-wrap gap-2">
                            <C.Tag id="design">Design</C.Tag>
                            <C.Tag {...(a as any)} />
                            <C.Tag id="ops">Operations</C.Tag>
                        </C.TagList>
                    </C.TagGroup>
                ),
            },
        ],
    },
    {
        id: "DatePicker",
        title: "DatePicker",
        group: "Forms",
        plays: [
            { name: "DatePicker", component: C.DatePicker, doc: APP + "date-picker/date-picker.tsx#DatePicker", args: { "aria-label": "Due date", size: "sm", onChange: noop } },
            { name: "InputDate", component: C.InputDate, doc: BASE + "input/input-date.tsx#InputDate", wrap: "w-64 flex-col", args: { label: "Start date", hint: "DD / MM / YYYY", size: "md" } },
        ],
    },
    { id: "DateRangePicker", title: "DateRangePicker", group: "Forms", plays: [{ name: "DateRangePicker", component: C.DateRangePicker, doc: APP + "date-picker/date-range-picker.tsx#DateRangePicker", args: { "aria-label": "Reporting period", size: "sm", presets: C.defaultDateRangePresets, onChange: noop } }] },
    {
        id: "CalendarView",
        title: "CalendarView",
        group: "Back office",
        plays: [
            {
                name: "CalendarView",
                component: C.CalendarView,
                doc: OWN + "calendar-view.tsx#CalendarView",
                wrap: "w-full flex-col",
                options: { defaultView: ["month", "week", "day"], view: ["month", "week", "day"] },
                args: {
                    defaultView: "month",
                    firstDayOfWeek: "monday",
                    maxEventsPerDay: 3,
                    timelineHeight: 480,
                    initialHour: 8,
                    now: new Date(2027, 0, 8, 14, 20),
                    defaultDate: new Date(2027, 0, 8),
                    defaultSelectedEventId: "demo",
                    onEventPress: noop,
                    onDatePress: noop,
                    onAddEventPress: noop,
                    onSearchPress: noop,
                    onEventDuplicatePress: noop,
                    onEventEditPress: noop,
                    onEventDeletePress: noop,
                    events: [
                        { id: "standup-4", title: "Monday standup", start: "2027-01-04T09:00", end: "2027-01-04T09:30", color: "gray" },
                        { id: "content", title: "Content planning", start: "2027-01-04T11:00", end: "2027-01-04T12:00", color: "brand" },
                        { id: "one", title: "One-on-one with Eva", start: "2027-01-05T10:00", end: "2027-01-05T11:00", color: "error" },
                        { id: "deep", title: "Deep work", start: "2027-01-06T09:00", end: "2027-01-06T10:30", color: "brand" },
                        { id: "lunch", title: "Lunch with Dana", start: "2027-01-07T12:00", end: "2027-01-07T13:00", color: "success" },
                        { id: "standup-8", title: "Friday standup", start: "2027-01-08T09:00", end: "2027-01-08T09:30", color: "gray" },
                        { id: "dana", title: "Dana x Riley", start: "2027-01-08T10:00", end: "2027-01-08T11:00", color: "brand" },
                        { id: "demo", title: "Product demo", start: "2027-01-08T13:30", end: "2027-01-08T15:30", color: "brand", reminder: "10 min before", description: "Product demo for the new dashboard, with questions and answers.", guests: [{ name: "Lea Okafor", status: "yes" }, { name: "Dana Whitfield", status: "yes" }, { name: "Riley Kim", status: "maybe" }, { name: "Alex Stone" }] },
                        { id: "coffee", title: "Coffee with Amelie", start: "2027-01-08T16:00", end: "2027-01-08T16:30", color: "accent" },
                        { id: "house", title: "House inspection", start: "2027-01-09T11:00", end: "2027-01-09T11:30", color: "accent" },
                        { id: "offsite", title: "Team offsite", start: "2027-01-27", end: "2027-01-28", isAllDay: true, color: "accent" },
                    ],
                },
            },
        ],
    },
    {
        id: "DateRangeFilter",
        title: "DateRangeFilter",
        group: "Forms",
        plays: [{ name: "DateRangeFilter", component: C.DateRangeFilter, doc: OWN + "date-range-filter.tsx#DateRangeFilter", args: { label: "Issued", allTimeLabel: "All time", allowsCustomRange: true, size: "sm", onChange: noop } }],
    },
    {
        id: "Calendar",
        title: "Calendar",
        group: "Forms",
        plays: [
            { name: "Calendar", component: C.Calendar, doc: APP + "date-picker/calendar.tsx#Calendar", args: { "aria-label": "Due date", defaultValue: C.parseDate("2026-12-04"), onChange: noop } },
            { name: "RangeCalendar", component: C.RangeCalendar, doc: APP + "date-picker/range-calendar.tsx#RangeCalendar", args: { "aria-label": "Report period", defaultValue: { start: C.parseDate("2026-12-07"), end: C.parseDate("2026-12-13") } } },
        ],
    },
    {
        id: "FileUpload",
        title: "FileUpload",
        group: "Forms",
        plays: [
            {
                name: "FileUpload.DropZone",
                component: C.FileUpload.DropZone,
                doc: APP + "file-upload/file-upload-base.tsx#FileUploadDropZone",
                wrap: "w-[32rem] flex-col",
                args: { hint: "PDF, PNG or JPG (max. 10 MB)", accept: ".pdf,image/*", allowsMultiple: true, isDisabled: false, onDropFiles: noop },
                render: (a) => (
                    <C.FileUpload.Root>
                        <C.FileUpload.DropZone {...a} />
                    </C.FileUpload.Root>
                ),
            },
            { name: "FileUpload.ListItemProgressBar", label: "List item", component: C.FileUpload.ListItemProgressBar, doc: APP + "file-upload/file-upload-base.tsx#FileListItemProgressBar", wrap: "w-[32rem] flex-col", args: { name: "Q3-report.pdf", size: 2400000, progress: 62, isFailed: false, type: "pdf", onDelete: noop, onRetry: noop } },
            { name: "InputFile", component: C.InputFile, doc: BASE + "input/input-file.tsx#InputFile", wrap: "w-96 flex-col", args: { label: "Contract", hint: "PDF, up to 10 MB.", size: "md" } },
        ],
    },
    { id: "HookForm", title: "HookForm", group: "Forms", plays: [] },

    /* Display */
    {
        id: "Badge",
        title: "Badge",
        group: "Display",
        plays: [
            { name: "Badge", component: C.Badge, doc: BASE + "badges/badges.tsx#Badge", args: { variant: "pill", color: "success", size: "md", children: "Active" } },
            { name: "BadgeWithDot", component: C.BadgeWithDot, doc: BASE + "badges/badges.tsx#BadgeWithDot", args: { variant: "modern", color: "success", size: "md", children: "Online" } },
            { name: "BadgeWithIcon", component: C.BadgeWithIcon, doc: BASE + "badges/badges.tsx#BadgeWithIcon", args: { variant: "rounded", color: "brand", size: "md", iconLeading: Star, children: "Featured" } },
            { name: "BadgeWithButton", component: C.BadgeWithButton, doc: BASE + "badges/badges.tsx#BadgeWithButton", args: { variant: "pill", color: "brand", size: "md", buttonLabel: "Remove filter", children: "Status: Paid", onButtonClick: noop } },
            { name: "BadgeIcon", component: C.BadgeIcon, doc: BASE + "badges/badges.tsx#BadgeIcon", args: { variant: "pill", color: "success", size: "md", icon: Star } },
        ],
    },
    { id: "BadgeGroup", title: "BadgeGroup", group: "Display", plays: [{ name: "BadgeGroup", component: C.BadgeGroup, doc: BASE + "badges/badge-groups.tsx#BadgeGroup", args: { addonText: "New", color: "brand", variant: "tinted", align: "leading", size: "md", children: "Custom reports are here" } }] },
    {
        id: "Avatar",
        title: "Avatar",
        group: "Display",
        plays: [
            { name: "Avatar", component: C.Avatar, doc: BASE + "avatar/avatar.tsx#Avatar", args: { initials: "DW", size: "md", status: "online", isVerified: false, } },
            { name: "AvatarLabelGroup", component: C.AvatarLabelGroup, doc: BASE + "avatar/avatar-label-group.tsx#AvatarLabelGroup", args: { size: "md", initials: "DW", title: "Dana Whitfield", subtitle: "dana@company.com" } },
        ],
    },
    { id: "AvatarProfilePhoto", title: "AvatarProfilePhoto", group: "Display", plays: [{ name: "AvatarProfilePhoto", component: C.AvatarProfilePhoto, doc: BASE + "avatar/avatar-profile-photo.tsx#AvatarProfilePhoto", args: { size: "md", initials: "DW", alt: "Dana Whitfield", isVerified: true } }] },
    {
        id: "Tooltip",
        title: "Tooltip",
        group: "Display",
        plays: [
            {
                name: "Tooltip",
                component: C.Tooltip,
                doc: BASE + "tooltip/tooltip.tsx#Tooltip",
                args: { title: "Usage resets monthly", description: "Seats and storage are counted on the 1st.", isArrowVisible: true, placement: "top", delay: 300 },
                inner: "<TooltipTrigger>\n  <CircleQuestionMark className=\"size-5\" />\n</TooltipTrigger>",
                render: (a) => (
                    <div className="flex flex-col items-center gap-3">
                        <C.Tooltip {...(a as any)}>
                            <C.TooltipTrigger className="text-fg-quaternary">
                                <CircleQuestionMark className="size-5" />
                            </C.TooltipTrigger>
                        </C.Tooltip>
                        <p className="text-sm text-tertiary">Hover or focus the icon.</p>
                    </div>
                ),
            },
        ],
    },
    { id: "ProgressBar", title: "ProgressBar", group: "Display", plays: [{ name: "ProgressBar", component: C.ProgressBar, doc: BASE + "progress-indicators/progress-indicators.tsx#ProgressBar", wrap: "w-96 flex-col", args: { value: 40, min: 0, max: 100, labelPosition: "right" } }] },
    {
        id: "ProgressCircles",
        title: "Progress circles",
        group: "Display",
        plays: [
            { name: "ProgressBarCircle", component: C.ProgressBarCircle, doc: BASE + "progress-indicators/progress-circles.tsx#ProgressBarCircle", args: { size: "xs", value: 72, min: 0, max: 100, label: "Storage" } },
            { name: "ProgressBarHalfCircle", component: C.ProgressBarHalfCircle, doc: BASE + "progress-indicators/progress-circles.tsx#ProgressBarHalfCircle", args: { size: "xs", value: 58, min: 0, max: 100, label: "Seats used" } },
        ],
    },
    { id: "FeaturedIcon", title: "FeaturedIcon", group: "Display", plays: [{ name: "FeaturedIcon", component: C.FeaturedIcon, doc: FOUND + "featured-icon/featured-icon.tsx#FeaturedIcon", options: { variant: ["tinted", "gradient", "solid", "outline", "modern", "modern-neue"] }, args: { icon: Star, color: "brand", variant: "tinted", size: "lg" } }] },
    {
        id: "Table",
        title: "Table",
        group: "Display",
        plays: [
            {
                name: "Table",
                component: C.Table,
                doc: APP + "table/table.tsx#Table",
                wrap: "w-full flex-col",
                args: { "aria-label": "Invoices", size: "md", selectionMode: "multiple", onSelectionChange: noop },
                inner: "<Table.Header>\n  <Table.Head id=\"id\" label=\"Invoice\" isRowHeader />\n  <Table.Head id=\"customer\" label=\"Customer\" />\n</Table.Header>\n<Table.Body items={rows}>\n  {(row) => (\n    <Table.Row id={row.id}>\n      <Table.Cell>{row.id}</Table.Cell>\n      <Table.Cell>{row.customer}</Table.Cell>\n    </Table.Row>\n  )}\n</Table.Body>",
                render: (a) => (
                    <C.TableCard.Root size={a.size}>
                        <C.TableCard.Header title="Invoices" badge="3 open" />
                        <C.Table {...(a as any)}>
                            <C.Table.Header>
                                <C.Table.Head id="id" label="Invoice" isRowHeader />
                                <C.Table.Head id="customer" label="Customer" />
                                <C.Table.Head id="status" label="Status" />
                                <C.Table.Head id="amount" label="Amount" />
                            </C.Table.Header>
                            <C.Table.Body items={invoiceRows.slice(0, 3)}>
                                {(row: any) => (
                                    <C.Table.Row id={row.id}>
                                        <C.Table.Cell className="font-medium text-primary">{row.id}</C.Table.Cell>
                                        <C.Table.Cell>{row.customer}</C.Table.Cell>
                                        <C.Table.Cell>
                                            <C.BadgeWithDot variant="pill" size="sm" color={statusColor[row.status]}>
                                                {row.status}
                                            </C.BadgeWithDot>
                                        </C.Table.Cell>
                                        <C.Table.Cell>${row.amount}</C.Table.Cell>
                                    </C.Table.Row>
                                )}
                            </C.Table.Body>
                        </C.Table>
                    </C.TableCard.Root>
                ),
            },
            { name: "TableCard.Header", component: C.TableCard.Header, doc: APP + "table/table.tsx#TableCardHeader", wrap: "w-[36rem] flex-col", args: { title: "Invoices", badge: "3 open", description: "Every invoice across your customers." }, render: (a) => <C.TableCard.Root><C.TableCard.Header {...(a as any)} /></C.TableCard.Root> },
        ],
    },
    {
        id: "EmptyState",
        title: "EmptyState",
        group: "Display",
        plays: [
            {
                name: "EmptyState",
                component: C.EmptyState,
                doc: APP + "empty-state/empty-state.tsx#EmptyState",
                args: { size: "md" },
                inner: "<EmptyState.Header>\n  <EmptyState.FeaturedIcon icon={Search} color=\"gray\" />\n</EmptyState.Header>\n<EmptyState.Content>\n  <EmptyState.Title>No invoices yet</EmptyState.Title>\n  <EmptyState.Description>Invoices appear here after your first payment.</EmptyState.Description>\n</EmptyState.Content>\n<EmptyState.Footer>\n  <Button iconLeading={Plus}>Add payment method</Button>\n</EmptyState.Footer>",
                render: (a) => (
                    <C.EmptyState {...(a as any)}>
                        <C.EmptyState.Header>
                            <C.EmptyState.FeaturedIcon icon={Search} color="gray" />
                        </C.EmptyState.Header>
                        <C.EmptyState.Content>
                            <C.EmptyState.Title>No invoices yet</C.EmptyState.Title>
                            <C.EmptyState.Description>Invoices appear here after your first payment.</C.EmptyState.Description>
                        </C.EmptyState.Content>
                        <C.EmptyState.Footer>
                            <C.Button variant="secondary">View plans</C.Button>
                            <C.Button iconLeading={Plus}>Add payment method</C.Button>
                        </C.EmptyState.Footer>
                    </C.EmptyState>
                ),
            },
        ],
    },
    {
        id: "Card",
        title: "Card",
        group: "Display",
        plays: [
            {
                name: "Card.Root",
                component: C.Card.Root,
                doc: OWN + "card.tsx#Root",
                wrap: "w-96 flex-col",
                args: { variant: "outlined", padding: "md", isInteractive: false },
                inner: "<Card.Header title=\"Payment method\" description=\"Used for your monthly invoice.\" />\n<Card.Content>Card ending 4242</Card.Content>\n<Card.Footer>\n  <Button color=\"secondary\">Remove</Button>\n  <Button>Make default</Button>\n</Card.Footer>",
                render: (a) => (
                    <C.Card.Root {...(a as any)}>
                        <C.Card.Header title="Payment method" description="Used for your monthly invoice." />
                        <C.Card.Content>
                            <p className="text-sm font-medium text-primary">Card ending 4242</p>
                            <p className="text-sm text-tertiary">Expires 08/2028</p>
                        </C.Card.Content>
                        <C.Card.Footer>
                            <C.Button variant="secondary" size="sm">
                                Remove
                            </C.Button>
                            <C.Button size="sm">Make default</C.Button>
                        </C.Card.Footer>
                    </C.Card.Root>
                ),
            },
            { name: "Card.Header", component: C.Card.Header, doc: OWN + "card.tsx#Header", wrap: "w-96 flex-col", args: { title: "Atlas redesign", description: "12 tasks · due 2 Dec", icon: Folder }, render: (a) => <C.Card.Root><C.Card.Header {...(a as any)} /></C.Card.Root> },
        ],
    },
    { id: "Carousel", title: "Carousel", group: "Display", plays: [] },
    { id: "Accordion", title: "Accordion", group: "Display", plays: [{ name: "Accordion", component: C.Accordion, doc: OWN + "accordion.tsx#Accordion", wrap: "w-[36rem] flex-col", args: { size: "md", chevronPosition: "end", defaultExpandedKeys: ["billing"], items: [{ id: "billing", title: "When am I billed?", content: "On the same day each month you started your plan." }, { id: "seats", title: "Can I change the number of seats?", content: "Yes, any time. Added seats are prorated." }, { id: "cancel", title: "What happens if I cancel?", content: "Your workspace stays read-only for 30 days, then it is deleted." }] } }] },
    { id: "ActivityFeed", title: "ActivityFeed", group: "Display", plays: [{ name: "ActivityFeed", component: C.ActivityFeed, doc: OWN + "activity-feed.tsx#ActivityFeed", wrap: "w-[36rem] flex-col", args: { size: "md", isLoading: false, items: [{ id: "1", group: "Today", actor: { name: "Lea Okafor" }, action: "commented on", target: "INV-1046", timestamp: "12 min ago", isUnread: true }, { id: "2", group: "Today", actor: { name: "Ravi Menon" }, action: "changed the status of", target: "INV-1046", timestamp: "1 hour ago" }, { id: "3", group: "Yesterday", actor: { name: "Dana Whitfield" }, action: "invited", target: "mei@company.com", timestamp: "Yesterday, 10:02" }] } }] },
    { id: "StatCard", title: "StatCard", group: "Display", plays: [{ name: "StatCard", component: C.StatCard, doc: OWN + "stat-card.tsx#StatCard", wrap: "w-80 flex-col", args: { label: "Revenue", value: "$27,300", period: "vs last month", size: "md", isLoading: false, change: { value: "11%", direction: "up" }, sparkline: [18, 19, 22, 21, 25, 27] } }] },
    {
        id: "Popover",
        title: "Popover",
        group: "Display",
        plays: [
            {
                name: "Popover",
                component: C.Popover,
                doc: OWN + "popover.tsx#Popover",
                args: { title: "Share this report", placement: "bottom start", size: "md", arrow: true, onOpenChange: noop },
                hide: ["trigger"],
                inner: "<Input aria-label=\"Email\" placeholder=\"name@company.com\" />\n<Button>Send invite</Button>",
                render: (a) => (
                    <C.Popover
                        {...(a as any)}
                        trigger={
                            <C.Button variant="secondary" size="md" iconLeading={Share2}>
                                Share
                            </C.Button>
                        }
                    >
                        <div className="mt-3 flex flex-col gap-3">
                            <C.Input aria-label="Email" placeholder="name@company.com" size="sm" />
                            <C.Button size="sm">Send invite</C.Button>
                        </div>
                    </C.Popover>
                ),
            },
        ],
    },
    { id: "Divider", title: "Divider", group: "Display", plays: [{ name: "Divider", component: C.Divider, doc: OWN + "divider.tsx#Divider", wrap: "h-16 w-80 items-center", args: { label: "or", orientation: "horizontal" } }] },
    {
        id: "Kbd",
        title: "Kbd",
        group: "Display",
        plays: [
            { name: "Kbd", component: C.Kbd, doc: OWN + "kbd.tsx#Kbd", args: { size: "md", children: "Esc" } },
            { name: "KbdShortcut", component: C.KbdShortcut, doc: OWN + "kbd.tsx#KbdShortcut", args: { keys: ["mod", "K"], size: "md" } },
        ],
    },
    {
        id: "Illustrations",
        title: "Illustrations",
        group: "Display",
        plays: [
            { name: "Illustration", component: C.Illustration, doc: ASSET + "illustrations/index.tsx#Illustration", args: { type: "box", size: "sm" } },
            { name: "BackgroundPattern", component: C.BackgroundPattern, doc: ASSET + "background-patterns/index.tsx#BackgroundPattern", args: { pattern: "grid", size: "sm" }, render: (a) => <div className="relative size-48 overflow-hidden text-border-secondary"><C.BackgroundPattern {...(a as any)} className="absolute inset-0" /></div> },
        ],
    },
    {
        id: "Rating",
        title: "Rating",
        group: "Display",
        plays: [
            { name: "RatingStars", component: C.RatingStars, doc: FOUND + "rating-stars.tsx#RatingStars", args: { rating: 4.5, stars: 5 } },
            { name: "RatingBadge", component: C.RatingBadge, doc: FOUND + "rating-badge.tsx#RatingBadge", args: { title: "Rated by finance teams", subtitle: "1,200+ reviews", rating: 5 } },
        ],
    },
    { id: "QRCode", title: "QRCode", group: "Display", plays: [{ name: "QRCode", component: C.QRCode, doc: ASSET + "qr-code.tsx#QRCode", args: { value: "https://app.company.com/join/ws_7f3a91", size: "md" } }] },
    { id: "CreditCard", title: "CreditCard", group: "Display", plays: [{ name: "CreditCard", component: C.CreditCard, doc: ASSET + "credit-card/credit-card.tsx#CreditCard", args: { variant: "brand-dark", cardNumber: "•••• •••• •••• 4242", cardHolder: "RAVI MENON", cardExpiration: "08/28", company: "Compass", width: 316 } }] },
    { id: "Logo", title: "Logo", group: "Display", plays: [] },

    /* Back office */
    {
        id: "DataGrid",
        title: "DataGrid",
        group: "Back office",
        plays: [
            {
                name: "DataGrid",
                component: C.DataGrid,
                doc: OWN + "data-grid.tsx#DataGrid",
                wrap: "w-full flex-col",
                args: { size: "md", selectionMode: "multiple", defaultExpandedKeys: ["INV-1046"], columns: invoiceColumns, rows: invoiceRows, onCellEdit: noop, renderExpandedRow: (row: any) => <C.DescriptionList layout="stacked" columns={3} size="sm" items={[{ label: "Owner", value: row.owner }, { label: "Due", value: row.due }, { label: "Purchase order" }]} /> },
                hide: ["aria-label", "emptyState", "getRowId"],
                render: (a) => <DataGridDemo key={JSON.stringify(a.rows)} {...a} />,
            },
        ],
    },
    {
        id: "DataGridVirtualized",
        title: "DataGrid: long lists",
        group: "Back office",
        plays: [{ name: "DataGrid", component: C.DataGrid, doc: OWN + "data-grid.tsx#DataGrid", wrap: "w-full flex-col", args: { size: "sm", height: 360, selectionMode: "none", columns: [{ id: "id", header: "Event ID", width: 130, pin: "left", isRowHeader: true }, { id: "event", header: "Event", width: 160 }, { id: "customer", header: "Customer", width: 200 }, { id: "region", header: "Region", width: 140 }, { id: "actor", header: "Done by", width: 160 }], rows: auditRows }, hide: ["aria-label", "emptyState", "getRowId"], render: (a) => <DataGridDemo {...a} aria-label="Audit log" /> }],
    },
    { id: "DescriptionList", title: "DescriptionList", group: "Back office", plays: [{ name: "DescriptionList", component: C.DescriptionList, doc: OWN + "description-list.tsx#DescriptionList", wrap: "w-[36rem] flex-col", args: { layout: "horizontal", columns: 2, size: "md", isDivided: true, isLoading: false, items: [{ label: "Customer", value: "Brightline Co." }, { label: "Customer ID", value: "cus_8Hq2LmX4", copyValue: "cus_8Hq2LmX4" }, { label: "Billing email", value: "finance@brightline.example", hint: "Invoices and receipts go here." }, { label: "Tax ID" }, { label: "Account owner", value: "Dana Whitfield" }] } }] },
    {
        id: "Board",
        title: "Board",
        group: "Back office",
        plays: [
            {
                name: "Board",
                component: C.Board,
                doc: OWN + "board.tsx#Board",
                wrap: "w-full flex-col",
                args: {
                    "aria-label": "Sprint board",
                    size: "md",
                    isReadOnly: false,
                    isLoading: false,
                    emptyState: "No items",
                    onItemPress: noop,
                    onAddItemPress: noop,
                    onItemMove: noop,
                    columns: [{ id: "todo", title: "To do" }, { id: "doing", title: "In progress", limit: 2 }, { id: "review", title: "In review" }, { id: "done", title: "Done" }],
                    defaultItems: [
                        { id: "CMP-142", columnId: "todo", title: "Add bulk actions to the invoice table", reference: "CMP-142", labels: [{ label: "Feature", color: "brand" }], assignee: { name: "Lea Okafor" } },
                        { id: "CMP-147", columnId: "todo", title: "Refund email shows the wrong currency", reference: "CMP-147", labels: [{ label: "Bug", color: "error" }, { label: "Billing" }], assignee: { name: "Ravi Menon" } },
                        { id: "CMP-151", columnId: "todo", title: "Write the import guide", reference: "CMP-151", description: "Cover the column matching step and the most common file problems." },
                        { id: "CMP-138", columnId: "doing", title: "Role editor for workspace admins", reference: "CMP-138", labels: [{ label: "Feature", color: "brand" }], assignee: { name: "Dana Whitfield" } },
                        { id: "CMP-140", columnId: "doing", title: "Speed up the customers list", reference: "CMP-140", labels: [{ label: "Improvement", color: "success" }], assignee: { name: "Mei Tanaka" } },
                        { id: "CMP-131", columnId: "done", title: "Dark mode for charts", reference: "CMP-131", labels: [{ label: "Improvement", color: "success" }], assignee: { name: "Lea Okafor" } },
                    ],
                },
            },
        ],
    },
    {
        id: "IssueCard",
        title: "IssueCard",
        group: "Back office",
        plays: [
            {
                name: "IssueCard",
                component: C.IssueCard,
                doc: OWN + "issue-card.tsx#IssueCard",
                wrap: "w-80 flex-col",
                args: {
                    title: "Refund email shows the wrong currency",
                    reference: "CMP-147",
                    type: "bug",
                    priority: "high",
                    parent: "Billing revamp",
                    variant: "outlined",
                    size: "md",
                    dueDate: "2 Dec",
                    isOverdue: false,
                    commentCount: 4,
                    attachmentCount: 1,
                    estimate: 3,
                    subtasks: { done: 2, total: 5 },
                    labels: [{ label: "Billing", color: "brand" }, { label: "Customer reported", color: "warning" }],
                    assignee: { name: "Ravi Menon" },
                    onPress: noop,
                },
            },
        ],
    },
    {
        id: "InlineEdit",
        title: "InlineEdit",
        group: "Forms",
        plays: [
            {
                name: "InlineEdit",
                component: C.InlineEdit,
                doc: OWN + "inline-edit.tsx#InlineEdit",
                wrap: "w-96 flex-col pb-10",
                args: { label: "Title", defaultValue: "Refund email shows the wrong currency", size: "md", isLabelHidden: false, isMultiline: false, isRequired: true, isReadOnly: false, isDisabled: false, isActionsHidden: false, hint: "Keep it under a line.", onChange: noop, onEditingChange: noop },
            },
        ],
    },
    {
        id: "UserPicker",
        title: "UserPicker",
        group: "Forms",
        plays: [
            {
                name: "UserPicker",
                component: C.UserPicker,
                doc: OWN + "user-picker.tsx#UserPicker",
                wrap: "w-72 flex-col",
                args: {
                    label: "Assignee",
                    selectionMode: "single",
                    variant: "field",
                    size: "md",
                    placeholder: "Unassigned",
                    currentUserId: "dana",
                    allowsEmpty: true,
                    isLabelHidden: false,
                    isLoading: false,
                    isReadOnly: false,
                    isDisabled: false,
                    defaultValue: ["ravi"],
                    onChange: noop,
                    users: [
                        { id: "lea", name: "Lea Okafor", description: "lea@company.com" },
                        { id: "ravi", name: "Ravi Menon", description: "ravi@company.com" },
                        { id: "dana", name: "Dana Whitfield", description: "dana@company.com" },
                        { id: "mei", name: "Mei Tanaka", description: "mei@company.com" },
                        { id: "tomas", name: "Tomás Reyes", description: "tomas@company.com" },
                    ],
                },
            },
        ],
    },
    {
        id: "RichTextEditor",
        title: "RichTextEditor",
        group: "Forms",
        plays: [
            {
                name: "RichTextEditor",
                component: C.RichTextEditor,
                doc: OWN + "rich-text-editor.tsx#RichTextEditor",
                wrap: "w-full max-w-2xl flex-col",
                args: {
                    label: "Description",
                    size: "md",
                    placeholder: "Add a description",
                    minHeight: 120,
                    isLabelHidden: false,
                    isToolbarHidden: false,
                    isReadOnly: false,
                    isDisabled: false,
                    hint: "Say what happens and what should happen. Type @ to mention someone.",
                    mentions: [
                        { id: "lea", name: "Lea Okafor", description: "lea@company.com" },
                        { id: "ravi", name: "Ravi Menon", description: "ravi@company.com" },
                        { id: "dana", name: "Dana Whitfield", description: "dana@company.com" },
                        { id: "mei", name: "Mei Tanaka", description: "mei@company.com" },
                    ],
                    defaultValue: "<h2>What happens</h2><p>Refunds issued in <strong>EUR</strong> are emailed with a <em>USD</em> amount.</p><ul><li><p>Seen on three Brightline invoices</p></li><li><p>Only when the refund is partial</p></li></ul>",
                    onChange: noop,
                },
            },
        ],
    },
    { id: "PermissionMatrix", title: "PermissionMatrix", group: "Back office", plays: [{ name: "PermissionMatrix", component: C.PermissionMatrix, doc: OWN + "permission-matrix.tsx#PermissionMatrix", wrap: "w-full flex-col", args: { size: "sm", isReadOnly: false, isDisabled: false, roles: [{ id: "owner", name: "Owner", isLocked: true }, { id: "admin", name: "Admin" }, { id: "finance", name: "Finance" }, { id: "viewer", name: "Viewer" }], groups: permissionGroups, defaultValue: { owner: allPermissions, admin: allPermissions, finance: ["invoice.view", "invoice.create", "refund.issue", "customer.view"], viewer: ["invoice.view", "customer.view"] }, onChange: noop } }] },
    { id: "BulkImport", title: "BulkImport", group: "Back office", plays: [{ name: "BulkImport", component: C.BulkImport, doc: OWN + "bulk-import.tsx#BulkImport", wrap: "w-[46rem] flex-col", args: importArgs }] },
    { id: "BulkImportMatch", title: "BulkImport: match columns", group: "Back office", plays: [{ name: "BulkImport", component: C.BulkImport, doc: OWN + "bulk-import.tsx#BulkImport", wrap: "w-[46rem] flex-col", args: { ...importArgs, initialFile: importFile, initialStep: "map" } }] },
    { id: "BulkImportReview", title: "BulkImport: review problems", group: "Back office", plays: [{ name: "BulkImport", component: C.BulkImport, doc: OWN + "bulk-import.tsx#BulkImport", wrap: "w-[46rem] flex-col", args: { ...importArgs, initialFile: importFile, initialStep: "review" } }] },
    {
        id: "FilterBar",
        title: "FilterBar",
        group: "Back office",
        plays: [
            {
                name: "FilterBar",
                component: C.FilterBar,
                doc: OWN + "filter-bar.tsx#FilterBar",
                wrap: "w-full flex-col",
                args: { searchPlaceholder: "Search invoices", size: "md", isSearchHidden: false, resultCount: "31 invoices", dateRangeLabel: "Issued", defaultSelectedView: "unpaid", views: [{ id: "all", label: "All", count: 248 }, { id: "unpaid", label: "Unpaid", count: 31 }, { id: "overdue", label: "Overdue", count: 4 }], filters: [{ id: "status", label: "Status", value: "Due, Overdue" }, { id: "owner", label: "Owner", value: "Ravi Menon" }], onSearchChange: noop, onViewChange: noop, onDateRangeChange: noop, onRemoveFilter: noop, onClearAll: noop },
                render: (a) => (
                    <C.FilterBar
                        {...(a as any)}
                        actions={
                            <>
                                <C.Button variant="secondary" size="md" iconLeading={ListFilter}>
                                    Filters
                                </C.Button>
                                <C.Button variant="secondary" size="md" iconLeading={Download}>
                                    Export
                                </C.Button>
                            </>
                        }
                    />
                ),
            },
        ],
    },

    /* Charts */
    { id: "ChartArea", title: "ChartArea", group: "Charts", plays: [{ name: "ChartArea", component: C.ChartArea, doc: APP + "charts/compass-charts.tsx#ChartArea", wrap: "w-full flex-col", args: { xKey: "month", height: 260, series: [{ key: "active", label: "Active users" }, { key: "trial", label: "Trials", role: "accent" }], data: trendData } }] },
    { id: "ChartBar", title: "ChartBar", group: "Charts", plays: [{ name: "ChartBar", component: C.ChartBar, doc: APP + "charts/compass-charts.tsx#ChartBar", wrap: "w-full flex-col", args: { xKey: "plan", height: 260, isStacked: true, series: [{ key: "monthly", label: "Monthly" }, { key: "annual", label: "Annual", role: "brand-dark" }], data: [{ plan: "Starter", monthly: 420, annual: 180 }, { plan: "Pro", monthly: 610, annual: 540 }, { plan: "Business", monthly: 230, annual: 410 }, { plan: "Enterprise", monthly: 40, annual: 160 }] } }] },
    { id: "ChartDonut", title: "ChartDonut", group: "Charts", plays: [{ name: "ChartDonut", component: C.ChartDonut, doc: APP + "charts/compass-charts.tsx#ChartDonut", wrap: "w-[32rem] flex-col", args: { height: 220, variant: "donut", centerLabel: "Total seats", centerValue: "1,240", data: [{ name: "Active", value: 860 }, { name: "Invited", value: 210, role: "brand-light" }, { name: "Unassigned", value: 170, role: "neutral" }] } }] },
    { id: "ChartGauge", title: "ChartGauge", group: "Charts", plays: [{ name: "ChartGauge", component: C.ChartGauge, doc: APP + "charts/compass-charts.tsx#ChartGauge", wrap: "w-[32rem] flex-col", args: { centerLabel: "Seats used", centerValue: "42 / 50", data: [{ name: "Seats", value: 42, max: 50 }, { name: "Storage (GB)", value: 61, max: 100 }, { name: "API calls (k)", value: 18, max: 40 }] } }] },
    { id: "ChartRadar", title: "ChartRadar", group: "Charts", plays: [{ name: "ChartRadar", component: C.ChartRadar, doc: APP + "charts/compass-charts.tsx#ChartRadar", wrap: "w-[35rem] flex-col", args: { angleKey: "day", series: [{ key: "visits", label: "Visits" }, { key: "signups", label: "Sign-ups" }], data: [{ day: "Mon", visits: 80, signups: 40 }, { day: "Tue", visits: 60, signups: 100 }, { day: "Wed", visits: 60, signups: 20 }, { day: "Thu", visits: 20, signups: 60 }, { day: "Fri", visits: 40, signups: 20 }] } }] },

    /* Feedback */
    { id: "Alert", title: "Alert", group: "Feedback", plays: [{ name: "Alert", component: C.Alert, doc: OWN + "alert.tsx#Alert", wrap: "w-[32rem] flex-col", args: { color: "brand", variant: "card", title: "Your trial ends in 5 days", children: "Add a payment method to keep your projects and reports.", onDismiss: noop } }] },
    { id: "Toast", title: "Toast", group: "Feedback", examples: false, plays: [{ name: "Toaster", component: C.Toaster, doc: OWN + "toast.tsx#Toaster", args: {}, render: (a) => <ToastDemo {...a} /> }] },
    {
        id: "Modal",
        title: "Modal",
        group: "Feedback",
        examples: false,
        plays: [
            {
                name: "ModalOverlay",
                component: C.ModalOverlay,
                doc: APP + "modals/modal.tsx#ModalOverlay",
                args: { isDismissable: true, isKeyboardDismissDisabled: false },
                inner: "<Modal>\n  <Dialog>{/* your content */}</Dialog>\n</Modal>",
                render: (a) => (
                    <OverlayDemo label="Open modal">
                        {() => (
                            <C.ModalOverlay {...(a as any)}>
                                <C.Modal className="max-w-100">
                                    <C.Dialog>
                                        {({ close }: { close: () => void }) => (
                                            <div className="w-full rounded-2xl bg-primary p-6 shadow-xl">
                                                <C.FeaturedIcon icon={Trash} color="error" variant="tinted" size="lg" />
                                                <h2 className="mt-4 text-lg font-semibold text-primary">Delete project?</h2>
                                                <p className="mt-1 text-sm text-tertiary">Project 'Atlas' and its 128 files will be deleted. This can't be undone.</p>
                                                <div className="mt-8 grid grid-cols-2 gap-3">
                                                    <C.Button variant="secondary" size="lg" onClick={close}>
                                                        Cancel
                                                    </C.Button>
                                                    <C.Button variant="primary" color="error" size="lg" onClick={close}>
                                                        Delete
                                                    </C.Button>
                                                </div>
                                            </div>
                                        )}
                                    </C.Dialog>
                                </C.Modal>
                            </C.ModalOverlay>
                        )}
                    </OverlayDemo>
                ),
            },
        ],
    },
    {
        id: "SlideoutMenu",
        title: "SlideoutMenu",
        group: "Feedback",
        examples: false,
        plays: [
            {
                name: "SlideoutMenu",
                component: C.SlideoutMenu,
                doc: APP + "slideout-menus/slideout-menu.tsx#SlideoutMenu",
                args: { isDismissable: true },
                inner: "<SlideoutMenu.Header>Edit member</SlideoutMenu.Header>\n<SlideoutMenu.Content>{/* fields */}</SlideoutMenu.Content>\n<SlideoutMenu.Footer>{/* buttons */}</SlideoutMenu.Footer>",
                render: (a) => (
                    <C.SlideoutMenu.Trigger>
                        <C.Button variant="secondary" size="md">
                            Open slideout
                        </C.Button>
                        <C.SlideoutMenu {...(a as any)}>
                            {({ close }: { close: () => void }) => (
                                <>
                                    <C.SlideoutMenu.Header onClose={close}>
                                        <h2 className="text-lg font-semibold text-primary">Edit member</h2>
                                        <p className="mt-1 text-sm text-tertiary">Changes apply to every project this person can access.</p>
                                    </C.SlideoutMenu.Header>
                                    <C.SlideoutMenu.Content>
                                        <C.Input label="Name" defaultValue="Dana Whitfield" />
                                        <C.Toggle label="Admin access" hint="Can manage billing and members." />
                                    </C.SlideoutMenu.Content>
                                    <C.SlideoutMenu.Footer>
                                        <div className="flex justify-end gap-3">
                                            <C.Button variant="secondary" onClick={close}>
                                                Cancel
                                            </C.Button>
                                            <C.Button onClick={close}>Save changes</C.Button>
                                        </div>
                                    </C.SlideoutMenu.Footer>
                                </>
                            )}
                        </C.SlideoutMenu>
                    </C.SlideoutMenu.Trigger>
                ),
            },
        ],
    },
    { id: "LoadingIndicator", title: "LoadingIndicator", group: "Feedback", plays: [{ name: "LoadingIndicator", component: C.LoadingIndicator, doc: APP + "loading-indicator/loading-indicator.tsx#LoadingIndicator", args: { variant: "line-simple", size: "md", label: "Loading…" } }] },
    {
        id: "Skeleton",
        title: "Skeleton",
        group: "Feedback",
        plays: [
            { name: "Skeleton", component: C.Skeleton, doc: OWN + "skeleton.tsx#Skeleton", args: { variant: "rounded", animation: "pulse" }, render: (a) => <C.Skeleton {...(a as any)} className="h-24 w-64" /> },
            { name: "SkeletonText", component: C.SkeletonText, doc: OWN + "skeleton.tsx#SkeletonText", wrap: "w-64 flex-col", args: { lines: 3, animation: "pulse" } },
            { name: "SkeletonAvatar", component: C.SkeletonAvatar, doc: OWN + "skeleton.tsx#SkeletonAvatar", args: { size: "md" } },
        ],
    },

    /* Navigation */
    {
        id: "Tabs",
        title: "Tabs",
        group: "Navigation",
        plays: [
            {
                name: "Tabs.List",
                component: C.Tabs.List,
                doc: APP + "tabs/tabs.tsx#TabList",
               
                options: { variant: ["underline", "line", "button-brand", "button-gray", "button-border", "button-minimal"] },
                args: { variant: "underline", size: "sm", isFullWidth: false, items: [{ id: "details", label: "Details" }, { id: "members", label: "Members", badge: 12 }, { id: "billing", label: "Billing" }, { id: "api", label: "API" }] },
                inner: "{(tab) => <Tabs.Item {...tab} />}",
                render: (a) => (
                    <C.Tabs defaultSelectedKey="details">
                        <C.Tabs.List {...(a as any)}>{(t: any) => <C.Tabs.Item {...t} />}</C.Tabs.List>
                    </C.Tabs>
                ),
            },
        ],
    },
    {
        id: "Pagination",
        title: "Pagination",
        group: "Navigation",
        plays: [
            { name: "PaginationPageDefault", label: "Page default", component: C.PaginationPageDefault, doc: APP + "pagination/pagination.tsx#PaginationPageDefault", wrap: "w-full flex-col", args: { page: 2, total: 10, isRounded: false, onPageChange: noop } },
            { name: "PaginationPageMinimalCenter", label: "Minimal", component: C.PaginationPageMinimalCenter, doc: APP + "pagination/pagination.tsx#PaginationPageMinimalCenter", wrap: "w-full flex-col", args: { page: 2, total: 10, onPageChange: noop } },
            { name: "PaginationCardMinimal", label: "Card", component: C.PaginationCardMinimal, doc: APP + "pagination/pagination.tsx#PaginationCardMinimal", wrap: "w-full flex-col", args: { page: 2, total: 10, align: "left", onPageChange: noop } },
            { name: "PaginationButtonGroup", label: "Button group", component: C.PaginationButtonGroup, doc: APP + "pagination/pagination.tsx#PaginationButtonGroup", wrap: "w-full flex-col", args: { page: 2, total: 10, align: "left", onPageChange: noop } },
            { name: "PaginationDot", label: "Dots", component: C.PaginationDot, doc: APP + "pagination/pagination-dot.tsx#PaginationDot", args: { page: 2, total: 5, size: "md", isFramed: false, isBrand: false, onPageChange: noop } },
            { name: "PaginationLine", label: "Lines", component: C.PaginationLine, doc: APP + "pagination/pagination-line.tsx#PaginationLine", args: { page: 2, total: 5, size: "md", isFramed: false, onPageChange: noop } },
        ],
    },
    { id: "Breadcrumbs", title: "Breadcrumbs", group: "Navigation", plays: [{ name: "Breadcrumbs", component: C.Breadcrumbs, doc: OWN + "breadcrumbs.tsx#Breadcrumbs", args: { homeHref: "#", divider: "chevron", size: "md", items: [{ label: "Projects", href: "#" }, { label: "Atlas redesign", href: "#" }, { label: "Settings" }] } }] },
    { id: "Stepper", title: "Stepper", group: "Navigation", plays: [{ name: "Stepper", component: C.Stepper, doc: OWN + "stepper.tsx#Stepper", wrap: "w-[40rem] flex-col", args: { current: 1, orientation: "horizontal", size: "md", steps: [{ title: "Workspace", description: "Name and size" }, { title: "Invite team", description: "Optional" }, { title: "Connect data", description: "Optional" }], onStepPress: noop } }] },
    {
        id: "PageHeader",
        title: "PageHeader",
        group: "Navigation",
        plays: [
            {
                name: "PageHeader",
                component: C.PageHeader,
                doc: OWN + "page-header.tsx#PageHeader",
                wrap: "w-full flex-col",
                args: { title: "Invoices", description: "Every invoice across your customers.", breadcrumbs: [{ label: "Billing", href: "#" }, { label: "Invoices" }] },
                render: (a) => (
                    <C.PageHeader
                        {...(a as any)}
                        actions={
                            <>
                                <C.Button variant="secondary" iconLeading={Download}>
                                    Export CSV
                                </C.Button>
                                <C.Button iconLeading={Plus}>New invoice</C.Button>
                            </>
                        }
                    />
                ),
            },
        ],
    },
    {
        id: "Section",
        title: "SectionHeader and SectionFooter",
        group: "Navigation",
        plays: [
            { name: "SectionHeader", component: C.SectionHeader, doc: OWN + "section.tsx#SectionHeader", wrap: "w-[44rem] flex-col", args: { title: "Team members", description: "People who can see and edit projects in this workspace.", size: "md", isDivided: true, headingLevel: 2 }, render: (a) => <C.SectionHeader {...(a as any)} actions={<C.Button iconLeading={Plus}>Invite people</C.Button>} /> },
            { name: "SectionFooter", component: C.SectionFooter, doc: OWN + "section.tsx#SectionFooter", wrap: "w-[44rem] flex-col", args: { description: "Unsaved changes", isSticky: false, isDivided: true }, inner: "<Button color=\"secondary\">Cancel</Button>\n<Button>Save changes</Button>", render: (a) => <C.SectionFooter {...(a as any)}><C.Button variant="secondary">Cancel</C.Button><C.Button>Save changes</C.Button></C.SectionFooter> },
        ],
    },
    {
        id: "CommandPalette",
        title: "CommandPalette",
        group: "Navigation",
        examples: false,
        plays: [
            {
                name: "CommandPalette",
                component: C.CommandPalette,
                doc: OWN + "command-palette.tsx#CommandPalette",
                args: { placeholder: "Search or jump to…", groups: [{ title: "Go to", items: [{ id: "home", label: "Home", icon: House }, { id: "projects", label: "Projects", icon: Folder }] }, { title: "Create", items: [{ id: "new-project", label: "New project", icon: Plus, shortcut: "P" }, { id: "invite", label: "Invite people", icon: Users, shortcut: "I" }] }], onSelect: noop },
                render: (a) => <CommandPaletteDemo {...a} />,
            },
        ],
    },
    { id: "HeaderNavigation", title: "HeaderNavigation", group: "Navigation", plays: [{ name: "HeaderNavigationBase", component: C.HeaderNavigationBase, doc: APP + "app-navigation/header-navigation.tsx#HeaderNavigationBase", wrap: "w-full flex-col", args: { activeUrl: "/dashboard", items: [{ label: "Home", href: "/" }, { label: "Dashboard", href: "/dashboard" }, { label: "Projects", href: "/projects" }, { label: "Reports", href: "/reports" }], subItems: [{ label: "Overview", href: "/dashboard" }, { label: "Analytics", href: "/dashboard/analytics" }] } }] },
    { id: "SidebarNavigation", title: "SidebarNavigation", group: "Navigation", plays: [{ name: "SidebarNavigationSimple", component: C.SidebarNavigationSimple, doc: APP + "app-navigation/sidebar-navigation/sidebar-simple.tsx#SidebarNavigationSimple", wrap: "h-[40rem] w-full justify-start", args: { activeUrl: "/projects", isBorderHidden: false, isAccountCardVisible: false, items: navItems.map(({ items: _sub, ...item }) => item), footerItems: navFooter } }] },
    { id: "SidebarSlim", title: "SidebarSlim", group: "Navigation", plays: [{ name: "SidebarNavigationSlim", component: C.SidebarNavigationSlim, doc: APP + "app-navigation/sidebar-navigation/sidebar-slim.tsx#SidebarNavigationSlim", wrap: "h-[40rem] w-full justify-start", args: { activeUrl: "/projects", isBorderHidden: false, items: navItems, footerItems: navFooter } }] },
    { id: "SidebarDualTier", title: "SidebarDualTier", group: "Navigation", plays: [] },
    { id: "SidebarSectionDividers", title: "SidebarSectionDividers", group: "Navigation", plays: [] },
    { id: "SidebarSubheadings", title: "SidebarSubheadings", group: "Navigation", plays: [] },
    { id: "AccountMenus", title: "Account menus", group: "Navigation", plays: [] },

    /* Templates */
    { id: "DashboardTemplate", title: "Dashboard", group: "Templates", plays: [] },
    { id: "DataTableTemplate", title: "Data table page", group: "Templates", plays: [] },
    { id: "ListDetailTemplate", title: "List and detail", group: "Templates", plays: [] },
    { id: "IssueDetailTemplate", title: "Issue detail", group: "Templates", plays: [] },
    { id: "FormTemplate", title: "Form page", group: "Templates", plays: [] },
    { id: "SettingsTemplate", title: "Settings page", group: "Templates", plays: [] },
    { id: "SignInTemplate", title: "Sign in", group: "Templates", plays: [] },
    { id: "SignUpTemplate", title: "Sign up", group: "Templates", plays: [] },
    { id: "OnboardingTemplate", title: "Onboarding", group: "Templates", plays: [] },
    { id: "PageStatesTemplate", title: "Page states", group: "Templates", plays: [] },
];
