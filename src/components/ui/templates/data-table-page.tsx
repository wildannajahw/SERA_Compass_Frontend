import { useState } from "react";
import type { Selection } from "react-aria-components";
import { Download, ListFilter, Plus, Search, Trash } from "@/components/ui/icons";
import { PaginationCardMinimal } from "@/components/ui/application/pagination/pagination";
import { Table, TableCard } from "@/components/ui/application/table/table";
import { BadgeWithDot } from "@/components/ui/base/badges/badges";
import { ButtonGroup, ButtonGroupItem } from "@/components/ui/base/button-group/button-group";
import { Button } from "@/components/ui/base/buttons/button";
import { Input } from "@/components/ui/base/input/input";
import { PageHeader } from "@/components/ui/compass/page-header";
import { toast } from "@/components/ui/compass/toast";
import { AppShell } from "./app-shell";
import { invoices, statusColor } from "./sample-data";

/** A data table page: filters on top, bulk actions when rows are selected, pagination underneath. */
export const DataTableTemplate = ({ initialSelection = ["INV-1047", "INV-1046"] }: { initialSelection?: string[] }) => {
    const [selected, setSelected] = useState<Selection>(new Set(initialSelection));
    const count = selected === "all" ? invoices.length : selected.size;
    return (
        <AppShell activeUrl="/billing">
            <PageHeader
                title="Invoices"
                description="Every invoice across your customers."
                actions={
                    <>
                        <Button variant="secondary" iconLeading={Download}>Export CSV</Button>
                        <Button iconLeading={Plus}>New invoice</Button>
                    </>
                }
            />
            <TableCard.Root>
                <div className="flex flex-col gap-3 border-b border-secondary px-4 py-3 md:flex-row md:items-center md:justify-between md:px-6">
                    {count > 0 ? (
                        <div className="flex items-center gap-3">
                            <p className="text-sm font-semibold text-primary">{count} selected</p>
                            <Button size="sm" variant="secondary" iconLeading={Download}>Download</Button>
                            <Button size="sm" variant="secondary" color="error" iconLeading={Trash} onClick={() => toast.success(`${count} invoices deleted`, { action: { label: "Undo", onAction: () => {} } })}>Delete</Button>
                            <Button size="sm" variant="link" color="gray" onClick={() => setSelected(new Set())}>Clear</Button>
                        </div>
                    ) : (
                        <ButtonGroup size="sm" defaultSelectedKeys={["all"]} selectionMode="single">
                            <ButtonGroupItem id="all">All</ButtonGroupItem>
                            <ButtonGroupItem id="due">Due</ButtonGroupItem>
                            <ButtonGroupItem id="overdue">Overdue</ButtonGroupItem>
                        </ButtonGroup>
                    )}
                    <div className="flex gap-3">
                        <Input aria-label="Search invoices" placeholder="Search" icon={Search} size="sm" />
                        <Button size="sm" variant="secondary" iconLeading={ListFilter}>Filters</Button>
                    </div>
                </div>
                <Table aria-label="Invoices" selectionMode="multiple" selectedKeys={selected} onSelectionChange={setSelected}>
                    <Table.Header>
                        <Table.Head id="id" label="Invoice" isRowHeader allowsSorting />
                        <Table.Head id="customer" label="Customer" allowsSorting />
                        <Table.Head id="date" label="Issued" allowsSorting />
                        <Table.Head id="status" label="Status" />
                        <Table.Head id="amount" label="Amount" allowsSorting />
                    </Table.Header>
                    <Table.Body items={invoices}>
                        {(row) => (
                            <Table.Row id={row.id}>
                                <Table.Cell className="font-medium text-primary">{row.id}</Table.Cell>
                                <Table.Cell>
                                    <p className="text-sm font-medium text-primary">{row.customer}</p>
                                    <p className="text-sm text-tertiary">{row.email}</p>
                                </Table.Cell>
                                <Table.Cell className="whitespace-nowrap">{row.date}</Table.Cell>
                                <Table.Cell><BadgeWithDot variant="pill" size="sm" color={statusColor[row.status]}>{row.status}</BadgeWithDot></Table.Cell>
                                <Table.Cell className="tabular-nums">{row.amount}</Table.Cell>
                            </Table.Row>
                        )}
                    </Table.Body>
                </Table>
                <PaginationCardMinimal page={1} total={8} align="right" />
            </TableCard.Root>
        </AppShell>
    );
};
