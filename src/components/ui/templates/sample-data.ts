/* Placeholder data for the Compass page templates. Replace with your own. */
import { ChartColumn, CreditCard, Folder, House, LifeBuoy, Settings, Users } from "@/components/ui/icons";
import type { NavItemType } from "@/components/ui/application/app-navigation/config";

export const navItems: NavItemType[] = [
    { label: "Home", href: "/", icon: House },
    { label: "Projects", href: "/projects", icon: Folder, badge: 8 },
    { label: "Reports", href: "/reports", icon: ChartColumn },
    { label: "Team", href: "/team", icon: Users },
    { label: "Billing", href: "/billing", icon: CreditCard },
];
export const navFooter: NavItemType[] = [
    { label: "Support", href: "/support", icon: LifeBuoy },
    { label: "Settings", href: "/settings", icon: Settings },
];

export type Invoice = { id: string; customer: string; email: string; status: "Paid" | "Due" | "Overdue"; amount: string; date: string };
export const invoices: Invoice[] = [
    { id: "INV-1048", customer: "Northwind Labs", email: "billing@northwind.example", status: "Paid", amount: "$2,480.00", date: "18 Nov 2026" },
    { id: "INV-1047", customer: "Halcyon Studio", email: "ap@halcyon.example", status: "Due", amount: "$640.00", date: "15 Nov 2026" },
    { id: "INV-1046", customer: "Brightline Co.", email: "finance@brightline.example", status: "Overdue", amount: "$12,000.00", date: "02 Nov 2026" },
    { id: "INV-1045", customer: "Juniper Health", email: "accounts@juniper.example", status: "Paid", amount: "$3,150.00", date: "28 Oct 2026" },
    { id: "INV-1044", customer: "Atlas Freight", email: "pay@atlas.example", status: "Paid", amount: "$980.00", date: "21 Oct 2026" },
];
export const statusColor = { Paid: "success", Due: "warning", Overdue: "error" } as const;

export const trend = [
    { month: "Jun", revenue: 18200, expenses: 12100 },
    { month: "Jul", revenue: 19400, expenses: 12800 },
    { month: "Aug", revenue: 21900, expenses: 13300 },
    { month: "Sep", revenue: 21100, expenses: 13900 },
    { month: "Oct", revenue: 24600, expenses: 14200 },
    { month: "Nov", revenue: 27300, expenses: 14800 },
];

export const people = [
    { id: "dw", name: "Dana Whitfield", email: "dana@company.com", role: "Owner", initials: "DW" },
    { id: "rm", name: "Ravi Menon", email: "ravi@company.com", role: "Admin", initials: "RM" },
    { id: "lo", name: "Lea Okafor", email: "lea@company.com", role: "Member", initials: "LO" },
    { id: "tr", name: "Tomás Reyes", email: "tomas@company.com", role: "Member", initials: "TR" },
    { id: "mt", name: "Mei Tanaka", email: "mei@company.com", role: "Viewer", initials: "MT" },
];

export const issue = {
    reference: "CMP-147",
    type: "bug" as const,
    title: "Refund email shows the wrong currency",
    status: "doing",
    priority: "high",
    assigneeId: "rm",
    reporterId: "dw",
    points: "3",
    labels: ["Billing", "Customer reported"],
    created: "18 Nov 2026",
    updated: "2 hours ago",
    description:
        '<h2>What happens</h2><p>Refunds issued in <strong>EUR</strong> are emailed with a <em>USD</em> amount. The amount is right; only the symbol is wrong.</p><h2>Steps</h2><ol><li><p>Open an invoice paid in EUR</p></li><li><p>Issue a partial refund</p></li><li><p>Read the email the customer gets</p></li></ol><ul data-type="taskList"><li data-type="taskItem" data-checked="true"><label><input type="checkbox" checked><span></span></label><div><p>Reproduce on staging</p></div></li><li data-type="taskItem" data-checked="false"><label><input type="checkbox"><span></span></label><div><p>Fix the email template</p></div></li></ul>',
};
export const issueStatuses = [
    { id: "todo", label: "To do" },
    { id: "doing", label: "In progress" },
    { id: "review", label: "In review" },
    { id: "done", label: "Done" },
];
export const issuePriorities = [
    { id: "highest", label: "Highest" },
    { id: "high", label: "High" },
    { id: "medium", label: "Medium" },
    { id: "low", label: "Low" },
    { id: "lowest", label: "Lowest" },
];
export const issueSubtasks = [
    { reference: "CMP-152", title: "Use the invoice currency in the refund email", priority: "high" as const, assigneeId: "rm", status: { label: "In progress", color: "brand" as const } },
    { reference: "CMP-153", title: "Add a test for partial refunds in EUR and GBP", priority: "medium" as const, assigneeId: "lo", status: { label: "To do", color: "gray" as const } },
];
export const issueComments = [
    { id: "c2", authorId: "lo", timestamp: "2 hours ago", html: '<p><span data-type="mention" data-id="rm" data-label="Ravi Menon">@Ravi Menon</span> the template reads the workspace currency, not the invoice currency. I can pair on it tomorrow.</p>' },
    { id: "c1", authorId: "dw", timestamp: "Yesterday, 16:20", html: "<p>Brightline reported this on three invoices. Marking it <strong>high</strong>.</p>" },
];
