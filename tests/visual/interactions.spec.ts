import { test, expect, type Page } from "@playwright/test";

// Behavior tests for the back-office components: keyboard, editing, pinning, virtualization, import.
// They use the same preview pages as the screenshot tests.

const open = async (page: Page, name: string, width = 1100, height = 760) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && errors.push(m.text()));
  await page.setViewportSize({ width, height });
  await page.goto(`/preview/${name}`);
  await page.locator("#root > *").first().waitFor();
  return errors;
};
const cell = (page: Page, row: number, col: number) => page.locator(`[data-r="${row}"][data-c="${col}"]`);
const focused = (page: Page) => page.evaluate(() => { const a = document.activeElement as HTMLElement | null; return `${a?.dataset.r},${a?.dataset.c}`; });

test.describe("DataGrid", () => {
  test("is one tab stop and moves with the arrow keys", async ({ page }) => {
    const errors = await open(page, "DataGrid");
    await expect(page.locator('[role=grid] [data-c][tabindex="0"]')).toHaveCount(1);
    await cell(page, -1, 0).focus();
    await page.keyboard.press("ArrowDown");
    for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("0,3");
    await page.keyboard.press("End");
    expect(await focused(page)).toBe("0,8");
    await page.keyboard.press("Control+End");
    expect(await focused(page)).toBe("4,8");
    expect(errors).toEqual([]);
  });

  test("edits in place: Enter saves, Escape cancels, invalid values are refused", async ({ page }) => {
    await open(page, "DataGrid");
    await cell(page, 0, 3).focus();
    await page.keyboard.press("Enter");
    const input = page.getByRole("textbox", { name: "Customer" });
    await input.fill("");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("alert")).toHaveText("Enter a customer name.");
    await input.fill("Northwind Labs Ltd");
    await page.keyboard.press("Enter");
    await expect(cell(page, 0, 3)).toHaveText("Northwind Labs Ltd");
    expect(await focused(page)).toBe("1,3"); // Enter moves down, like a spreadsheet

    await page.keyboard.type("X"); // typing starts an edit
    await expect(input).toHaveValue("X");
    await page.keyboard.press("Escape");
    await expect(cell(page, 1, 3)).toHaveText("Halcyon Studio");
    expect(await focused(page)).toBe("1,3");

    await cell(page, 1, 8).focus();
    await page.keyboard.press("F2");
    await page.keyboard.type("abc");
    await page.keyboard.press("Enter");
    await expect(page.getByRole("alert")).toHaveText("Enter a number.");
    await page.keyboard.press("Escape");

    await cell(page, 1, 5).focus();
    await page.keyboard.press("Enter");
    await page.locator("[role=grid] select").selectOption("Paid");
    await expect(cell(page, 1, 5)).toHaveText("Paid");
  });

  test("selects, expands and sorts from the keyboard", async ({ page }) => {
    await open(page, "DataGrid");
    await cell(page, 0, 0).focus();
    await page.keyboard.press(" ");
    await expect(page.locator('[role=row][aria-rowindex="2"]').first()).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Enter");
    await expect(page.locator('[role=row][aria-rowindex="2"]').first()).toHaveAttribute("aria-expanded", "true");
    await cell(page, -1, 3).focus();
    await page.keyboard.press("Enter");
    await expect(cell(page, -1, 3)).toHaveAttribute("aria-sort", "ascending");
  });

  test("resizes with the keyboard and by dragging", async ({ page }) => {
    await open(page, "DataGrid");
    const head = cell(page, -1, 3);
    const before = (await head.boundingBox())!.width;
    await head.focus();
    await page.keyboard.press("Shift+ArrowRight");
    await page.keyboard.press("Shift+ArrowRight");
    expect((await head.boundingBox())!.width).toBeCloseTo(before + 32, 0);

    const owner = cell(page, -1, 4);
    const ownerBefore = (await owner.boundingBox())!.width;
    const handle = (await page.getByRole("separator", { name: "Resize Owner column" }).boundingBox())!;
    await page.mouse.move(handle.x + handle.width / 2, handle.y + 10);
    await page.mouse.down();
    await page.mouse.move(handle.x + handle.width / 2 + 60, handle.y + 10, { steps: 5 });
    await page.mouse.up();
    expect((await owner.boundingBox())!.width).toBeCloseTo(ownerBefore + 60, 0);
  });

  test("pins and hides columns from the column menu, and brings them back", async ({ page }) => {
    await open(page, "DataGrid");
    await cell(page, -1, 4).focus();
    await page.keyboard.press("Alt+ArrowDown");
    await page.getByRole("menuitem", { name: "Pin to left" }).click();
    const owner = page.getByRole("columnheader", { name: "Owner" });
    await expect(owner).toHaveAttribute("aria-colindex", "4");
    await expect(owner).toHaveCSS("position", "sticky");

    await owner.hover();
    await page.getByRole("button", { name: "Owner column options" }).click();
    await page.getByRole("menuitem", { name: "Hide column" }).click();
    await expect(owner).toHaveCount(0);

    await page.getByRole("button", { name: /Columns/ }).click();
    await expect(page.getByRole("menuitemcheckbox", { name: "Invoice" })).toHaveAttribute("aria-disabled", "true");
    await page.getByRole("menuitemcheckbox", { name: "Owner" }).click();
    await page.keyboard.press("Escape");
    await expect(owner).toHaveCount(1);
  });

  test("keeps pinned columns in place and never hides the focused cell under them", async ({ page }) => {
    await open(page, "DataGrid", 800);
    const grid = page.getByRole("grid");
    await grid.evaluate((el) => (el.scrollLeft = 200));
    const box = (await grid.boundingBox())!;
    const invoice = (await cell(page, 0, 2).boundingBox())!;
    const amount = (await cell(page, 0, 8).boundingBox())!;
    expect(invoice.x - box.x).toBeCloseTo(92, 0); // after the checkbox and expand columns
    expect(amount.x + amount.width).toBeCloseTo(box.x + box.width, 0);

    await cell(page, 0, 2).focus();
    await page.keyboard.press("ArrowRight");
    const clear = await page.evaluate(() => {
      const a = document.activeElement!.getBoundingClientRect();
      return [...document.querySelectorAll('[data-r="0"]')]
        .filter((e) => getComputedStyle(e).position === "sticky" && e !== document.activeElement)
        .map((e) => e.getBoundingClientRect())
        .every((p) => a.right <= p.left + 1 || a.left >= p.right - 1);
    });
    expect(clear).toBe(true);
  });

  test("virtualizes 10,000 rows", async ({ page }) => {
    const errors = await open(page, "DataGridVirtualized");
    const grid = page.getByRole("grid");
    await expect(grid).toHaveAttribute("aria-rowcount", "10001");
    expect(await page.locator("[role=grid] [role=row]").count()).toBeLessThan(40);

    await cell(page, -1, 0).focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Control+End");
    expect(await focused(page)).toBe("9999,5");
    const inView = await page.evaluate(() => {
      const g = document.querySelector("[role=grid]")!.getBoundingClientRect();
      const c = document.activeElement!.getBoundingClientRect();
      return c.bottom <= g.bottom + 1 && c.top >= g.top + 35;
    });
    expect(inView).toBe(true);
    expect(await page.locator("[role=grid] [role=row]").count()).toBeLessThan(40);

    await page.keyboard.press("Control+Home");
    expect(await focused(page)).toBe("0,0");
    await grid.evaluate((el) => (el.scrollTop = 50000));
    await expect(page.getByRole("rowheader").first()).not.toHaveText("EVT-100000");
    const head = (await page.getByRole("columnheader", { name: "Event ID" }).boundingBox())!;
    expect(head.y).toBeCloseTo((await grid.boundingBox())!.y, 0);
    // The focused row is no longer rendered, so the heading takes the tab stop.
    await expect(page.locator('[role=grid] [data-c][tabindex="0"]')).toHaveCount(1);
    expect(errors).toEqual([]);
  });
});

