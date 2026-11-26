import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, byRank } from "./db";
import type { Issue, IssuePatch } from "./db";

export const usersQuery = queryOptions({ queryKey: ["users"], queryFn: api.listUsers, staleTime: 5 * 60_000 });
export const projectQuery = (projectKey: string) => queryOptions({ queryKey: ["projects", projectKey], queryFn: () => api.getProject(projectKey) });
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
