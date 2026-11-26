# Stepper

Progress through a fixed sequence such as onboarding, checkout or setup.

- `Stepper` (`steps` as `{ title, description?, status?, isDisabled? }`, `current` index, `orientation` `horizontal` or `vertical`, `size` `sm` or `md`).
- A step's `status: 'error'` marks a step that needs fixing. `onStepPress(index)` lets people jump back to completed or errored steps; upcoming steps stay inert.
- Completed steps show a check, the current one a ring; the state is also spelled out for screen readers. Keep it to 3–5 steps.
