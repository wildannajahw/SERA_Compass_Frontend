# StatCard

One key number with its trend, for dashboards.

- `StatCard` (`label`, `value`, `change` as `{ value, direction: 'up' | 'down' | 'flat', upIsGood }`, `period`, `icon`, `sparkline` numbers, `size` `sm` or `md`, `isLoading`).
- Set `upIsGood: false` for costs, churn or errors so "up" reads as bad. The change always shows an arrow and a word for screen readers, never color alone.
