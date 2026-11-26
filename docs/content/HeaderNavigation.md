# HeaderNavigation

A top navigation bar with the Compass logo, primary links, an optional second row and account actions.

- `HeaderNavigationBase` (`items`, `activeUrl`, `subItems` for a second row, `secondaryType` (`tabs` or links), `actions`, `showAvatarDropdown`).
- `items`: `{ label, href, items? }`; an item with `items` opens a dropdown.
- Use it for apps with few top-level sections; use SidebarNavigation when there are more than ~6.
