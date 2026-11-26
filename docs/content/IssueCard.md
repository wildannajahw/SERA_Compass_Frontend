# IssueCard

A summary of one issue, task or ticket: its type, title, priority, labels and who has it. Use it in a Board, a backlog or a list of related issues; for a general container, use Card.

- `title` is the only required prop. Everything else appears when set, so a card can be as short as a title and a `reference` ("CMP-142").
- `type` is `task`, `bug`, `story`, `epic` or `subtask`; `priority` is `highest`, `high`, `medium`, `low` or `lowest`. Both show an icon and the word, so neither depends on color.
- `status` (`{ label, color? }`) is a badge in the top corner. Leave it out on a board, where the column already says the status.
- `parent` names what the issue belongs to, such as its epic. `labels` (`{ label, color? }`) sit under the title; the label's word must carry the meaning.
- The bottom row holds `dueDate` (text as people read it, "2 Dec"), `subtasks` (`{ done, total }`), `commentCount`, `attachmentCount`, `estimate` and the `assignee` (`{ name, avatarUrl?, initials? }`). `isOverdue` turns the date red and adds the word "Overdue".
- `href` makes the title a link and `onPress` makes it a button. Either way the whole card is the click target and keyboard focus draws one ring around it. Don't put other buttons or links inside an interactive card.
- `variant` `outlined` (default) is a framed card; `plain` has no frame or padding. In a Board, pass `renderItem={(item) => <IssueCard variant="plain" {...item} />}` and open issues with the board's `onItemPress`, not the card's `onPress`.
- `size` `sm` tightens the spacing. `children` adds content under the labels, such as a ProgressBar.
- The card fills the width it is given. Long titles wrap; keep them to a line or two.
