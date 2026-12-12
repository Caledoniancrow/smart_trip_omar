# Smart Trip Planner

A single-page React app for planning a trip day by day. Each day is a column of activities. Totals, the budget and warnings update as you plan. It works offline and keeps your changes in sync with a mock server.

Author: Omar Amgad
Course: SW302 User Interface Development, Assignment 3
Repository: https://github.com/Caledoniancrow/smart_trip_omar

## Features

- **Days:** add, rename (inline) and archive day columns. The trip starts with a 6-day Egypt plan and an "Unscheduled Ideas" column.
- **Activities:** view, add, edit and delete activities. Each has a title, notes, duration, cost and tags (Transit, Food, Sightseeing, Hotel, Shopping).
- **Drag and drop:** reorder activities and move them between days with HTML5 drag and drop. Alt + arrow keys do the same from the keyboard.
- **Totals:** each column shows its time and cost. Days over 12 hours get an "Overpacked day" warning. The header shows total spend against an editable budget.
- **Currency:** show costs in L.E., USD or EUR. Costs are stored in L.E., and USD and EUR use fixed sample rates (50 and 54 L.E.).
- **Search and tag filters:** both are kept in the URL, for example `?tag=Food&q=museum`.
- **Undo and redo:** up to 50 steps, with buttons and keyboard shortcuts.
- **Offline first:** the trip is saved in localStorage. Changes are queued and sent to a Mock Service Worker server with optimistic updates.
- **Errors and conflicts:** a 500 error rolls the change back and shows a toast. A 409 conflict opens a dialog that marks every field that differs, including the day, so you can keep your version or use the server's.
- **Light and dark theme**, an error screen with recovery, loading skeletons and empty states.

## Setup

You need Node.js 20.19 or newer (Vite 8 requires it).

```bash
npm install
npm run dev
```

Open the address Vite prints, usually http://localhost:5173.

| Script            | What it does                                  |
| ----------------- | --------------------------------------------- |
| `npm run dev`     | Starts the development server                 |
| `npm run build`   | Builds the production files into `dist/`      |
| `npm run preview` | Serves the built `dist/` folder               |
| `npm run lint`    | Runs ESLint (React, hooks and jsx-a11y rules) |
| `npm run format`  | Formats the code with Prettier                |

## Seeding 500+ activities

Open **Testing tools** in the toolbar and press **Load 520 demo activities**, then confirm. This replaces the trip with 520 activities spread over 7 columns, so every column is virtualized. **Reset to the sample trip** brings the Egypt plan back.

## Testing the sync

The **Testing tools** menu also controls the mock server:

- **Mock server:** Normal, Server error 500, Conflict 409 or Offline.
- **Network delay:** 0.2 s, 0.7 s or 2 s.
- **Sync now** sends any changes that are waiting.
- **Test the error screen** makes the board throw an error, so you can see the error screen and its "Show the board again" button.

In Conflict 409 mode, the first change to each activity or day comes back as "edited on phone", so the conflict dialog can be tested. Move an activity to another day to see the Day row marked as different too.

## Keyboard shortcuts

| Action                    | Keys                                        |
| ------------------------- | ------------------------------------------- |
| Undo                      | Ctrl or Cmd + Z                             |
| Redo                      | Ctrl or Cmd + Y, or Ctrl or Cmd + Shift + Z |
| New activity              | Ctrl or Cmd + N, or Alt + N                 |
| Move the focused activity | Alt + arrow keys                            |
| Close a dialog            | Escape                                      |

Shortcuts are ignored while typing in a field. Chrome keeps Ctrl + N for a new window, so Alt + N also works.

## Folder structure

