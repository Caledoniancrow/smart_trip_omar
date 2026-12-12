# Performance

## Chrome Performance trace with 520 activities

![Chrome DevTools Performance panel recording the board with 520 activities](performance-trace.png)

Recorded in the Chrome 158 Performance panel on the development build, so React's own Scheduler and Components tracks appear above the main thread. Before recording, Testing tools > "Load 520 demo activities" filled the board. The recording covers dragging one activity from Day 1 to Day 2, moving one with Alt + Right, and scrolling a virtualized column. The `sync` requests and the service worker thread show the save that follows each move.

- [The drop, zoomed in](performance-trace-drop.png): the `Event: drop` task, then React's render and commit.
- [The same steps before the animation fix](performance-trace-before.png): rendering never stops.

## Measurements

| What                                           | Result                                       |
| ---------------------------------------------- | -------------------------------------------- |
| Activity cards in the DOM with 520 loaded      | 63                                           |
| Start dragging an activity                     | 88 to 144 ms (the app's handler: 7 to 12 ms) |
| Drop an activity on another day                | 24 to 56 ms                                  |
| Move an activity with Alt + Right              | 32 to 40 ms                                  |
| Type a search letter that shrinks every column | 112 ms before the fix, 32 to 48 ms after     |
| Open the first activity, then another one      | 104 to 144 ms, then 48 ms                    |
| Main thread busy during the recording          | 87% before the fix, 44% after                |

Interaction times come from Chrome's Event Timing API, the same measurement as INP, on the production build (`npm run build`, then `npm run preview`) over three runs. Most of the drag start is Chrome drawing the drag image. The busy share comes from the trace's Summary tab: rendering, scripting, system and painting time against the length of the recording.

## Analysis

With 520 activities, the first cost is the DOM. Each day column holds about 74 cards, so it is windowed: only the rows inside its 560-pixel viewport plus 4 rows of overscan are rendered, and two spacer items keep the scrollbar height true. The page keeps 63 cards instead of 520.

The second cost is re-rendering. `ActivityCard` is wrapped in `React.memo`, its `onEdit`, `onMove` and `onDelete` callbacks come from `useCallback`, and `DayColumn` compares its card lists item by item, so a drop renders only the two columns involved. Column and trip totals are `useMemo` values.

The trace found a third cost. The main thread was busy for 87% of the recording, even between interactions, because the overpacked badges and the header scene ran infinite CSS animations, and the badge's `box-shadow` pulse repainted every frame. The animations now stop within five seconds, which cut rendering from 2,724 ms to 999 ms over the same steps and also meets WCAG 2.2.2.

Measuring search found a fourth. A letter that left fewer than 30 matches per column switched windowing off and mounted about 170 cards at once, taking 112 ms. Columns now stay windowed whenever they contain more than 30 cards, so the same keystroke takes 32 to 48 ms.

The two modals are lazy chunks of 6.2 kB and 3.1 kB, so the first open takes about 0.1 s and later opens about 48 ms.

## Build output

![npm run build output with the code-split chunks](build-chunks.png)