test("PermissionMatrix: grants, group toggles and locks", async ({ page }) => {
  const errors = await open(page, "PermissionMatrix");
  const box = (name: string) => page.getByRole("checkbox", { name, exact: true });
  await expect(box("Owner: View invoices")).toBeDisabled();
  await expect(box("Admin: Change roles and permissions")).toBeDisabled();
  await box("Support: Issue refunds").click({ force: true });
  await expect(box("Support: Issue refunds")).toBeChecked();
  await expect(page.getByRole("columnheader", { name: /Support/ })).toContainText("4 of 9");
  await box("Viewer: all Billing permissions").click({ force: true });
  await expect(box("Viewer: Export billing data")).toBeChecked();
  // A group toggle leaves locked permissions as they are.
  await box("Admin: all Team permissions").click({ force: true });
  await expect(box("Admin: Change roles and permissions")).toBeChecked();
  await expect(box("Admin: Invite people")).not.toBeChecked();
  expect(errors).toEqual([]);
});

test("BulkImport: rejects bad files, matches columns, reports problems and imports the rest", async ({ page }) => {
  const errors = await open(page, "BulkImport", 900, 800);
  const file = page.locator("input[type=file]");
  await file.setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("hello") });
  await expect(page.getByRole("alert")).toContainText("That isn't a CSV file");
  await file.setInputFiles({ name: "head.csv", mimeType: "text/csv", buffer: Buffer.from("Full name,Email\n") });
  await expect(page.getByRole("alert")).toContainText("only has a heading row");

  // Semicolons, quoted cells, a line break inside quotes, Windows line endings and a byte-order mark.
  const csv = '﻿Name;"Contact; email";Seats\r\n"Pratama, Ana";ana@x.example;3\r\n"Line\nbreak";bad;x\r\n';
  await file.setInputFiles({ name: "people.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
  await expect(page.getByRole("rowheader")).toHaveCount(3);
  await expect(page.getByLabel("Import Name as")).toHaveValue("name");
  await expect(page.getByLabel("Import Seats as")).toHaveValue("seats");
  await expect(page.getByRole("alert")).toContainText("Choose a column for Email.");
  await expect(page.getByRole("button", { name: "Check customers" })).toBeDisabled();

  await page.getByLabel("Import Contact; email as").selectOption("email");
  await page.getByLabel("Import Seats as").selectOption("name"); // a field can only come from one column
  await expect(page.getByLabel("Import Name as")).toHaveValue("");
  await page.getByLabel("Import Name as").selectOption("name");
  await page.getByLabel("Import Seats as").selectOption("seats");
  await page.getByRole("button", { name: "Check customers" }).click();

  await expect(page.locator("tbody tr")).toHaveCount(2);
  await expect(page.locator("tbody tr").first()).toContainText("Enter an email address");
  const [report] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download problem report" }).click()]);
  expect(report.suggestedFilename()).toBe("people-problems.csv");

  await page.getByRole("button", { name: "Import 1 customer" }).click();
  await expect(page.getByText("1 customer imported")).toBeVisible();
  expect(errors).toEqual([]);
});

