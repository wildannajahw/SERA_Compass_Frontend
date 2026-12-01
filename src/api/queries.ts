import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { api, byRank } from "./db";
import type { Issue, IssuePatch } from "./db";

/** The signed-in person, or `null`. Only sign-in and sign-out change it, so it never goes stale on its own. */
export const sessionQuery = queryOptions({ queryKey: ["session"], queryFn: api.getSession, staleTime: Infinity });

/** The signed-in person. Use it inside the signed-in part of the app, where the layout route has already checked the session. */
export const useCurrentUser = () => {
    const { data: user } = useSuspenseQuery(sessionQuery);
    if (!user) throw new Error("Nobody is signed in.");
    return user;
};

/** Signs in and stores the session in the cache, so the app's routes see it straight away. */
export const useSignIn = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: api.signIn,
        onSuccess: (user) => queryClient.setQueryData(sessionQuery.queryKey, user),
    });
};

/** Signs out and drops everything cached for the previous person. */
export const useSignOut = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: api.signOut,
        onSuccess: () => {
            // Session first, so the signed-in pages close before their data is dropped.
            queryClient.setQueryData(sessionQuery.queryKey, null);
            queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "session" });
        },
    });
};

export const usersQuery = queryOptions({ queryKey: ["users"], queryFn: api.listUsers, staleTime: 5 * 60_000 });
export const projectsQuery = queryOptions({ queryKey: ["projects"], queryFn: api.listProjects, staleTime: 5 * 60_000 });
export const projectQuery =(projectKey: string) => queryOptions({ queryKey: ["projects", projectKey], queryFn: () => api.getProject(projectKey) });
export const issuesQuery = (projectKey: string) => queryOptions({ queryKey: ["projects", projectKey, "issues"], queryFn: () => api.listIssues(projectKey) });

/**
 * Changes an issue. Every view reads the project's one list of issues, so the change is written there first
 * (the card moves or the field updates straight away), then saved. If saving fails the list is put back.
 */
export const useUpdateIssue = (projectKey: string) => {
    const queryClient = useQueryClient();
    const { queryKey } = issuesQuery(projectKey);
    const mutation = useMutation({
        mutationFn: ({ key, patch }: { key: string; patch: IssuePatch; previous: Issue[] | undefined }) => api.updateIssue(key, patch),
        onError: (_error, { previous }) => {
            if (previous) queryClient.setQueryData(queryKey, previous);
        },
        // Revalidate once nothing else is being saved, so a refetch can't land in the middle of a run of quick changes.
        onSettled: () => {
            if (queryClient.isMutating({ mutationKey: ["issues", projectKey] }) === 1) return queryClient.invalidateQueries({ queryKey });
        },
        mutationKey: ["issues", projectKey],
    });

    return {
        ...mutation,
        /** Applies the change to the cache now and saves it in the background. */
        update: (key: string, patch: IssuePatch, options?: { onError?: (error: Error) => void }) => {
            // Stop a fetch that is already on its way from overwriting the change.
            void queryClient.cancelQueries({ queryKey });
            const previous = queryClient.getQueryData(queryKey);
            queryClient.setQueryData(queryKey, (current) => current?.map((i) => (i.key === key ? { ...i, ...patch } : i)).sort(byRank));
            mutation.mutate({ key, patch, previous }, { onError: options?.onError });
        },
    };
};
