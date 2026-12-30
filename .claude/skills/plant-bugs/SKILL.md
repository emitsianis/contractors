---
name: plant-bugs
description: Plant bugs to prove that the tests notice when a rule breaks. Use after adding or changing a rule in an endpoint, a page or a bug fix, or when asked to plant a bug.
---

## Steps

1. For each new rule, plant one bug in `harness/bugs.ts` that breaks it, and run `npm run bugs`.
2. If a bug escapes, find out why:
   - A check is missing: write it.
   - The bug changes nothing a user could see: remove it, and tell me at the end.
3. A line that starts with `?` means the bug was not tested: fix its `find` text. Never change the real code for that, make the `find` text longer until it matches only once.
