# HookForm

Connects Compass inputs to react-hook-form (MIT) for validation and submission.

- `const form = useForm({ defaultValues })`, then `HookForm` (`form`, `onSubmit={form.handleSubmit(save)}`) > `FormField` (`name`, `control={form.control}`, `rules`) with a render function that spreads `field` onto an Input.
- Show errors on blur or submit; the field's `fieldState.error.message` goes into the input's `hint` with `isInvalid`.
