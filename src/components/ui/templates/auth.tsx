import type { ReactNode } from "react";
import { Mail } from "@/components/ui/icons";
import { Button } from "@/components/ui/base/buttons/button";
import { SocialButton } from "@/components/ui/base/buttons/social-button";
import { Checkbox } from "@/components/ui/base/checkbox/checkbox";
import { Input } from "@/components/ui/base/input/input";
import { Divider } from "@/components/ui/compass/divider";
import { CompassLogo } from "@/components/ui/foundations/logo/compass-logo";

const AuthLayout = ({ title, description, children, footer }: { title: string; description: string; children: ReactNode; footer: ReactNode }) => (
    <div className="flex min-h-dvh flex-col items-center bg-primary px-4 py-12 sm:justify-center">
        <div className="flex w-full max-w-90 flex-col gap-8">
            <div className="flex flex-col items-center gap-6 text-center">
                <CompassLogo className="h-8" />
                <div>
                    <h1 className="text-display-xs font-semibold text-primary">{title}</h1>
                    <p className="mt-2 text-md text-tertiary">{description}</p>
                </div>
            </div>
            {children}
            <p className="text-center text-sm text-tertiary">{footer}</p>
        </div>
    </div>
);

/** Sign in: email + password, remember me, forgot password, single sign-on. */
export const SignInTemplate = () => (
    <AuthLayout title="Sign in to Compass" description="Welcome back. Enter your details." footer={<>Don't have an account? <Button variant="link" size="sm" href="#">Sign up</Button></>}>
        <form className="flex flex-col gap-5" onSubmit={(e) => e.preventDefault()}>
            <Input isRequired label="Email" type="email" icon={Mail} placeholder="you@company.com" autoComplete="email" />
            <Input isRequired label="Password" type="password" placeholder="••••••••" autoComplete="current-password" />
            <div className="flex items-center justify-between">
                <Checkbox label="Remember me for 30 days" />
                <Button variant="link" size="sm" href="#">Forgot password</Button>
            </div>
            <Button type="submit" size="lg">Sign in</Button>
            <Divider label="or" />
            <SocialButton social="google" variant="color">Continue with Google</SocialButton>
            <Button variant="secondary" size="lg">Sign in with SSO</Button>
        </form>
    </AuthLayout>
);

/** Sign up: name, work email, password with its rule shown up front, terms. */
export const SignUpTemplate = () => (
    <AuthLayout title="Create your account" description="Start your 14-day trial. No card needed." footer={<>Already have an account? <Button variant="link" size="sm" href="#">Sign in</Button></>}>
        <form className="flex flex-col gap-5" onSubmit={(e) => e.preventDefault()}>
            <Input isRequired label="Full name" placeholder="Dana Whitfield" autoComplete="name" />
            <Input isRequired label="Work email" type="email" icon={Mail} placeholder="you@company.com" autoComplete="email" />
            <Input isRequired label="Password" type="password" placeholder="Create a password" hint="At least 8 characters, with a number." autoComplete="new-password" />
            <Checkbox label="I agree to the Terms and Privacy Policy" />
            <Button type="submit" size="lg">Create account</Button>
            <Divider label="or" />
            <SocialButton social="google" variant="color">Sign up with Google</SocialButton>
        </form>
    </AuthLayout>
);
