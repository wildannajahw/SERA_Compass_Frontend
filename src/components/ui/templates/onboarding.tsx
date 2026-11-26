import { useState } from "react";
import { Users } from "@/components/ui/icons";
import { Button } from "@/components/ui/base/buttons/button";
import { InputTags } from "@/components/ui/base/input/input-tags";
import { Input } from "@/components/ui/base/input/input";
import { Select } from "@/components/ui/base/select/select";
import { Card } from "@/components/ui/compass/card";
import { Stepper } from "@/components/ui/compass/stepper";
import { CompassLogo } from "@/components/ui/foundations/logo/compass-logo";

const steps = [
    { title: "Your workspace", description: "Name and size" },
    { title: "Invite your team", description: "Optional" },
    { title: "Connect data", description: "Optional" },
];

/** Onboarding: a short stepper, one focused task per step, a way to skip optional steps. */
export const OnboardingTemplate = ({ startAt = 1 }: { startAt?: number }) => {
    const [step, setStep] = useState(startAt);
    return (
        <div className="flex min-h-dvh flex-col items-center gap-10 bg-secondary px-4 py-12">
            <CompassLogo className="h-8" />
            <Stepper steps={steps} current={step} className="max-w-2xl" />
            <Card.Root className="w-full max-w-xl">
                {step === 0 && (
                    <>
                        <Card.Header title="Set up your workspace" description="This is where your team's projects live." />
                        <Card.Content className="flex flex-col gap-5">
                            <Input isRequired label="Workspace name" placeholder="Acme Inc." />
                            <Select label="Team size" placeholder="Choose a size" items={[{ id: "1", label: "Just me" }, { id: "10", label: "2–10" }, { id: "50", label: "11–50" }, { id: "51", label: "51+" }]}>
                                {(i) => <Select.Item id={i.id}>{i.label}</Select.Item>}
                            </Select>
                        </Card.Content>
                    </>
                )}
                {step === 1 && (
                    <>
                        <Card.Header title="Invite your team" description="Compass works best together. You can invite people later too." />
                        <Card.Content className="flex flex-col gap-5">
                            <InputTags label="Email addresses" placeholder="name@company.com, press Enter" defaultValue={["ravi@company.com", "lea@company.com"]} />
                            <p className="flex items-center gap-2 text-sm text-tertiary"><Users className="size-4" aria-hidden="true" /> Invites expire after 7 days.</p>
                        </Card.Content>
                    </>
                )}
                {step === 2 && (
                    <>
                        <Card.Header title="Connect your data" description="Bring in records from the tools you already use." />
                        <Card.Content><p className="text-sm text-tertiary">Choose a source to import from, or skip and add data later.</p></Card.Content>
                    </>
                )}
                <Card.Footer className="justify-between">
                    <Button variant="tertiary" isDisabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>Back</Button>
                    <div className="flex gap-3">
                        {step > 0 && <Button variant="secondary" onClick={() => setStep((s) => Math.min(2, s + 1))}>Skip</Button>}
                        <Button onClick={() => setStep((s) => Math.min(2, s + 1))}>{step === 2 ? "Finish" : "Continue"}</Button>
                    </div>
                </Card.Footer>
            </Card.Root>
        </div>
    );
};
