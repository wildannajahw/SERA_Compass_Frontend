import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Columns3, Info, Lock, Mail, MessageSquare } from "@/components/ui/icons";
import { Alert, Avatar, Button, Checkbox, CompassLogo, CompassLogoMinimal, Form, Input, IssueCard, ProgressBarBase, toast } from "@/components/ui";
import type { IssueCardProps } from "@/components/ui";
import { DEMO_PASSWORD, DEMO_USER, SignInError } from "@/api/db";
import { useSignIn } from "@/api/queries";

/** The sign-in screen: a product picture on wide screens, and the form in a card. */
export const SignIn = ({ onSignedIn }: { onSignedIn: () => void }) => (
    <div className="relative isolate min-h-dvh overflow-hidden bg-primary">
        {/* Flat angled shapes behind everything. */}
        <div aria-hidden className="absolute inset-0 -z-10 bg-brand-50 [clip-path:polygon(58%_0,100%_0,100%_100%,52%_100%)] max-lg:[clip-path:polygon(45%_0,100%_0,100%_45%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-brand-100 [clip-path:polygon(82%_0,100%_0,100%_100%,66%_100%)] max-lg:[clip-path:polygon(78%_0,100%_0,100%_24%)]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-brand-50 [clip-path:polygon(0_82%,22%_100%,0_100%)] max-lg:hidden" />

        <div className="mx-auto flex min-h-dvh max-w-360 flex-col gap-8 px-4 py-8 md:px-8 lg:flex-row lg:items-center lg:gap-12 lg:px-16 lg:py-10 [@media(max-height:56.25rem)]:lg:py-8">
            <div className="flex min-w-0 flex-col gap-7 lg:flex-[999_1_640px]">
                <CompassLogo className="h-8 self-start lg:h-10 [@media(max-height:56.25rem)]:lg:h-8" />
                <Showcase />
            </div>
            <div className="flex min-w-0 justify-center lg:flex-[1_1_440px]">
                <SignInForm onSignedIn={onSignedIn} />
            </div>
        </div>
    </div>
);

const SignInForm = ({ onSignedIn }: { onSignedIn: () => void }) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(false);
    const passwordRef = useRef<HTMLInputElement>(null);
    const signIn = useSignIn();

    const submit = (credentials: { email: string; password: string }) =>
        signIn.mutate(
            { ...credentials, remember },
            {
                onSuccess: onSignedIn,
                onError: () => {
                    // Keep the email, clear the password and put the cursor back in it.
                    setPassword("");
                    passwordRef.current?.focus();
                },
            },
        );

    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        submit({ email, password });
    };

    const error = signIn.error;

    return (
        <Form
            onSubmit={onSubmit}
            className="flex w-full max-w-130 flex-col gap-5 rounded-3xl bg-primary p-6 shadow-xl ring-1 ring-secondary sm:p-12"
        >
            <div className="flex flex-col gap-2.5 pb-2 text-center">
                <h1 className="text-display-xs font-bold tracking-tight whitespace-nowrap text-primary sm:max-lg:text-display-sm xl:text-display-sm">Welcome to Compass</h1>
                <p className="text-md text-tertiary">Sign in to your workspace to plan, track and ship your team's work.</p>
            </div>

            {error && (
                <Alert color="error" variant="subtle" title={error instanceof SignInError ? "Email or password is incorrect" : "Couldn't sign in"}>
                    {error instanceof SignInError ? "Check them and try again." : "Something went wrong on our side. Try again."}
                </Alert>
            )}

            <Input
                label="Email"
                type="email"
                name="email"
                icon={Mail}
                size="lg"
                placeholder="you@company.com"
                autoComplete="email"
                autoFocus
                isRequired
                isRequiredIndicatorHidden
                value={email}
                onChange={setEmail}
            />
            <Input
                ref={passwordRef}
                label="Password"
                type="password"
                name="password"
                icon={Lock}
                size="lg"
                placeholder="Enter your password"
                autoComplete="current-password"
                isRequired
                isRequiredIndicatorHidden
                value={password}
                onChange={setPassword}
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <Checkbox label="Remember me for 30 days" isSelected={remember} onChange={setRemember} />
                <Button
                    variant="link"
                    size="sm"
                    onPress={() => toast.info("Password reset isn't available yet", { description: "Ask your workspace admin to reset it for you." })}
                >
                    Forgot password
                </Button>
            </div>

            <Button type="submit" size="xl" isLoading={signIn.isPending} isTextVisibleWhileLoading>
                {signIn.isPending ? "Signing in" : "Sign in"}
            </Button>

            <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-primary bg-secondary px-3.5 py-3 text-sm text-tertiary">
                <Info className="size-4.5 shrink-0 text-fg-quaternary" aria-hidden="true" />
                <p>
                    Trying it out?{" "}
                    <Button variant="link" size="sm" className="inline" onPress={() => submit({ email: DEMO_USER.email, password: DEMO_PASSWORD })}>
                        Sign in as {DEMO_USER.name}
                    </Button>
                </p>
            </div>

            <p className="pt-1 text-center text-sm text-tertiary">Need access? Ask your workspace admin for an invite.</p>
        </Form>
    );
};

