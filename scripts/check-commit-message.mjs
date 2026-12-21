#!/usr/bin/env node
// Checks the subject line of a commit message against the house format:
//
//   ver:<x.y.z> ticket:<id> msg:<what changed>
//
// for example
//
//   ver:0.1.0 ticket:SERA-412 msg:Add a WIP limit warning to Board
//
// `ver` is a semantic version, `ticket` is an issue key with no spaces (use `none` for work
// that has no ticket), and `msg` runs to the end of the line. A body may follow after a blank
// line, in the usual way, and is not checked.
//
// Git's own commits — merges, reverts and the fixup/squash commits `git rebase --autosquash`
// writes — are left alone, because their subjects are written by git and cannot be reformatted.
//
// Run by .husky/commit-msg. Skip it in an emergency with `git commit --no-verify`.
import { readFileSync } from "node:fs";

const SUBJECT = /^ver:(\d+\.\d+\.\d+)\s+ticket:(\S+)\s+msg:(.+)$/;
const GIT_OWN = /^(Merge\b|Revert\b|fixup!|squash!|amend!)/;

const path = process.argv[2];
if (!path) {
    console.error("check-commit-message: no message file given; this runs as a commit-msg hook.");
    process.exit(2);
}

const raw = readFileSync(path, "utf8");

// Drop git's comment lines, and anything below the --verbose scissors line.
const body = raw.split(/^# -+ >8 -+$/m)[0];
const lines = body.split("\n").filter((l) => !l.startsWith("#"));
const subject = lines.find((l) => l.trim() !== "")?.trim() ?? "";

if (subject === "") {
    console.error("\nThe commit message is empty.\n");
    process.exit(1);
}

if (GIT_OWN.test(subject)) process.exit(0);

const match = SUBJECT.exec(subject);
if (!match || match[3].trim() === "") {
    console.error(`
The commit subject does not match the house format.

  given     ${subject}
  expected  ver:<x.y.z> ticket:<id> msg:<what changed>

For example

  ver:0.1.0 ticket:SERA-412 msg:Add a WIP limit warning to Board
  ver:0.1.0 ticket:none msg:Resync package-lock.json

ver is a semantic version, ticket is an issue key with no spaces — use "none" when there
is no ticket — and msg runs to the end of the line. Put any detail in the body, after a
blank line.

To commit anyway: git commit --no-verify
`);
    process.exit(1);
}
