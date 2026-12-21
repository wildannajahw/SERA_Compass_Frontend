/**
 * The one place the app talks to an HTTP API.
 *
 * Importable only from a feature's `infrastructure/`; `compass/feature-boundaries`
 * enforces that. Each feature composes its own paths beneath the base URL, and its
 * adapters map what comes back to domain types, so no layer above them sees a DTO.
 *
 * The browser is the only runtime here, so nothing secret may pass through this module.
 * See docs/architecture.md.
 */

/** The base every path is composed beneath. Empty means same-origin. */
const BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

/** A request that did not return a 2xx. Adapters catch this and raise a domain error. */
export class HttpError extends Error {
    /** The HTTP status that came back. */
    readonly status: number;
    /** The path that was requested, without the base URL. */
    readonly path: string;
    /** The parsed body, when there was one, for an adapter to read a message out of. */
    readonly body: unknown;

    constructor(status: number, path: string, body: unknown) {
        super(`${status} on ${path}`);
        this.name = "HttpError";
        this.status = status;
        this.path = path;
        this.body = body;
    }
}

/** What `request` accepts on top of the standard options. `body` is encoded as JSON. */
export interface RequestOptions extends Omit<RequestInit, "body"> {
    /** Sent as a JSON body, with the content type set. */
    body?: unknown;
    /** Appended as a query string; `undefined` and `null` values are left out. */
    query?: Record<string, string | number | boolean | undefined | null>;
}

function urlFor(path: string, query: RequestOptions["query"]) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(query ?? {})) {
        if (value !== undefined && value !== null) search.set(key, String(value));
    }
    const qs = search.toString();
    return `${BASE_URL}${path}${qs ? `?${qs}` : ""}`;
}

/**
 * Send one request and parse the response as JSON.
 *
 * Throws `HttpError` on a non-2xx. A 204, or an empty body, resolves to `undefined`.
 */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const { body, query, headers, ...rest } = options;
    const response = await fetch(urlFor(path, query), {
        ...rest,
        headers: {
            Accept: "application/json",
            ...(body === undefined ? null : { "Content-Type": "application/json" }),
            ...headers,
        },
        ...(body === undefined ? null : { body: JSON.stringify(body) }),
    });

    const text = await response.text();
    const parsed: unknown = text ? JSON.parse(text) : undefined;

    if (!response.ok) throw new HttpError(response.status, path, parsed);
    return parsed as T;
}

/** `request` with the method filled in. */
export const http = {
    get: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: "GET" }),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>(path, { ...options, method: "POST", body }),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>(path, { ...options, method: "PATCH", body }),
    put: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>(path, { ...options, method: "PUT", body }),
    delete: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: "DELETE" }),
};
