import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { sessionQuery } from "@/api/queries";
import { SignIn } from "@/features/sign-in";

const search = z.object({
    /** Where to go after signing in. Only a path inside the app, so the link can't send people to another site. */
    redirect: z
        .string()
        .refine((path) => path.startsWith("/") && !path.startsWith("//"))
        .optional()
        .catch(undefined),
});

const LoginPage = () => {
    const { redirect: to } = Route.useSearch();
    const navigate = Route.useNavigate();
    return <SignIn onSignedIn={() => navigate({ href: to ?? "/", replace: true })} />;
};

export const Route = createFileRoute("/login")({
    validateSearch: search,
    beforeLoad: async ({ context, search }) => {
        // Already signed in: skip the form.
        const user = await context.queryClient.ensureQueryData(sessionQuery);
        if (user) throw redirect({ href: search.redirect ?? "/" });
    },
    component: LoginPage,
});
