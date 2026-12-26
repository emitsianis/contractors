# Payroll

A small contractor payroll app. You write the parts worth knowing, the boring
parts are ready.

    npm run dev        app on http://localhost:5180, API on 3100
    npm run check      types, lint and the API checks
    npm run db:reset   fresh data (deletes your changes)

Postgres runs in the `iv-postgres` container: `docker start iv-postgres`.

## Features, each with one harness piece

| # | Feature | You practise | Harness piece |
|---|---------|--------------|---------------|
| 1 | Contractors list with search | joins, API, TanStack Query | **Gate**: checks decide what is done |
| 2 | Add and edit a contract | forms, mutations, validation | **Test the checks**: plant bugs, see which ones get through |
| 3 | Payments with filters and totals | GROUP BY, URL state | **Context**: a CLAUDE.md, same AI task with and without it |
| 4 | Run payroll, never pay twice | transactions, constraints | **Enforcement**: a hook and CI run the checks, so skipping is impossible |
| 5 | Login and roles | auth, permissions | **AI reviewer**: planted bugs, count hits and false alarms |
| 6 | Ask about payments in plain English | LLM API, safe SQL | **Evals**: about 20 questions with known answers, scored on every change |

Features 1 and 2: you write them. From 3 on, AI writes the repeated parts and
the harness has to catch its mistakes.
