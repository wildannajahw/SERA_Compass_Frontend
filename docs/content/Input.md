# Input

A labelled text field with hint text, validation and an optional leading icon.

- `label`, `placeholder`, `hint`; `isRequired`, `isInvalid`, `isDisabled`; `tooltip` adds a help icon.
- `errorMessage` shows under the hint while the field is invalid, so the help stays visible. Without it, the hint turns red.
- `icon`: an icon component from `@/components/ui/icons` (e.g. `Mail`, `Search`). `size`: `sm`, `md`, `lg`.
- Pass `value` / `onChange` like any React Aria TextField. `InputGroup` adds leading/trailing addons; `PinInput` handles one-time codes.
