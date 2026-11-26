import type { ReactNode } from "react";
import { Mail } from "@/components/ui/icons";
import { Tabs } from "@/components/ui/application/tabs/tabs";
import { Avatar } from "@/components/ui/base/avatar/avatar";
import { Button } from "@/components/ui/base/buttons/button";
import { Input } from "@/components/ui/base/input/input";
import { Select } from "@/components/ui/base/select/select";
import { TextArea } from "@/components/ui/base/textarea/textarea";
import { Toggle } from "@/components/ui/base/toggle/toggle";
import { Alert } from "@/components/ui/compass/alert";
import { Divider } from "@/components/ui/compass/divider";
import { PageHeader } from "@/components/ui/compass/page-header";
import { AppShell } from "./app-shell";

/** A settings row: label and help on the left, controls on the right (stacked on mobile). */
export const SettingsSection = ({ title, description, children }: { title: string; description?: string; children: ReactNode }) => (
    <section className="grid gap-4 py-6 lg:grid-cols-[minmax(200px,280px)_minmax(0,512px)] lg:gap-8">
        <div>
            <h2 className="text-sm font-semibold text-secondary">{title}</h2>
            {description && <p className="mt-1 text-sm text-tertiary">{description}</p>}
        </div>
        <div className="flex flex-col gap-5">{children}</div>
    </section>
);

const tabs = [
    { id: "profile", label: "Profile" },
    { id: "workspace", label: "Workspace" },
    { id: "members", label: "Members", badge: 12 },
    { id: "notifications", label: "Notifications" },
    { id: "billing", label: "Billing" },
];

/** Settings: tabs across the top, labelled sections, one Save for the page. */
export const SettingsTemplate = () => (
    <AppShell activeUrl="/settings">
        <PageHeader title="Settings" description="Manage your profile and workspace preferences." isDivided={false}>
            <Tabs defaultSelectedKey="profile">
                <Tabs.List variant="underline" items={tabs} className="w-full">{(t) => <Tabs.Item {...t} />}</Tabs.List>
            </Tabs>
        </PageHeader>
        <form className="flex flex-col" onSubmit={(e) => e.preventDefault()}>
            <Alert color="brand" variant="subtle" title="Your email is not verified yet." actions={<Button variant="link" size="sm">Resend verification email</Button>}>
                Verify it to receive invoices and security alerts.
            </Alert>
            <SettingsSection title="Personal info" description="Shown to your teammates.">
                <div className="grid gap-5 sm:grid-cols-2">
                    <Input label="First name" defaultValue="Dana" />
                    <Input label="Last name" defaultValue="Whitfield" />
                </div>
                <Input label="Email" type="email" icon={Mail} defaultValue="dana@company.com" />
                <div className="flex items-center gap-4">
                    <Avatar size="xl" initials="DW" />
                    <Button variant="secondary" size="sm">Upload photo</Button>
                    <Button variant="tertiary" size="sm">Remove</Button>
                </div>
            </SettingsSection>
            <Divider />
            <SettingsSection title="Preferences">
                <Select label="Time zone" defaultSelectedKey="jkt" items={[{ id: "jkt", label: "Jakarta (GMT+7)" }, { id: "sgp", label: "Singapore (GMT+8)" }, { id: "lon", label: "London (GMT+0)" }]}>
                    {(item) => <Select.Item id={item.id}>{item.label}</Select.Item>}
                </Select>
                <TextArea label="Bio" placeholder="A sentence about your role." rows={3} hint="Up to 200 characters." />
                <Toggle label="Weekly summary email" hint="Every Monday at 9:00." defaultSelected />
            </SettingsSection>
            <Divider />
            <div className="flex justify-end gap-3 pt-6">
                <Button variant="secondary">Cancel</Button>
                <Button type="submit">Save changes</Button>
            </div>
        </form>
    </AppShell>
);
