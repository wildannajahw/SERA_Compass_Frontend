"use client";

import { useControlledState } from "@react-stately/utils";
import { Check, Lock, Minus } from "@/components/ui/icons";
import { Checkbox } from "@/components/ui/base/checkbox/checkbox";
import { cx } from "@/utils/cx";

export interface PermissionRole {
    id: string;
    /** The role's name, e.g. "Admin". */
    name: string;
    /** One line about who the role is for. */
    description?: string;
    /** The role can't be changed here (e.g. Owner, or roles managed by your identity provider). Shown with a lock. */
    isLocked?: boolean;
}

export interface Permission {
    id: string;
    /** What the permission allows, verb first: "Create invoices". */
    name: string;
    /** When it matters or what it includes. */
    description?: string;
    /** Role ids this permission can't be changed for, e.g. a permission every Admin must keep. */
    lockedRoles?: string[];
}

export interface PermissionGroup {
    id: string;
    /** The area the permissions belong to, e.g. "Billing". */
    name: string;
    description?: string;
    permissions: Permission[];
}

/** Granted permission ids for each role id. */
export type PermissionGrants = Record<string, string[]>;

export interface PermissionMatrixProps {
    /** The roles, one column each. Keep it to about six; beyond that, edit one role per page. */
    roles: PermissionRole[];
    /** The permissions, grouped by area, one row each. */
    groups: PermissionGroup[];
    /** Granted permission ids by role id (controlled). Pair with `onChange`. */
    value?: PermissionGrants;
    /** Grants on first render (uncontrolled). */
    defaultValue?: PermissionGrants;
    /** Called with the full, updated grants after every change. */
    onChange?: (value: PermissionGrants, change: { roleId: string; permissionIds: string[]; isGranted: boolean }) => void;
    /** Shows ticks and dashes instead of checkboxes, for people who can view roles but not change them. */
    isReadOnly?: boolean;
    /** Disables every checkbox, e.g. while saving. */
    isDisabled?: boolean;
    /** `sm` for dense settings pages; `md` (default). */
    size?: "sm" | "md";
    /** Names the table for screen readers. Default "Permissions by role". */
    "aria-label"?: string;
    /** Limits the height so the role names stay visible while the permissions scroll, e.g. 480 or "60vh". */
    maxHeight?: number | string;
    className?: string;
}

/**
 * Roles across the top, permissions down the side, a checkbox where they meet. The checkbox in a group's row grants or
 * removes the whole group for that role.
 */