/** Sample cards for the picture. They are not the workspace's data: nobody is signed in yet. */
const COLUMNS: { title: string; tone: string; cards: IssueCardProps[] }[] = [
    {
        title: "To do",
        tone: "bg-secondary",
        cards: [
            { reference: "CMP-147", title: "Refund email shows the wrong currency", type: "bug", assignee: { name: "Ravi Menon", isColorful: true } },
            { reference: "CMP-142", title: "Add bulk actions to the invoice table", type: "story", assignee: { name: "Lea Okafor", isColorful: true } },
        ],
    },
    {
        title: "In progress",
        tone: "bg-brand-50",
        cards: [
            { reference: "CMP-138", title: "Role editor for workspace admins", type: "story", assignee: { name: "Dana Whitfield", isColorful: true } },
            { reference: "CMP-140", title: "Speed up the customers list", type: "task", assignee: { name: "Mei Tanaka", isColorful: true } },
        ],
    },
    {
        title: "Done",
        tone: "bg-success-50",
        cards: [{ reference: "CMP-131", title: "Dark mode for charts", type: "task", assignee: { name: "Lea Okafor", isColorful: true } }],
    },
];

/** The headline and a picture of a board. Decoration only, so it is hidden from screen readers and from small screens. */
const Showcase = () => (
    <div className="flex flex-col gap-7 max-lg:hidden [@media(max-height:56.25rem)]:gap-5">
        <div className="flex max-w-155 flex-col gap-4 pl-1 [@media(max-height:56.25rem)]:gap-3">
            <h2 className="text-display-lg font-bold tracking-tight text-primary [@media(max-height:56.25rem)]:text-display-md">
                Issue tracking your{" "}
                <span className="relative whitespace-nowrap text-brand-secondary">
                    whole team
                    <svg aria-hidden viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-2.5 left-0 h-3.5 w-full text-brand-200" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
                        <path d="M4 14C70 6 170 3 296 9" />
                    </svg>
                </span>{" "}
                can follow
            </h2>
            <p className="text-xl text-tertiary [@media(max-height:56.25rem)]:text-lg">Plan the work, see who has it, and move it to done. Boards, issues and comments in one place.</p>
        </div>

        <div aria-hidden className="relative max-w-195 pt-7 pr-10 pb-14">
            <Accents />

            <div className="absolute top-0 right-16 z-10 flex -space-x-2.5">
                {["Dana Whitfield", "Ravi Menon", "Lea Okafor"].map((name) => (
                    <Avatar key={name} size="md" alt={name} initials={name.split(" ").map((part) => part[0]).join("")} isColorful isBordered />
                ))}
                <Avatar size="md" alt="2 more people" initials="+2" isBordered />
            </div>

            <div className="flex overflow-hidden rounded-2xl bg-primary shadow-2xl ring-1 ring-secondary">
                <div className="flex w-42 shrink-0 flex-col gap-1 bg-brand-section px-3 py-4.5">
                    <div className="flex items-center gap-2 px-2 pb-3.5">
                        <CompassLogoMinimal className="size-6 rounded-md bg-primary p-0.5" />
                        <span className="text-md font-semibold text-primary_on-brand">Compass</span>
                    </div>
                    <div className="flex items-center gap-2.5 rounded-lg bg-brand-section_subtle p-2 text-sm font-medium text-primary_on-brand">
                        <Columns3 className="size-4" />
                        Board
                    </div>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-3.5 px-5 pt-4.5 pb-5">
                    <div className="flex flex-col gap-0.5">
                        <span className="text-xs text-quaternary">Projects / Compass app</span>
                        <span className="text-lg font-semibold text-primary">Board</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                        {COLUMNS.map((column) => (
                            <div key={column.title} className={`flex flex-col gap-2 rounded-xl p-2.5 ${column.tone}`}>
                                <div className="text-xs font-semibold text-secondary">
                                    {column.title} <span className="font-medium text-quaternary">{column.cards.length}</span>
                                </div>
                                {column.cards.map((card, index) => (
                                    // Short screens show one card a column, so the whole picture stays in view.
                                    <IssueCard key={card.reference} size="sm" className={index > 0 ? "[@media(max-height:56.25rem)]:hidden" : undefined} {...card} />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="absolute right-0 bottom-0 z-10 flex w-75 flex-col gap-3 rounded-2xl bg-primary px-4.5 py-4 shadow-xl ring-1 ring-secondary">
                <div className="flex items-baseline justify-between">
                    <span className="text-md font-semibold text-primary">Compass app</span>
                    <span className="text-xs text-tertiary">7 issues</span>
                </div>
                <div className="flex items-center gap-2.5">
                    <ProgressBarBase value={14} className="flex-1" />
                    <span className="text-xs font-semibold text-primary tabular-nums">14%</span>
                </div>
                <div className="flex gap-3.5 text-xs text-tertiary">
                    <span>3 to do</span>
                    <span>3 in progress</span>
                    <span>1 done</span>
                </div>
            </div>

            <div className="absolute bottom-2 left-6 z-10 flex items-center gap-2.5 rounded-xl bg-primary px-4 py-3 shadow-lg ring-1 ring-secondary">
                <MessageSquare className="size-5.5 text-fg-brand-secondary" />
                <span className="text-sm leading-tight font-medium text-primary">
                    Comment, assign and
                    <br />
                    keep work moving
                </span>
            </div>
        </div>
    </div>
);

/** The hand-drawn arrow, the burst by the avatars and a sparkle. */
const Accents = () => (
    <>
        <svg viewBox="0 0 40 40" className="absolute -top-6.5 right-5.5 z-10 size-10 text-fg-brand-secondary" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <path d="M8 4v10M22 12l-7 8M34 22H24" />
        </svg>
        <svg viewBox="0 0 24 24" className="absolute -top-4.5 left-[44%] z-10 size-5.5 text-brand-200" fill="currentColor">
            <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" />
        </svg>
        <svg viewBox="0 0 210 70" className="absolute bottom-1.5 left-66 z-10 h-17.5 w-52.5 text-fg-brand-secondary" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 58C60 66 130 56 196 14" />
            <path d="M180 12l17 1-4 17" />
        </svg>
    </>
);
