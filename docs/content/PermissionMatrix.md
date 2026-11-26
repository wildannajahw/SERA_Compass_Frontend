# PermissionMatrix

Which role can do what: roles across the top, permissions down the side, a checkbox where they meet.

- `roles` (`{ id, name, description?, isLocked? }`) and `groups` (`{ id, name, permissions: [{ id, name, description?, lockedRoles? }] }`).
- `value` / `defaultValue` / `onChange` hold the granted permission ids for each role id: `{ admin: ["invoice.view", …] }`.
- The checkbox in a group's row grants or removes the whole group for that role. Locked roles and permissions show as disabled and are left alone by group toggles.
- `isReadOnly` shows ticks and dashes for people who can view roles but not change them. Name permissions verb first: "Issue refunds".
- Keep it to about six roles. Beyond that, edit one role per page.
