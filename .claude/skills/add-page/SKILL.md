---
name: add-page
description: Add a frontend page together with its tests. Use when asked to add, create or build a page or feature in the frontend.
---

## Steps

1. Read the rules of the new page, and ask if one isn't clear. Look at how existing pages are implemented, and if there is anything you can reuse.
2. First write the tests, run them with "npm run check" and see them fail, then build the page. Every filter has a visible label, old data stays on screen while new data loads, and going back keeps what the user searched or filtered.
3. List every rule of the page, also the ones that come from CLAUDE.md. Next to each one, write the test that proves it. If a rule has no test, write one. Show me this list at the end.
4. Look for text where it should be, for example inside the table and not on the whole page. Click every button in a test, don't only check that it's there. Test how the new page interacts with the rest of the app.
5. Plant bugs for the new rules, with the plant-bugs skill.
6. Open the page in the browser and use it like a user would. If you can't, say so, and never say that it works on screen.
7. Run "npm run build", "npm run check" and then "npm run bugs".
