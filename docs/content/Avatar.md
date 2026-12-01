# Avatar

A person or workspace, shown as a photo, initials or placeholder icon.

- `src`, `alt`, `initials`, `size` (`xs` … `2xl`), `status` (`online`, `offline`), `isVerified`, `count` (for "+5").
- `AvatarLabelGroup` pairs an avatar with name and supporting text.
- `count` adds a red notification count to the avatar (`AvatarCount` is that badge on its own); `badge` takes a small overlay such as `AvatarCompanyIcon` (a workspace logo).
- For stacks, overlap avatars with `-space-x-2`, show the rest as an initials avatar ("+5"), and end with `AvatarAddButton` ("Add user").
- `isColorful` gives initials a soft background picked from `alt` (or `initials`), so each person keeps the same color everywhere. Six colors are shared between everyone, so two people can match. Leave it off for "+5" avatars and workspaces.
