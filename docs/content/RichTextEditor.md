# RichTextEditor

A text editor with formatting: headings, bold and italic, lists, checklists, quotes, code and links. For descriptions, comments and notes. For plain text, use TextArea, or InlineEdit to edit a short value in place.

- `value` / `defaultValue` / `onChange` hold the content as an HTML string. An empty editor is an empty string, so `isRequired`-style checks can test for `""`.
- `label` is required and names the editor for screen readers. Hide it with `isLabelHidden` when a heading above already says what it is.
- `tools` picks the formats: `history`, `heading`, `bold`, `italic`, `underline`, `strike`, `code`, `bulletList`, `orderedList`, `taskList`, `blockquote`, `codeBlock`, `link`. A format that is left out is switched off completely: it has no button, no shortcut, and is removed from pasted text. A comment box usually needs only `bold`, `italic`, `code`, `bulletList` and `link`. `history` only adds the Undo and Redo buttons; Ctrl or Cmd + Z always works.
- `isToolbarHidden` hides the toolbar and keeps the shortcuts. `tools` is read once, when the editor is created.
- Headings are a heading and a subheading (`h2` and `h3`), because the page already has its title.
- `isReadOnly` shows saved content as formatted text, with no frame or toolbar and the same styles as the editor. Use it to display a description or a comment. It only renders the formats the editor allows, so scripts and unknown tags in the HTML are dropped. Still clean HTML on the server before storing it.
- `placeholder` shows while the editor is empty. `hint` and `errorMessage` appear under it; an error also turns the frame red.
- `size` `sm` is for comments and side panels. `minHeight` (120 by default) and `maxHeight` set how short and tall the writing area can be; past `maxHeight` it scrolls.
- Links: the Link button opens a small form for the address. An address typed without "https://" gets it added. Links don't open while editing; they do in the read-only view.
- Keyboard: Tab reaches the toolbar, the left and right arrows move between its buttons, and Tab again moves to the text. Ctrl or Cmd + B, I and U format; Ctrl or Cmd + Z undoes. Typing "- ", "1. ", "[ ] ", "> ", "## " or three backticks at the start of a line starts that block.
- Mentions: set `mentions` to the people who can be mentioned (`{ id, name, avatarUrl?, initials?, description? }`). Typing "@" then opens a list of them, filtered by name; the arrow keys move, Enter or Tab picks, Escape closes. The toolbar also gets a "Mention someone" button. Without `mentions`, "@" is ordinary text.
- A mention is saved as `<span data-type="mention" data-id="…" data-label="…">@Name</span>`. `getMentionedIds(html)` returns the `id`s in saved content, each once, so you can notify those people. The saved name is a snapshot: it does not change if the person is renamed.
- To search a server, load matches in `onMentionSearchChange` and pass them as `mentions`. Whether mentions are on is decided when the editor is created; the list can change afterwards.
- Images and tables are not included.
