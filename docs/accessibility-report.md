# Accessibility report

Target: WCAG 2.1 AA, with 0 critical or serious axe violations.

## How it was checked

- **axe-core 4.10.2** ran against the rendered app in seven states. The rules used were the `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` and `best-practice` tags. The raw output is in `axe-results.json`.
- These runs used jsdom, a browser-like page without a real screen. jsdom cannot paint colours, so axe marks `color-contrast` as "incomplete" there. Contrast was measured separately from the colour tokens in `src/index.css` (see below).
- Re-run the check in Chrome with the axe DevTools extension and add the screenshot here as `docs/axe-devtools.png`.

## Results

| State                           | Rules passed | Violations | Critical or serious |
| ------------------------------- | ------------ | ---------- | ------------------- |
| Board, light theme              | 40           | 0          | 0                   |
| Add activity dialog             | 43           | 0          | 0                   |
| Add activity dialog with errors | 43           | 0          | 0                   |
| Delete confirm dialog           | 43           | 0          | 0                   |
| Conflict dialog (409)           | 48           | 0          | 0                   |
| Board, dark theme               | 40           | 0          | 0                   |
| 520 activities, virtualized     | 40           | 0          | 0                   |

The first run found one moderate `region` problem: the toolbar controls were outside any landmark. The toolbar is now a `<section aria-label="Search, filters and tools">`, and the hidden hint, the live region and the toasts sit inside `<main>`. The rerun found no violations.

## Colour contrast (WCAG 1.4.3 and 1.4.11)

These ratios were calculated from the hex values of the theme tokens:

| Pair                                    | Light   | Dark    |
| --------------------------------------- | ------- | ------- |
| Body text (`ink` on `paper`)            | 12.27:1 | 13.93:1 |
| Muted text on cards                     | 7.51:1  | 7.17:1  |
| Button text (`on-nile` on `nile`)       | 8.02:1  | 8.06:1  |
| Header text (`on-band` on `band`)       | 7.12:1  | 10.41:1 |
| Tag text (`tag-ink` on `tag`)           | 8.52:1  | 8.35:1  |
| Warning text on cards                   | 5.92:1  | 5.70:1  |
| Input borders (`line-strong` on `card`) | 3.88:1  | 3.58:1  |

All text is 4.5:1 or more, and borders of controls are 3:1 or more.

## Keyboard map

| Action                                                   | Keys                                                         |
| -------------------------------------------------------- | ------------------------------------------------------------ |
| Skip to the board                                        | Tab once, then Enter on "Skip to the board"                  |
| Open an activity                                         | Tab to its title, then Enter                                 |
| Move an activity up, down or to the next or previous day | Alt + arrow keys on its title                                |
| New activity                                             | Ctrl + N, Cmd + N or Alt + N                                 |
| Undo and redo                                            | Ctrl or Cmd + Z, Ctrl or Cmd + Y, or Ctrl or Cmd + Shift + Z |
| Rename a day or the budget                               | Enter on it, type, then Enter to save or Escape to cancel    |
| Close any dialog                                         | Escape                                                       |

Shortcuts are ignored while the focus is in a text field, so typing a "z" never undoes anything. Chrome keeps Ctrl + N for a new window, so Alt + N is there as well.

## What the code does for each requirement

- **Focus traps:** `ModalFrame.jsx` moves the focus into the dialog, keeps Tab and Shift + Tab inside it, closes on Escape and returns the focus to the button that opened it.
- **Live announcements:** an `aria-live="polite"` region reads out moves ("Moved Karnak Temple to Day 4: Valley of the Kings, position 1 of 4."), additions, deletions and archives. The filter result count and the budget message are `role="status"`.
- **Drag and drop has a keyboard path:** every move that works with the mouse also works with Alt + arrow keys.
- **Colour is never the only signal:** the overpacked warning has an icon and text, the conflict table marks different rows with a "Different" badge, and errors are written out in words.
- **Forms:** every field has a visible label. Errors are linked with `aria-describedby` and `aria-invalid`, and the focus moves to the first invalid field.
- **Motion:** `prefers-reduced-motion: reduce` turns off the animations and transitions.
