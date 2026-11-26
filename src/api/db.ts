// A stand-in for the server: data in memory, saved to localStorage, behind async functions with a short delay.
// Replace the functions in this file with real requests; nothing else in the app reads the store directly.
import { generateKeyBetween, generateNKeysBetween } from "fractional-indexing";

export type IssueStatus = "todo" | "doing" | "review" | "done";
export type IssueType = "task" | "bug" | "story" | "epic" | "subtask";
export type IssuePriority = "highest" | "high" | "medium" | "low" | "lowest";

export interface User {
    id: string;
    name: string;
    email: string;
}

export interface Project {
    key: string;
    name: string;
}

export interface Issue {
    /** The identifier people see, e.g. "CMP-147". */
    key: string;
    projectKey: string;
    title: string;
    /** HTML from RichTextEditor. */
    description: string;
    type: IssueType;
    priority: IssuePriority;
    status: IssueStatus;
    /** Order within its column: a fractional index, compared as a plain string. A move changes only this and `status`. */
    rank: string;
    assigneeId: string | null;
    reporterId: string;
    labels: string[];
    points: number | null;
}

export type IssuePatch = Partial<Pick<Issue, "title" | "description" | "priority" | "status" | "rank" | "assigneeId" | "points">>;

export const STATUSES: { id: IssueStatus; title: string }[] = [
    { id: "todo", title: "To do" },
    { id: "doing", title: "In progress" },
    { id: "review", title: "In review" },
    { id: "done", title: "Done" },
];

/** The person using the app. Comes from the session once there is sign-in. */
export const CURRENT_USER_ID = "dana";

const users: User[] = [
    { id: "dana", name: "Dana Whitfield", email: "dana@company.com" },
    { id: "ravi", name: "Ravi Menon", email: "ravi@company.com" },
    { id: "lea", name: "Lea Okafor", email: "lea@company.com" },
    { id: "mei", name: "Mei Tanaka", email: "mei@company.com" },
    { id: "tomas", name: "Tomás Reyes", email: "tomas@company.com" },
];

const projects: Project[] = [{ key: "CMP", name: "Compass app" }];

const seed = (): Issue[] => {
    const rows: Omit<Issue, "rank" | "projectKey" | "reporterId" | "description">[] = [
        { key: "CMP-142", title: "Add bulk actions to the invoice table", type: "story", priority: "high", status: "todo", assigneeId: "lea", labels: ["Invoices"], points: 5 },
        { key: "CMP-147", title: "Refund email shows the wrong currency", type: "bug", priority: "highest", status: "todo", assigneeId: "ravi", labels: ["Billing"], points: 3 },
        { key: "CMP-151", title: "Write the import guide", type: "task", priority: "low", status: "todo", assigneeId: null, labels: ["Docs"], points: 2 },
        { key: "CMP-138", title: "Role editor for workspace admins", type: "story", priority: "medium", status: "doing", assigneeId: "dana", labels: ["Permissions"], points: 8 },
        { key: "CMP-140", title: "Speed up the customers list", type: "task", priority: "medium", status: "doing", assigneeId: "mei", labels: ["Performance"], points: 3 },
        { key: "CMP-144", title: "Audit log export", type: "story", priority: "low", status: "review", assigneeId: "tomas", labels: ["Compliance"], points: 5 },
        { key: "CMP-131", title: "Dark mode for charts", type: "task", priority: "low", status: "done", assigneeId: "lea", labels: ["Charts"], points: 2 },
    ];
    const ranks = generateNKeysBetween(null, null, rows.length);
    return rows.map((row, i) => ({
        ...row,
        projectKey: "CMP",
        reporterId: "dana",
        rank: ranks[i],
        description: row.key === "CMP-147" ? "<h2>What happens</h2><p>Refunds issued in <strong>EUR</strong> are emailed with a <em>USD</em> amount. The amount is right; only the symbol is wrong.</p>" : "",
    }));
};

const STORE = "compass.issues.v1";
const load = (): Issue[] => {
    try {
        const saved = localStorage.getItem(STORE);
        if (saved) return JSON.parse(saved) as Issue[];
    } catch {
        // Unreadable or blocked storage: start from the seed.
    }
    return seed();
};
let issues = load();
const save = () => {
    try {
        localStorage.setItem(STORE, JSON.stringify(issues));
    } catch {
        // Storage is a convenience here; the app works without it.
    }
};

const delay = <T>(value: T, ms = 150) => new Promise<T>((resolve) => setTimeout(() => resolve(structuredClone(value)), ms));

/** Fractional indexes sort by code unit, not by locale. */
export const byRank = (a: Issue, b: Issue) => (a.rank < b.rank ? -1 : a.rank > b.rank ? 1 : 0);

/** A rank between two neighbours in a column; either side can be missing at the ends. */
export const rankBetween = (previous: Issue | undefined, next: Issue | undefined) => generateKeyBetween(previous?.rank ?? null, next?.rank ?? null);

export const api = {
    listUsers: () => delay(users),
    getProject: async (key: string) => {
        const project = projects.find((p) => p.key === key);
        if (!project) throw new Error(`There is no project "${key}".`);
        return delay(project);
    },
    listIssues: (projectKey: string) => delay(issues.filter((i) => i.projectKey === projectKey).sort(byRank)),
    getIssue: async (key: string) => {
        const issue = issues.find((i) => i.key === key);
        if (!issue) throw new Error(`There is no issue "${key}".`);
        return delay(issue);
    },
    updateIssue: async (key: string, patch: IssuePatch) => {
        const issue = issues.find((i) => i.key === key);
        if (!issue) throw new Error(`There is no issue "${key}".`);
        issues = issues.map((i) => (i.key === key ? { ...i, ...patch } : i));
        save();
        return delay({ ...issue, ...patch }, 250);
    },
};
