# InlineEdit

A value that reads as plain text and turns into a field when pressed, so people can edit it in place: a title, a description, a single detail. For a form with several fields and one Save button, use Input and TextArea instead.

- `label` is required. It is shown above the value and names the edit button and the input for screen readers. Set `isLabelHidden` when the value is its own heading, such as an issue title.
- `value` / `defaultValue` / `onChange`. `onChange` is called once, with the new value, when it is saved. It is not called when nothing changed.
- Return a promise from `onChange` to save to a server: the field shows "Saving…" and stays open until it settles. If it rejects, the field stays open with the error's message, or "Couldn't save. Try again."
- `validate` returns a message to refuse a value, or nothing to accept it. `isRequired` refuses an empty value. A refused value keeps the field open with the message under it.
- `isMultiline` edits in a text area that grows with its content, for descriptions and notes.
- `size` sets the text size: `sm`, `md`, or `lg` for a page or panel title. The value and the input share the same box, so the text does not move when editing starts.
- `placeholder` is shown in place of an empty value; by default it is "Add" plus the label ("Add description").
- `renderValue` draws the saved value another way, such as formatted text. Editing still uses the plain string.
- `hint` appears under the field while editing; `errorMessage` shows an error you supply. `maxLength` limits the length.
- `isEditing` / `onEditingChange` open and close the field from outside, e.g. from an "Edit" menu item.
- `isReadOnly` shows plain text for people who can't edit; `isDisabled` dims it. `isActionsHidden` hides the Save and Cancel buttons in tight spaces such as table rows.
- Keyboard: Enter or Space on the value starts editing with the text selected. Enter saves and Escape cancels. In a multiline field Enter adds a line and Ctrl or Cmd + Enter saves. Focus returns to the value afterwards.
- Leaving the field (Tab or a click elsewhere) saves, the same as Enter. Escape inside the field only cancels the edit: it does not close a modal around it.
