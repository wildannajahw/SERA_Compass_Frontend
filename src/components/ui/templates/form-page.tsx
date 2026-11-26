import { Calendar } from "@/components/ui/icons";
import { Button } from "@/components/ui/base/buttons/button";
import { FormField, HookForm } from "@/components/ui/base/form/hook-form";
import { Input } from "@/components/ui/base/input/input";
import { RadioButton, RadioGroup } from "@/components/ui/base/radio-buttons/radio-buttons";
import { TextArea } from "@/components/ui/base/textarea/textarea";
import { Alert } from "@/components/ui/compass/alert";
import { PageHeader } from "@/components/ui/compass/page-header";
import { toast } from "@/components/ui/compass/toast";
import { useForm } from "react-hook-form";
import { AppShell } from "./app-shell";
import { SettingsSection } from "./settings-page";

type ProjectForm = { name: string; slug: string; description: string; visibility: string; due: string };

/** A create/edit form: sections, validation on blur and submit, an error summary, one primary action. */
export const FormTemplate = ({ showErrors = true }: { showErrors?: boolean }) => {
    const form = useForm<ProjectForm>({ mode: "onTouched", defaultValues: { name: "", slug: "atlas redesign", description: "", visibility: "team", due: "" } });
    const errors = Object.values(form.formState.errors);
    if (showErrors && !form.formState.isSubmitted && errors.length === 0) {
        queueMicrotask(() => form.trigger(["name", "slug"]));
    }
    return (
        <AppShell activeUrl="/projects">
            <PageHeader title="New project" breadcrumbs={[{ label: "Projects", href: "#" }, { label: "New project" }]} />
            <HookForm form={form} className="flex flex-col" onSubmit={form.handleSubmit(() => toast.success("Project created"))}>
                {errors.length > 0 && (
                    <Alert color="error" variant="subtle" title={`Fix ${errors.length} ${errors.length === 1 ? "field" : "fields"} to continue`}>
                        <ul className="list-disc pl-5">{errors.map((e, i) => <li key={i}>{e?.message as string}</li>)}</ul>
                    </Alert>
                )}
                <SettingsSection title="Basics" description="You can change these later.">
                    <FormField name="name" control={form.control} rules={{ required: "Enter a project name." }}>
                        {({ field, fieldState }) => <Input isRequired label="Project name" placeholder="Atlas redesign" value={field.value} onChange={field.onChange} onBlur={field.onBlur} isInvalid={!!fieldState.error} hint={fieldState.error?.message} />}
                    </FormField>
                    <FormField name="slug" control={form.control} rules={{ pattern: { value: /^[a-z0-9-]+$/, message: "Use lowercase letters, numbers and dashes in the URL." } }}>
                        {({ field, fieldState }) => <Input label="URL" placeholder="atlas-redesign" value={field.value} onChange={field.onChange} onBlur={field.onBlur} isInvalid={!!fieldState.error} hint={fieldState.error?.message ?? "compass.app/projects/…"} />}
                    </FormField>
                    <FormField name="description" control={form.control}>
                        {({ field }) => <TextArea label="Description" placeholder="What is this project for?" rows={3} value={field.value} onChange={field.onChange} hint="Optional." />}
                    </FormField>
                </SettingsSection>
                <SettingsSection title="Access" description="Who can see this project.">
                    <FormField name="visibility" control={form.control}>
                        {({ field }) => (
                            <RadioGroup aria-label="Visibility" value={field.value} onChange={field.onChange}>
                                <RadioButton value="private" label="Private" hint="Only people you invite." />
                                <RadioButton value="team" label="Team" hint="Everyone in Product." />
                                <RadioButton value="workspace" label="Workspace" hint="Everyone at the company." />
                            </RadioGroup>
                        )}
                    </FormField>
                    <Input label="Due date" placeholder="DD MMM YYYY" icon={Calendar} hint="Optional." />
                </SettingsSection>
                <div className="flex justify-end gap-3 border-t border-secondary pt-6">
                    <Button variant="secondary">Cancel</Button>
                    <Button type="submit">Create project</Button>
                </div>
            </HookForm>
        </AppShell>
    );
};