test("DateRangeFilter: presets and custom range", async ({ page }) => {
  const errors = await open(page, "DateRangeFilter", 1100, 700);
  await page.getByRole("button", { name: /Paid: All time/ }).click();
  await expect(page.getByRole("menuitemradio", { name: "Last 30 days" })).toBeVisible();
  await page.getByRole("menuitemradio", { name: "This quarter" }).click();
  await expect(page.getByRole("button", { name: /Paid: This quarter/ })).toBeVisible();
  await page.getByRole("button", { name: /Paid: This quarter/ }).click();
  await page.getByRole("menuitemradio", { name: "Custom range" }).click();
  await expect(page.getByRole("button", { name: /Paid: Custom range/ })).toBeVisible();
  await expect(page.getByRole("group", { name: "Paid: custom range" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("CalendarView: keyboard between days, events, views and the compact layout", async ({ page }) => {
  const errors = await open(page, "CalendarView", 1100, 900);
  const calendar = page.getByRole("region", { name: "Team calendar", exact: true });
  const day = (date: string) => calendar.locator(`[data-day="${date}"]`);
  const focusedDay = () => page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.day);
  const heading = (name: string | RegExp) => calendar.getByRole("heading", { level: 2, name });
  const pickView = async (name: string) => {
    await calendar.getByRole("button", { name: /View/ }).click();
    await page.getByRole("option", { name }).click();
  };

  // The grid is one tab stop: today holds it, and the arrow keys move between days.
  await expect(heading("January 2027")).toBeVisible();
  await expect(calendar.getByText("Week 1", { exact: true })).toBeVisible();
  await expect(day("2027-01-08")).toHaveAttribute("tabindex", "0");
  await expect(day("2027-01-08")).toHaveAttribute("aria-current", "date");
  await expect(day("2027-01-09")).toHaveAttribute("tabindex", "-1");
  await day("2027-01-08").focus();
  await page.keyboard.press("ArrowRight");
  expect(await focusedDay()).toBe("2027-01-09");
  await page.keyboard.press("ArrowDown");
  expect(await focusedDay()).toBe("2027-01-16");
  await page.keyboard.press("Home");
  expect(await focusedDay()).toBe("2027-01-11");
  await page.keyboard.press("End");
  expect(await focusedDay()).toBe("2027-01-17");

  // Page Down moves to the next month and keeps focus on the same day of the month.
  await page.keyboard.press("PageDown");
  await expect(heading("February 2027")).toBeVisible();
  expect(await focusedDay()).toBe("2027-02-17");
  await page.keyboard.press("PageUp");
  await expect(heading("January 2027")).toBeVisible();

  // Only the focused day's events are tab stops, and Tab reaches them from the day.
  await day("2027-01-13").focus();
  await expect(calendar.getByRole("button", { name: /^Product planning,/ })).toHaveAttribute("tabindex", "0");
  await expect(calendar.getByRole("button", { name: /^Quarterly review,/ })).toHaveAttribute("tabindex", "-1");
  await page.keyboard.press("Tab");
  await expect(calendar.getByRole("button", { name: /^Product planning,/ })).toBeFocused();

  // A day with more events than fit collapses the rest, and "more" opens that day with its details panel.
  await expect(day("2027-01-08")).toHaveAttribute("aria-label", /4 events/);
  await calendar.getByRole("button", { name: /Show all 4 events on Jan 8/ }).click();
  await expect(heading("January 8, 2027")).toBeVisible();
  await expect(calendar.getByRole("button", { name: /^Coffee with Amelie,/ })).toBeVisible();
  await calendar.getByRole("button", { name: /^Product demo,/ }).click();
  await expect(calendar.getByRole("region", { name: "Event details" })).toContainText("1:30 PM – 3:30 PM");

  // The day view's panel lists the guests and counts their answers in words; edit and delete appear only where handlers are set.
  const details = page.getByRole("region", { name: "Today", exact: true }).getByRole("region", { name: "Event details" });
  await expect(details.getByRole("list", { name: "Guests" }).getByRole("listitem")).toHaveCount(6);
  await expect(details).toContainText("6 guests");
  await expect(details).toContainText("5 yes");
  await expect(details).toContainText("1 awaiting");
  // The small calendar starts its week on the same day as the main grid.
  await expect(page.getByRole("region", { name: "Today", exact: true }).getByRole("grid", { name: /January 2027/ }).locator("th").first()).toHaveText("Mo");
  await expect(details).toContainText("10 min before");
  await expect(details.getByRole("button", { name: "Duplicate event" })).toBeVisible();
  await expect(details.getByRole("button", { name: "Edit event" })).toBeVisible();
  await expect(details.getByRole("button", { name: "Delete event" })).toBeVisible();
  await expect(calendar.getByRole("region", { name: "Event details" }).getByRole("button", { name: "Edit event" })).toHaveCount(0);

  // The toolbar moves a day at a time here, returns to today, and the view picker switches views.
  await calendar.getByRole("button", { name: "Next day" }).click();
  await expect(heading("January 9, 2027")).toBeVisible();
  await calendar.getByRole("button", { name: "Today" }).click();
  await expect(heading("January 8, 2027")).toBeVisible();
  await pickView("Week view");
  await expect(calendar.getByText("Jan 4, 2027 – Jan 10, 2027")).toBeVisible();
  // The timeline covers the whole day, scrolls inside a fixed height, opens at the working day and keeps the day headings pinned.
  const timeline = calendar.getByRole("group", { name: "Timeline" });
  const scroll = await timeline.evaluate((el) => ({ top: el.scrollTop, client: el.clientHeight, full: el.scrollHeight }));
  expect(scroll.full).toBeGreaterThan(scroll.client * 2);
  expect(scroll.top).toBeGreaterThan(300);
  const pinned = await timeline.evaluate((el) => {
    el.scrollTop = el.scrollHeight;
    const days = el.querySelector('[aria-label="Days"]')!.getBoundingClientRect();
    return { moved: el.scrollTop, offset: Math.abs(days.top - el.getBoundingClientRect().top) };
  });
  expect(pinned.moved).toBeGreaterThan(scroll.top);
  expect(pinned.offset).toBeLessThan(1);
  await calendar.getByRole("button", { name: "Next week" }).click();
  await expect(calendar.getByText("Jan 11, 2027 – Jan 17, 2027")).toBeVisible();
  await pickView("Month view");
  await expect(heading("January 2027")).toBeVisible();

  // In a narrow container the month shows dots, and pressing a day lists its events below the grid.
  const compact = page.getByRole("region", { name: "Team calendar, compact" });
  await expect(compact).toHaveAttribute("data-compact", "true");
  await expect(compact.getByRole("region", { name: /^Events on Friday, January 8/ })).toContainText("Product demo");
  await compact.locator('[data-day="2027-01-05"]').click();
  const list = compact.getByRole("region", { name: /^Events on Tuesday, January 5/ });
  await expect(list).toContainText("One-on-one with Eva");
  await expect(list).toContainText("Catch up with Alex");
  expect(errors).toEqual([]);
});

test("Board: moves cards with the keyboard and the mouse, warns over a limit and respects read only", async ({ page }) => {
  const errors = await open(page, "Board", 1100, 1100);
  const board = page.getByRole("region", { name: "Sprint board" });
  const column = (name: string) => board.getByRole("grid", { name, exact: true });
  const titles = (name: string) => column(name).locator("[role=row][data-key]").evaluateAll((rows) => rows.map((r) => r.getAttribute("data-key")));
  const log = page.getByTestId("log");
  // During a keyboard move, focus sits on the place the card would go.
  const place = (name: RegExp | string) => expect(page.locator(":focus")).toHaveAccessibleName(name);
  // Starts a move the way a keyboard user does: arrow to the card's Move button and press Enter.
  const startMove = async (id: string, title: string) => {
    await board.locator(`[role=row][data-key="${id}"]`).focus();
    await page.keyboard.press("ArrowRight");
    await place(`Move ${title}`);
    await page.keyboard.press("Enter");
  };
  expect(await titles("To do")).toEqual(["CMP-142", "CMP-147", "CMP-151"]);
  await expect(board.getByRole("region", { name: "In progress" })).toContainText("3 of 2");
  await expect(board.getByRole("region", { name: "In progress" })).toContainText("Over limit");

  // Arrow keys move between cards; Enter opens one.
  await column("To do").getByRole("row").first().focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(log).toHaveText("Opened CMP-147");

  // Keyboard move within a column: Enter on the Move button, arrow to the next place, Enter to drop.
  await startMove("CMP-142", "Add bulk actions to the invoice table");
  await place("Insert between Add bulk actions to the invoice table and Refund email shows the wrong currency");
  await page.keyboard.press("ArrowDown");
  await place("Insert between Refund email shows the wrong currency and Write the import guide");
  await page.keyboard.press("Enter");
  await expect.poll(() => titles("To do")).toEqual(["CMP-147", "CMP-142", "CMP-151"]);
  await expect(log).toHaveText("Moved CMP-142 from todo to todo at 1 (after CMP-147, before CMP-151)");

  // Escape cancels a move.
  await startMove("CMP-151", "Write the import guide");
  await place("Insert after Write the import guide");
  await page.keyboard.press("Escape");
  expect(await titles("To do")).toEqual(["CMP-147", "CMP-142", "CMP-151"]);

  // Keyboard move to another column: Tab reaches the next column, Enter drops at its end.
  await startMove("CMP-151", "Write the import guide");
  await place("Insert after Write the import guide");
  await page.keyboard.press("Tab");
  await place(/^Drop on.*In progress/);
  await page.keyboard.press("Enter");
  await expect.poll(() => titles("In progress")).toEqual(["CMP-138", "CMP-140", "CMP-144", "CMP-151"]);
  await expect(log).toHaveText("Moved CMP-151 from todo to doing at 3 (after CMP-144, before nothing)");

  // Mouse: drag a card onto the empty column, which clears the limit warning.
  await column("In progress").getByRole("row").last().dragTo(column("In review"));
  await expect.poll(() => titles("In review")).toEqual(["CMP-151"]);
  await expect(log).toHaveText("Moved CMP-151 from doing to review at 0 (after nothing, before nothing)");
  // Mouse: drop on the top half of a card to put the dragged card before it.
  const card = (id: string) => board.locator(`[role=row][data-key="${id}"]`);
  const dragBefore = async (id: string, targetId: string) => {
    const target = (await card(targetId).boundingBox())!;
    await card(id).hover();
    await page.mouse.down();
    await page.mouse.move(target.x + 40, target.y + 20, { steps: 8 });
    await page.mouse.move(target.x + 40, target.y + 6, { steps: 4 });
    await page.mouse.up();
  };
  await dragBefore("CMP-144", "CMP-151");
  await expect.poll(() => titles("In review")).toEqual(["CMP-144", "CMP-151"]);
  await expect(board.getByRole("region", { name: "In progress" })).toContainText("2 of 2");
  await expect(board.getByRole("region", { name: "In progress" })).not.toContainText("Over limit");
  await dragBefore("CMP-147", "CMP-140");
  await expect.poll(() => titles("In progress")).toEqual(["CMP-138", "CMP-147", "CMP-140"]);
  await expect(log).toHaveText("Moved CMP-147 from todo to doing at 1 (after CMP-138, before CMP-140)");
  expect(await titles("To do")).toEqual(["CMP-142"]);
  await expect(board.getByRole("region", { name: "In progress" })).toContainText("Over limit");

  // The add button names its column.
  await board.getByRole("button", { name: "Add item to Done" }).click();
  await expect(log).toHaveText("Add item to done");

  // A read-only board has no Move buttons and its cards are not draggable.
  const orders = page.getByRole("region", { name: "Orders, read only" });
  await expect(orders.getByRole("button", { name: /^Move/ })).toHaveCount(0);
  await expect(orders.locator("[draggable=true]")).toHaveCount(0);
  expect(errors).toEqual([]);
});


test("IssueCard: the whole card opens the issue, with one tab stop and readable details", async ({ page }) => {
  const errors = await open(page, "IssueCard", 1100, 950);
  const log = page.getByTestId("log");
  const bug = page.getByRole("article").filter({ hasText: "CMP-147" }).first();
  // Pressing anywhere on the card presses its title button.
  await bug.click({ position: { x: 8, y: 8 } });
  await expect(log).toHaveText("Opened CMP-147");
  await expect(bug.getByRole("button")).toHaveCount(1);
  await expect(bug).toContainText("Overdue");
  await expect(bug).toContainText("Priority: Highest");
  await expect(bug).toContainText("4 comments");
  // A card with href is a link; one without href or onPress has nothing to focus.
  await expect(page.getByRole("link", { name: "Role editor for workspace admins" })).toHaveAttribute("href", "#CMP-138");
  const plain = page.getByRole("article").filter({ hasText: "CMP-151" });
  await expect(plain.locator("a, button")).toHaveCount(0);
  // Inside a Board the card has no frame of its own and the board opens the issue.
  const board = page.getByRole("region", { name: "Sprint board" });
  await expect(board.locator('article[data-variant="plain"]')).toHaveCount(4);
  await board.locator('[role=row][data-key="CMP-140"]').focus();
  await page.keyboard.press("Enter");
  await expect(log).toHaveText("Opened CMP-140");
  expect(errors).toEqual([]);
});

test("InlineEdit: Enter saves, Escape cancels, leaving saves, bad values and failed saves keep the field open", async ({ page }) => {
  const errors = await open(page, "InlineEdit", 1100, 760);
  const log = page.getByTestId("log");
  const read = (label: string) => page.getByRole("button", { name: new RegExp(`^Edit ${label}:`) });
  const field = (label: string) => page.getByRole("textbox", { name: label, exact: true });
  const isFocused = (label: string) => expect(read(label)).toBeFocused();

  // Pressing the value opens the field with the text selected; Enter saves and focus returns to the value.
  await read("Title").click();
  await expect(field("Title")).toBeFocused();
  expect(await field("Title").evaluate((el: HTMLInputElement) => el.selectionEnd! - el.selectionStart!)).toBe("Refund email shows the wrong currency".length);
  await page.keyboard.type("  Refund email uses USD  ");
  await page.keyboard.press("Enter");
  await expect(log).toHaveText('Saved title: "Refund email uses USD"');
  await isFocused("Title");
  await expect(read("Title")).toContainText("Refund email uses USD");

  // Escape cancels and keeps the old value; saving an unchanged value does not call onChange.
  await page.keyboard.press("Enter");
  await page.keyboard.type("Something else");
  await page.keyboard.press("Escape");
  await isFocused("Title");
  await expect(read("Title")).toContainText("Refund email uses USD");
  await page.keyboard.press("Enter");
  await expect(field("Title")).toBeFocused();
  await page.keyboard.press("Enter");
  await isFocused("Title");
  await expect(log).toHaveText('Saved title: "Refund email uses USD"');

  // A required field refuses an empty value and stays open.
  await page.keyboard.press("Enter");
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toHaveText("Title can't be empty.");
  await expect(field("Title")).toBeFocused();
  await page.keyboard.press("Escape");

  // Multiline: Enter adds a line, Ctrl+Enter saves. The empty value shows its placeholder.
  await expect(read("Notes")).toContainText("Add notes");
  await read("Notes").click();
  await page.keyboard.type("First line");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Second line");
  await page.keyboard.press("Control+Enter");
  await expect(log).toHaveText('Saved notes: "First line\\nSecond line"');

  // Validation keeps the field open with a message; fixing it and leaving the field saves.
  await read("Story points").click();
  await page.keyboard.type("lots");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("alert")).toHaveText("Enter a whole number.");
  await field("Story points").fill("8");
  await expect(page.getByRole("alert")).toHaveCount(0);
  await log.click();
  await expect(log).toHaveText('Saved points: "8"');
  await expect(read("Story points")).toContainText("8");

  // The Save and Cancel buttons do what Enter and Escape do.
  await read("Story points").click();
  await field("Story points").fill("13");
  await page.getByRole("button", { name: "Cancel" }).first().click();
  await expect(read("Story points")).toContainText("8");
  await read("Story points").click();
  await field("Story points").fill("13");
  await page.getByRole("button", { name: "Save" }).first().click();
  await expect(log).toHaveText('Saved points: "13"');

  // A save that returns a promise shows "Saving…"; a rejection keeps the field open with the message.
  await read("Team").click();
  await field("Team").fill("fail");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toHaveText("Saving…");
  await expect(page.getByRole("alert")).toHaveText("The server refused that name.");
  await field("Team").fill("Payments");
  await page.keyboard.press("Enter");
  await expect(log).toHaveText('Saved team: "Payments"');
  await expect(read("Team")).toContainText("Payments");

  // Read-only and disabled values can't be opened.
  await expect(read("Created by")).toHaveCount(0);
  await expect(read("Sprint")).toBeDisabled();
  expect(errors).toEqual([]);
});

test("UserPicker: searches, picks one or several people from the keyboard, clears, and respects disabled people", async ({ page }) => {
  const errors = await open(page, "UserPicker", 1100, 760);
  const log = page.getByTestId("log");
  const picker = (label: string) => page.getByRole("button", { name: new RegExp(`^${label}:`) });
  const option = (name: string | RegExp) => page.getByRole("option", { name });
  const search = page.getByRole("searchbox", { name: "Search people" });

  // Opening focuses the search; the current user is listed first, after the option that clears.
  await expect(picker("Assignee")).toHaveAccessibleName("Assignee: Ravi Menon");
  await picker("Assignee").focus();
  await page.keyboard.press("Enter");
  await expect(search).toBeFocused();
  await expect(page.getByRole("option").nth(0)).toHaveText("Unassigned");
  await expect(page.getByRole("option").nth(1)).toContainText("Dana Whitfield (You)");
  await expect(option(/Ravi Menon/)).toHaveAttribute("aria-selected", "true");

  // Typing filters by name or description; arrows and Enter pick, the list closes and focus returns.
  await page.keyboard.type("mei@");
  await expect(page.getByRole("option")).toHaveCount(1);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(log).toHaveText('Picked assignee: ["mei"]');
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(picker("Assignee")).toBeFocused();
  await expect(picker("Assignee")).toHaveAccessibleName("Assignee: Mei Tanaka");

  // The search is cleared the next time, and "Unassigned" clears the choice.
  await picker("Assignee").click();
  await expect(search).toHaveValue("");
  await option("Unassigned").click();
  await expect(log).toHaveText("Picked assignee: []");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(picker("Assignee")).toHaveAccessibleName("Assignee: Unassigned");

  // A search with no match says so; Escape closes without changing anything. A disabled person can't be picked.
  await picker("Reviewer").click();
  await search.fill("zzz");
  await expect(page.getByText("No people found")).toBeVisible();
  await search.fill("ana");
  await expect(option(/Ana Pratama/)).toHaveAttribute("aria-disabled", "true");
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(picker("Reviewer")).toHaveAccessibleName("Reviewer: Unassigned");

  // Multiple: the list stays open while people are ticked, and the closed picker counts them.
  await expect(picker("Watchers")).toHaveAccessibleName("Watchers: Lea Okafor, Mei Tanaka, Ravi Menon, Tomás Reyes");
  await expect(picker("Watchers")).toContainText("+1");
  await expect(picker("Watchers")).toContainText("4 people");
  await picker("Watchers").click();
  await expect(option("Unassigned")).toHaveCount(0);
  await option(/Dana Whitfield/).click();
  await option(/Lea Okafor/).click();
  await expect(page.getByRole("listbox")).toBeVisible();
  await expect(log).toHaveText('Picked watchers: ["mei","ravi","tomas","dana"]');
  // Escape closes the list and keeps everyone picked.
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(picker("Watchers")).toHaveAccessibleName("Watchers: Mei Tanaka, Ravi Menon, Tomás Reyes, Dana Whitfield");

  // A picker that must have someone has no option to clear; read-only and disabled pickers don't open.
  await picker("Owner").click();
  await expect(option("Unassigned")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(picker("Approver")).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Approver" })).toContainText("Lea Okafor");
  await expect(picker("Lead")).toBeDisabled();

  // The avatar-only picker still says who is picked, and works the same way.
  await expect(picker("Card assignee")).toHaveAccessibleName("Card assignee: Lea Okafor");
  await picker("Card reviewer").click();
  await option(/Tomás Reyes/).click();
  await expect(log).toHaveText('Picked card reviewer: ["tomas"]');
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await picker("Teammate").click();
  await expect(page.getByText("Loading people…")).toBeVisible();
  expect(errors).toEqual([]);
});

test("RichTextEditor: formats from the toolbar, the keyboard and typing shortcuts, adds links, and shows saved content safely", async ({ page }) => {
  const errors = await open(page, "RichTextEditor", 1100, 900);
  const log = page.getByTestId("log");
  const editor = (label: string) => page.getByRole("textbox", { name: label, exact: true });
  const comment = editor("Comment");
  const box = page.locator("[data-rich-text]").filter({ has: comment });
  const tool = (name: string) => box.getByRole("button", { name, exact: true });

  // The comment box only offers the tools it was given.
  await expect(box.getByRole("toolbar", { name: "Formatting" }).getByRole("button")).toHaveCount(6);
  await expect(tool("Heading")).toHaveCount(0);

  // Toolbar: Bold applies to the selection, shows as pressed, and typing carries on in the text.
  await comment.click();
  await page.keyboard.type("Hello");
  await page.keyboard.press("ControlOrMeta+a");
  await tool("Bold").click();
  await expect(log).toHaveText("Changed comment: <p><strong>Hello</strong></p> | mentioned: ");
  await expect(tool("Bold")).toHaveAttribute("aria-pressed", "true");
  await expect(comment).toBeFocused();

  // Keyboard shortcut.
  await page.keyboard.press("ControlOrMeta+i");
  await expect(log).toHaveText("Changed comment: <p><strong><em>Hello</em></strong></p> | mentioned: ");
  await expect(tool("Italic")).toHaveAttribute("aria-pressed", "true");

  // Link: an address typed without a protocol gets one; the button then offers to update or remove it.
  await tool("Link").click();
  await page.getByRole("textbox", { name: "Link address" }).fill("example.com/help");
  await page.keyboard.press("Enter");
  await expect(log).toContainText('href="https://example.com/help"');
  await expect(comment).toBeFocused();
  await tool("Link").click();
  await expect(page.getByRole("textbox", { name: "Link address" })).toHaveValue("https://example.com/help");
  await page.getByRole("button", { name: "Remove link" }).click();
  await expect(log).toHaveText("Changed comment: <p><strong><em>Hello</em></strong></p> | mentioned: ");
  await expect(comment).toBeFocused();

  // Clearing the editor gives an empty string and brings the placeholder back.
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Backspace");
  await expect(log).toHaveText("Changed comment:  | mentioned: ");
  await expect(comment.locator("p.is-editor-empty")).toHaveAttribute("data-placeholder", "Add a comment");

  // Typing shortcuts: "- " starts a list. "## " does nothing here, because headings are not among this editor's tools.
  await page.keyboard.type("- one");
  await page.keyboard.press("Enter");
  await page.keyboard.type("two");
  await expect(log).toHaveText("Changed comment: <ul><li><p>one</p></li><li><p>two</p></li></ul> | mentioned: ");
  await expect(tool("Bulleted list")).toHaveAttribute("aria-pressed", "true");
  await tool("Bulleted list").click();
  await expect(comment).toBeFocused();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Backspace");
  await page.keyboard.type("## not a heading");
  await expect(log).toHaveText("Changed comment: <p>## not a heading</p> | mentioned: ");

  // Undo works from the keyboard even though this editor has no Undo button.
  await expect(tool("Undo")).toHaveCount(0);
  await page.keyboard.type("!");
  await expect(log).toHaveText("Changed comment: <p>## not a heading!</p> | mentioned: ");
  await page.keyboard.press("ControlOrMeta+z");
  await expect(log).not.toContainText("!");

  // Mentions: "@" opens the people list, typing filters it, arrows and Enter pick, and the id is saved.
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.press("Backspace");
  await page.keyboard.type("Ask @");
  const people = page.getByRole("listbox", { name: "People to mention" });
  await expect(people.getByRole("option")).toHaveCount(5);
  await page.keyboard.type("me");
  await expect(people.getByRole("option")).toHaveText([/Ravi Menon/, /Mei Tanaka/]);
  await expect(people.getByRole("option").nth(0)).toHaveAccessibleName("Ravi Menon ravi@company.com");
  await expect(people.getByRole("option").nth(0)).toHaveAttribute("aria-selected", "true");
  await expect(comment).toHaveAttribute("aria-activedescendant", /mention-0$/);
  await page.keyboard.press("ArrowDown");
  await expect(people.getByRole("option").nth(1)).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Enter");
  await expect(people).toHaveCount(0);
  await expect(comment.locator('[data-type="mention"]')).toHaveText("@Mei Tanaka");
  await expect(log).toContainText('data-id="mei"');
  await expect(log).toContainText("| mentioned: mei");
  await expect(comment).toBeFocused();

  // Escape closes the list and leaves the text; a name with no match shows no list; the button and a click also work.
  await page.keyboard.type("and @r");
  await expect(people.getByRole("option")).toHaveCount(3);
  await page.keyboard.press("Escape");
  await expect(people).toHaveCount(0);
  await page.keyboard.type(" @zzz");
  await expect(people).toHaveCount(0);
  await tool("Mention someone").click();
  await people.getByRole("option", { name: /Lea Okafor/ }).click();
  await expect(log).toContainText("| mentioned: mei,lea");
  await expect(comment).toBeFocused();

  // A saved mention shows in the read-only view.
  await expect(editor("Saved description").locator('[data-type="mention"]')).toHaveText("@Lea Okafor");

  // The toolbar is one tab stop; arrows move between its buttons.
  await tool("Bold").focus();
  await page.keyboard.press("ArrowRight");
  await expect(tool("Italic")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(tool("Code")).toBeFocused();

  // The full editor: headings, undo and redo, and a checklist that can be ticked.
  const description = editor("Description");
  const full = page.locator("[data-rich-text]").filter({ has: description });
  await expect(full.getByRole("button", { name: "Undo" })).toBeDisabled();
  await description.locator("h2").click();
  await expect(full.getByRole("button", { name: "Heading", exact: true })).toHaveAttribute("aria-pressed", "true");
  await full.getByRole("button", { name: "Subheading" }).click();
  await expect(log).toContainText("<h3>What happens</h3>");
  await full.getByRole("button", { name: "Undo" }).click();
  await expect(log).toContainText("<h2>What happens</h2>");
  await full.getByRole("button", { name: "Redo" }).click();
  await expect(log).toContainText("<h3>What happens</h3>");
  await description.getByRole("checkbox").nth(1).check();
  await expect(log).toContainText('data-checked="true" data-type="taskItem"><label><input type="checkbox" checked="checked"><span></span></label><div><p>Fix the template');

  // Read only: formatted text, no toolbar, not editable, and nothing outside the allowed formats survives.
  const saved = editor("Saved description");
  await expect(saved).toHaveAttribute("contenteditable", "false");
  await expect(saved).toHaveAttribute("aria-readonly", "true");
  await expect(page.locator("[data-rich-text][data-readonly]").getByRole("toolbar")).toHaveCount(0);
  await expect(saved.getByRole("link", { name: "link" })).toHaveAttribute("href", "https://example.com");
  await expect(saved.locator("script, [onclick]")).toHaveCount(0);
  await expect(saved).toContainText("Last line");
  expect(await page.evaluate(() => (window as any).__xss)).toBeUndefined();

  // An error is tied to the editor; a disabled editor can't be typed in.
  await expect(editor("Steps to reproduce")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("alert")).toHaveText("Add at least one step.");
  await expect(editor("Resolution")).toHaveAttribute("contenteditable", "false");
  expect(errors).toEqual([]);
});

test("IssueDetailTemplate: edits the title and description, reassigns, and posts a comment that mentions someone", async ({ page }) => {
  const errors = await open(page, "IssueDetailTemplate", 1280, 1180);

  // The title is the page's heading and is edited in place.
  await page.getByRole("button", { name: /^Edit Title:/ }).click();
  await page.keyboard.type("Refund email uses USD");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Refund email uses USD");

  // The description is read-only until Edit is pressed; Cancel drops the change and Save keeps it.
  const description = page.getByRole("region", { name: "Description" });
  await expect(description.getByRole("textbox")).toHaveAttribute("contenteditable", "false");
  await description.getByRole("button", { name: "Edit" }).click();
  await expect(description.getByRole("textbox")).toBeFocused();
  await page.keyboard.type(" Dropped.");
  await description.getByRole("button", { name: "Cancel" }).click();
  await expect(description).not.toContainText("Dropped.");
  await description.getByRole("button", { name: "Edit" }).click();
  await expect(description.getByRole("textbox")).toBeFocused();
  await page.keyboard.type(" Kept.");
  await description.getByRole("button", { name: "Save description" }).click();
  await expect(description.getByRole("textbox")).toHaveAttribute("contenteditable", "false");
  await expect(description).toContainText("Kept.");

  // Details: reassign to yourself and change the status.
  await page.getByRole("button", { name: "Assignee: Ravi Menon" }).click();
  await page.getByRole("option", { name: /Dana Whitfield/ }).click();
  await expect(page.getByRole("button", { name: "Assignee: Dana Whitfield" })).toBeVisible();
  await page.getByRole("button", { name: /Status/ }).click();
  await page.getByRole("option", { name: "In review" }).click();
  await expect(page.getByRole("button", { name: /Status/ })).toContainText("In review");

  // Comments: the button is off until something is typed; a mention is saved, shown in the feed and added to the watchers.
  const comments = page.getByRole("region", { name: "Comments" }).first();
  const post = comments.getByRole("button", { name: "Comment", exact: true });
  await expect(post).toBeDisabled();
  await expect(page.getByRole("button", { name: /^Watchers:/ })).toHaveAccessibleName("Watchers: Dana Whitfield, Lea Okafor");
  await comments.getByRole("textbox", { name: "Add a comment" }).click();
  await page.keyboard.type("Can you check this @Mei");
  await page.keyboard.press("Enter");
  await post.click();
  const feed = comments.getByRole("listitem");
  await expect(feed).toHaveCount(3);
  await expect(feed.first()).toContainText("Dana Whitfield commented");
  await expect(feed.first().locator('[data-type="mention"]')).toHaveText("@Mei Tanaka");
  await expect(page.getByRole("button", { name: /^Watchers:/ })).toHaveAccessibleName("Watchers: Dana Whitfield, Lea Okafor, Mei Tanaka");
  await expect(comments.getByRole("textbox", { name: "Add a comment" })).toHaveText("");
  await expect(post).toBeDisabled();
  expect(errors).toEqual([]);
});
