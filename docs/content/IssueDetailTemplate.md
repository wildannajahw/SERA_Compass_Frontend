# Issue detail

One issue, task or ticket on a page: an editable title and description, subtasks and comments on the left; status, people and other details on the right. It stacks on mobile.

- The title is an InlineEdit; the description is a RichTextEditor that is read-only until "Edit" is pressed, with Save and Cancel.
- Comments use a small RichTextEditor with mentions and an ActivityFeed. Posting a comment adds the people it mentions to the watchers: replace that with your own notifications, using `getMentionedIds`.
- The details panel uses UserPicker (`plain`) for the assignee, reporter and watchers, InlineEdit for story points and Select for status and priority. Subtasks are IssueCards that link to their own page.
- To open an issue over a Board instead of on its own page, put the two columns inside a Modal or SlideoutMenu and keep the same URL for both.
- Built only from Compass components and tokens, with placeholder data in `src/components/ui/templates/sample-data.ts`. Copy the file from `src/components/ui/templates/` and replace the data.
