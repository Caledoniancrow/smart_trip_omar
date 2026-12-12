# Performance

## Measurements

The 520 demo activities were loaded with Testing tools, then "Load 520 demo activities". The React `<Profiler>` measured the app in development mode on a jsdom page.

| What                                                             | Result                              |
| ---------------------------------------------------------------- | ----------------------------------- |
| Activity cards in the DOM with 520 loaded                        | 63 (about 9 per day column)         |
| Moving one activity with Alt + Right, React's actual render time | 15.3 ms on average over 5 moves     |
| The same move with nothing memoized (React's base time)          | 47.3 ms                             |
| Typing a search with 520 loaded                                  | 57.3 ms (most visible cards change) |

Add a Chrome screenshot here as `docs/profiler.png`. In Chrome DevTools, open React Profiler or Performance, load the 520 demo activities, record one drag between days, and take the screenshot.

![Build chunks](build-chunks.png)

## Analysis

With 520 activities, the biggest cost would be the DOM itself. Each day column holds about 74 activities, so a column with more than 30 cards switches to windowing. Only the rows inside its 560-pixel viewport, plus 4 rows of overscan, are rendered. Two spacer list items keep the scrollbar height true. That keeps the page at 63 cards instead of 520, so scrolling and drag-over stay smooth.

The second cost is re-rendering. `ActivityCard` is wrapped in `React.memo`, and `DayColumn` uses a comparator that checks its card lists item by item. The handlers come from `useCallback` and read the latest state through a ref, so they keep the same identity between renders. When one card moves, only the two columns involved render again. The Profiler shows 15.3 ms for that render, against a base time of 47.3 ms for rendering everything. Column totals and the trip totals are `useMemo` values, so they are only recalculated when their cards change.

Search is the slowest action, because most visible cards really are different afterwards, so memo cannot skip them.

The bundle splits the two modals into their own chunks with `React.lazy`. `ActivityDetailModal` is 6.2 kB and `ConflictModal` is 2.9 kB, and they load on first use. The mock server is imported dynamically in `main.jsx`, so it is a separate 440 kB chunk and not part of the 269 kB app bundle.