export const PermissionMatrix = ({
    roles,
    groups,
    value: valueProp,
    defaultValue,
    onChange,
    isReadOnly,
    isDisabled,
    size = "md",
    maxHeight,
    className,
    ...props
}: PermissionMatrixProps) => {
    const [value, setValue] = useControlledState<PermissionGrants>(valueProp, defaultValue ?? {}, onChange);
    const sm = size === "sm";
    const total = groups.reduce((n, g) => n + g.permissions.length, 0);
    const has = (roleId: string, permissionId: string) => !!value[roleId]?.includes(permissionId);

    const set = (roleId: string, permissionIds: string[], isGranted: boolean) => {
        const current = new Set(value[roleId] ?? []);
        for (const id of permissionIds) {
            if (isGranted) current.add(id);
            else current.delete(id);
        }
        setValue({ ...value, [roleId]: [...current] }, { roleId, permissionIds, isGranted });
    };

    const padX = sm ? "px-3" : "px-4";
    const padY = sm ? "py-2" : "py-3";
    const firstCol = cx("sticky left-0 z-1 text-left", sm ? "pl-4 pr-3" : "pl-4 pr-4 md:pl-6");
    const roleCol = cx("text-center", padX, sm ? "w-24 min-w-24" : "w-32 min-w-28");

    const mark = (granted: boolean, label: string) => (
        <span className="inline-flex justify-center">
            {granted ? <Check aria-hidden="true" className="size-4 stroke-[2.5px] text-fg-success-primary" /> : <Minus aria-hidden="true" className="size-4 text-fg-quaternary" />}
            <span className="sr-only">{label}</span>
        </span>
    );

    return (
        <div className={cx("overflow-hidden rounded-xl bg-primary shadow-xs ring-1 ring-secondary", className)}>
            <div className="overflow-auto" style={maxHeight !== undefined ? { maxHeight } : undefined}>
                <table aria-label={props["aria-label"] ?? "Permissions by role"} className="w-full border-separate border-spacing-0 text-sm">
                    <thead>
                        <tr>
                            <th scope="col" className={cx(firstCol, padY, "top-0 z-3 border-b border-secondary bg-secondary align-bottom text-xs font-semibold text-quaternary", maxHeight !== undefined && "sticky")}>
                                Permission
                            </th>
                            {roles.map((role) => {
                                const count = groups.reduce((n, g) => n + g.permissions.filter((p) => has(role.id, p.id)).length, 0);
                                return (
                                    <th
                                        key={role.id}
                                        scope="col"
                                        className={cx(roleCol, padY, "top-0 z-2 border-b border-secondary bg-secondary align-bottom font-normal", maxHeight !== undefined && "sticky")}
                                    >
                                        <span className="flex items-center justify-center gap-1 text-sm font-semibold text-primary">
                                            {role.name}
                                            {role.isLocked && (
                                                <>
                                                    <Lock aria-hidden="true" className="size-3.5 text-fg-quaternary" />
                                                    <span className="sr-only">(can't be changed)</span>
                                                </>
                                            )}
                                        </span>
                                        {role.description && !sm && <span className="mt-0.5 block text-xs text-tertiary">{role.description}</span>}
                                        <span className="mt-0.5 block text-xs text-tertiary tabular-nums">
                                            {count} of {total}
                                        </span>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    {groups.map((group) => (
                        <tbody key={group.id}>
                            <tr>
                                <th scope="rowgroup" className={cx(firstCol, padY, "border-b border-secondary bg-secondary_alt")}>
                                    <span className="text-sm font-semibold text-primary">{group.name}</span>
                                    {group.description && <span className="block text-xs font-normal text-tertiary">{group.description}</span>}
                                </th>
                                {roles.map((role) => {
                                    const ids = group.permissions.map((p) => p.id);
                                    const editable = group.permissions.filter((p) => !p.lockedRoles?.includes(role.id)).map((p) => p.id);
                                    const granted = ids.filter((id) => has(role.id, id)).length;
                                    const all = granted === ids.length && ids.length > 0;
                                    return (
                                        <td key={role.id} className={cx(roleCol, padY, "border-b border-secondary bg-secondary_alt")}>
                                            {isReadOnly ? (
                                                <span className="text-xs text-tertiary tabular-nums">
                                                    {granted}/{ids.length}
                                                </span>
                                            ) : (
                                                <Checkbox
                                                    aria-label={`${role.name}: all ${group.name} permissions`}
                                                    className="justify-center"
                                                    isSelected={all}
                                                    isIndeterminate={!all && granted > 0}
                                                    isDisabled={isDisabled || role.isLocked || editable.length === 0}
                                                    onChange={(selected) => set(role.id, editable, selected)}
                                                />
                                            )}
                                        </td>
                                    );
                                })}
                            </tr>
                            {group.permissions.map((permission) => (
                                <tr key={permission.id} className="group/row">
                                    <th scope="row" className={cx(firstCol, padY, "border-b border-secondary bg-primary font-normal group-hover/row:bg-secondary")}>
                                        <span className="text-sm font-medium text-secondary">{permission.name}</span>
                                        {permission.description && <span className="block text-xs text-tertiary">{permission.description}</span>}
                                    </th>
                                    {roles.map((role) => {
                                        const granted = has(role.id, permission.id);
                                        const locked = role.isLocked || permission.lockedRoles?.includes(role.id);
                                        return (
                                            <td key={role.id} className={cx(roleCol, padY, "border-b border-secondary bg-primary group-hover/row:bg-secondary")}>
                                                {isReadOnly ? (
                                                    mark(granted, granted ? "Allowed" : "Not allowed")
                                                ) : (
                                                    <Checkbox
                                                        aria-label={`${role.name}: ${permission.name}`}
                                                        className="justify-center"
                                                        isSelected={granted}
                                                        isDisabled={isDisabled || locked}
                                                        onChange={(selected) => set(role.id, [permission.id], selected)}
                                                    />
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    ))}
                </table>
            </div>
        </div>
    );
};
