# Accessibility report

Target: WCAG 2.2 AA, with 0 critical or serious axe violations.

## How it was checked

- **axe-core 4.14.1** ran in **Chrome 158** against the production build (`npm run build`, then `npm run preview`) in 16 states: both themes, every dialog, the empty search, over budget, the error screen, the error toast, 520 virtualized activities and a 375 px phone. The rules used were the `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` and `best-practice` tags. The raw output is in `axe-results.json`.
- In a real browser, axe also checks colour contrast. It could not decide 8 header texts, because they sit on a gradient over the illustration, so those were measured pixel by pixel (see below).

## Results

| State                              | Rules passed | Violations | Critical or serious |
| ---------------------------------- | ------------ | ---------- | ------------------- |
| Board, light theme                 | 47           | 0          | 0                   |
| Board, dark theme                  | 47           | 0          | 0                   |
| Activity details                   | 50           | 0          | 0                   |
| New activity form                  | 48           | 0          | 0                   |
| New activity form with errors      | 48           | 0          | 0                   |
| Form with errors, dark theme       | 48           | 0          | 0                   |
| Delete confirmation                | 48           | 0          | 0                   |
| Conflict dialog (409), light theme | 53           | 0          | 0                   |
| Conflict dialog (409), dark theme  | 53           | 0          | 0                   |
| Error toast after a 500 rollback   | 47           | 0          | 0                   |
| Over budget                        | 47           | 0          | 0                   |
| Search with no results             | 47           | 0          | 0                   |
| Testing tools open                 | 47           | 0          | 0                   |
| Error screen                       | 43           | 0          | 0                   |
| 520 activities, virtualized        | 48           | 0          | 0                   |
| Board on a 375 px phone            | 47           | 0          | 0                   |

The first Chrome run found one serious problem that the earlier jsdom run never reached, because it only shows after a failed save: the toast list put `role="alert"` on its `<li>` items, which broke the list (`list`, serious) and gave `<li>` a role it cannot have (`aria-allowed-role`, minor). The toasts are now `<div role="alert">` elements, and the rerun found no violations.

At 375 px the page does not scroll sideways (WCAG 1.4.10). Only the board scrolls, inside its own region.

## Colour contrast (WCAG 1.4.3 and 1.4.11)

### Header texts on the gradient

axe marks these as "needs review". Each ratio below is the worst case over every background pixel behind the text, measured in Chrome with the text hidden and checked with the WCAG formula.

| Text                               | Light   | Dark    | Needed           |
| ---------------------------------- | ------- | ------- | ---------------- |
| "Smart Trip Planner"               | 5.97:1  | 8.32:1  | 4.5:1            |
| Trip title (48 px)                 | 4.81:1  | 6.55:1  | 3:1 (large text) |
| Activity count and planned time    | 6.24:1  | 8.63:1  | 4.5:1            |
| Budget panel (spend, budget, left) | 6.70:1+ | 9.52:1+ | 4.5:1            |

### Theme tokens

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

All text is 4.5:1 or more (large text 3:1 or more), and borders of controls are 3:1 or more.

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

- **Focus traps:** `ModalFrame.jsx` moves the focus into the dialog, keeps Tab and Shift + Tab inside it, closes on Escape and returns the focus to the button that opened it. `ActivityDetailModal`, `ConflictModal` and `ConfirmDialog` all use it.
- **Live announcements:** an `aria-live="polite"` region reads out moves ("Moved Karnak Temple to Day 4: Valley of the Kings, position 1 of 4."), additions, deletions and archives. The filter result count and the budget message are `role="status"`. Each column header keeps an empty `role="status"` region, so the overpacked warning is announced with the day's name when it appears. Failed saves are announced by a `role="alert"` toast.
- **Drag and drop has a keyboard path:** every move that works with the mouse also works with Alt + arrow keys.
- **Colour is never the only signal:** the overpacked warning has an icon and text, the conflict table marks different rows with a "Different" badge, and errors are written out in words.
- **Forms:** every field has a visible label. Errors are linked with `aria-describedby` and `aria-invalid`, and the focus moves to the first invalid field.
- **Motion:** decorative animations (the header scene and the overpacked badge) stop within five seconds (WCAG 2.2.2), and `prefers-reduced-motion: reduce` turns all animations and transitions off.
