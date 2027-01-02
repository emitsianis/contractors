# Payroll

## Commands

- Run the app: `npm run dev`
- Before the work is done, `npm run check` must pass, and `npm run bugs` must catch every planted bug.

## API

- Validate API input with zod, and use the parsed result instead of the raw data.
- Wrong input returns a 400 with the errors per field, like `{ "errors": { "title": "Title is required" } }`. An id that does not exist returns a 404. Other errors are 500.
- Input that looks right but can not exist must not pass validation, for example `2026-13-05`.
- Lists come in the same order every time: every `ORDER BY` ends with `id`.

## Code and tests

- Every new endpoint comes with tests. API tests go in `checks/`, page tests go next to the page.
- Plant a bug in `harness/bugs.ts` for each new rule, and see it caught.
- Before writing a function, component, type, validation rule or query, search for an existing one and import it. A small change to make it fit is fine, if everything that uses it still works.
- If it is inside another feature's file, move it to a shared file first. Never copy code between files, and don't add options that nothing uses yet.
- Write a comment only for what the code can't say: why it's done this way, or what breaks without it. The reader has never seen our chat or the old code, so never mention the task, a past bug or what you changed. If a comment explains what the code does, use a better name instead.
  - Good: "Offline it must fail, not wait and run payroll later."
  - Bad: "Loop over the months", "This is the bug we fixed".

## Boundaries

- Ask before changing `db/schema.sql`.
- Don't add new libraries.
- Don't modify or create files that have nothing to do with the task.
- Never change an existing test just to make it pass.
- Never run `npm run db:reset`.
- Before you finish, look for what you didn't check. Check what you can: if the test data doesn't have the case, add it inside the test and remove it after. Tell me only what is left and why.
