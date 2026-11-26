# SidebarNavigation

The app's main navigation, with the Compass logo, sections, an optional feature card and the account card.

- `SidebarNavigationSimple` (`items`, `footerItems`, `activeUrl`, `isAccountCardVisible`), plus `SidebarNavigationSectionDividers`, `SidebarNavigationSectionsSubheadings`, `SidebarNavigationSlim` and `SidebarNavigationDualTier` for other layouts.
- `items`: `{ label, href, icon, badge, items? }`; icons from `@/components/ui/icons`.
- The sidebar is fixed-position on desktop; in an app, give the content `lg:pl-` equal to its width.