```
src/
  components/   ItineraryBoard, DayColumn, ActivityCard, ActivityDetailModal, ConflictModal,
                Header, Toolbar, ConfirmDialog, InlineEditor, ErrorBoundary, Toast,
                plus ModalFrame, Icon, NileScene and BoardSkeleton
  context/      TripProvider.jsx, tripReducer.js, TripContext.js
  mocks/        handlers.js, browser.js, settings.js
  services/     api.js, storage.js
  utils/        validators.js, helpers.js, focus.js
  data/         sampleTrip.js
  App.jsx
  main.jsx
docs/           accessibility report, performance notes, build output
```

## Documentation

- [Accessibility report](docs/accessibility-report.md), with the axe-core results in [axe-results.json](docs/axe-results.json)
- [Performance notes](docs/performance.md), with the [Chrome Performance trace](docs/performance-trace.png) of 520 activities
- [Build chunks](docs/build-chunks.png)

## Architecture and trade-offs

**Component hierarchy.** `App` wraps everything in `TripProvider`. Inside it, `Planner` holds the screen-level state: the open dialog, the theme, the currency and the filters. It renders `Header`, `Toolbar` and `ItineraryBoard`, and `ItineraryBoard` renders one `DayColumn` per day, each with its `ActivityCard`s. `ErrorBoundary` wraps only the board, so a crash there keeps the header and toolbar usable. Dialogs share one `ModalFrame` for the focus trap and Escape key.

**State with useReducer and Context.** The whole trip lives in one reducer in `tripReducer.js`, and `TripProvider` shares it through Context. Every change is an action that returns a new state, which makes undo, redo and rollback simple. The cost is that every consumer renders again when the context value changes. To limit that, `ActivityCard` and `DayColumn` are memoized, and the handlers passed to them are stable `useCallback` functions. A library such as Zustand could subscribe to slices of state, but the brief allows only the listed libraries.

**URL synchronization.** The search text and tags are `useState` values that start from `window.location.search`. One effect writes them back with `history.replaceState`, and a `popstate` listener reads them again when the user goes back or forward. Filtering never changes the trip itself: the board computes the visible cards with `useMemo`, so clearing a filter brings everything back.

**Optimistic updates and rollback.** After each change, the reducer compares the cards and columns before and after and records only what changed in a queue entry. The screen updates at once. 300 ms later, the provider sends the first entry to the mock server. A 200 marks it synced and saves the new versions. A 500 restores the "before" copies, drops that change's undo step and shows a toast. A 409 opens the conflict dialog, where "Keep My Version" takes the server's version number and sends again, and "Use Server Version" applies the server's copy. One format serves sync, undo and rollback, so there is no separate rollback code per action. In normal mode the server uses last-write-wins, which never blocks the user.

**Performance.** Columns with more than 30 cards are windowed: only the visible rows plus 4 extra are rendered, so 520 activities need about 63 cards in the DOM. Windowing assumes a fixed card height (124 px plus a 12 px gap), so long titles are cut off on the card and shown in full in the details dialog. Totals use `useMemo`, and the two dialogs load with `React.lazy`, which keeps them out of the first bundle. A Chrome trace found two more costs, now fixed: decorative animations repainted every frame, so they stop within five seconds, and a search could switch windowing off in a large column.

**A debugging challenge.** In a virtualized column, the orange drop line first appeared in the wrong place once the column was scrolled. I had subtracted `scrollTop` from its position, but the line is positioned inside the scrolling list, so it already moves with the content and was being shifted twice. The pointer maths needed the opposite: the drop index comes from the pointer position plus `scrollTop`, minus the list padding. Keeping one formula for "pointer to index" and another for "index to pixels" fixed both.

**Other choices.** localStorage is synchronous and limited to about 5 MB, but 520 activities fit easily. Loading waits 400 ms so the skeleton is visible. A timer retries the sync every 45 seconds and the `online` event retries at once. The mock server is loaded with a dynamic import before the app starts, so the deployed demo works without a backend.

## Credits

- Fonts: Young Serif and Atkinson Hyperlegible Next, both under the SIL Open Font License 1.1 (`src/assets/fonts/OFL.txt`).
- The header illustration and icons are original SVG.
