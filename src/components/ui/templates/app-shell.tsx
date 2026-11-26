import type { ReactNode } from "react";
import { CircleDollarSign, Download, Plus, Receipt, Users } from "@/components/ui/icons";
import { SidebarNavigationSimple } from "@/components/ui/application/app-navigation/sidebar-navigation/sidebar-simple";
import { ChartArea } from "@/components/ui/application/charts/compass-charts";
import { Table, TableCard } from "@/components/ui/application/table/table";
import { BadgeWithDot } from "@/components/ui/base/badges/badges";
import { Button } from "@/components/ui/base/buttons/button";
import { Card } from "@/components/ui/compass/card";
import { PageHeader } from "@/components/ui/compass/page-header";
import { StatCard } from "@/components/ui/compass/stat-card";
import { invoices, navFooter, navItems, statusColor, trend } from "./sample-data";

/** The Compass app frame: sidebar on the left, scrolling content on the right. Put any page inside. */
export const AppShell = ({ activeUrl = "/", children }: { activeUrl?: string; children: ReactNode }) => (
    <div className="flex min-h-dvh flex-col bg-primary lg:flex-row">
        <SidebarNavigationSimple activeUrl={activeUrl} items={navItems} footerItems={navFooter} />
        <main className="min-w-0 flex-1 bg-primary">
            <div className="mx-auto flex max-w-container flex-col gap-8 px-4 py-8 md:px-8">{children}</div>
        </main>
    </div>
);

/** Dashboard: page header, KPI row, trend chart, recent records. */
export const DashboardTemplate = () => (
    <AppShell activeUrl="/">
        <PageHeader
            title="Welcome back, Dana"
            description="Here's how your workspace is doing this month."
            actions={
                <>
                    <Button variant="secondary" iconLeading={Download}>Export</Button>
                    <Button iconLeading={Plus}>New invoice</Button>
                </>
            }
        />
        <div className="grid gap-5 md:grid-cols-3">
            <StatCard label="Revenue" icon={CircleDollarSign} value="$27,300" change={{ value: "11%", direction: "up" }} period="vs last month" sparkline={[18, 19, 22, 21, 25, 27]} />
            <StatCard label="Active customers" icon={Users} value="1,284" change={{ value: "4%", direction: "up" }} period="vs last month" sparkline={[11, 11.5, 12, 12.2, 12.6, 12.8]} />
            <StatCard label="Overdue invoices" icon={Receipt} value="7" change={{ value: "2", direction: "up", upIsGood: false }} period="vs last month" sparkline={[3, 4, 4, 5, 5, 7]} />
        </div>
        <Card.Root>
            <Card.Header title="Revenue and expenses" description="Last 6 months" />
            <Card.Content>
                <ChartArea data={trend} xKey="month" height={240} valueFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} series={[{ key: "revenue", label: "Revenue" }, { key: "expenses", label: "Expenses" }]} />
            </Card.Content>
        </Card.Root>
        <TableCard.Root>
            <TableCard.Header title="Recent invoices" badge={`${invoices.length} this month`} />
            <Table aria-label="Recent invoices">
                <Table.Header>
                    <Table.Head id="id" label="Invoice" isRowHeader />
                    <Table.Head id="customer" label="Customer" />
                    <Table.Head id="status" label="Status" />
                    <Table.Head id="amount" label="Amount" />
                </Table.Header>
                <Table.Body items={invoices}>
                    {(row) => (
                        <Table.Row id={row.id}>
                            <Table.Cell className="font-medium text-primary">{row.id}</Table.Cell>
                            <Table.Cell>{row.customer}</Table.Cell>
                            <Table.Cell><BadgeWithDot variant="pill" size="sm" color={statusColor[row.status]}>{row.status}</BadgeWithDot></Table.Cell>
                            <Table.Cell className="tabular-nums">{row.amount}</Table.Cell>
                        </Table.Row>
                    )}
                </Table.Body>
            </Table>
        </TableCard.Root>
    </AppShell>
);
