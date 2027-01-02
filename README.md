# Payroll

A small contractor payroll app, and a place to test one question:
**what makes an AI agent write code I can trust?**

I built the first features by hand. Then I let agents build the next ones, and
measured whether a `CLAUDE.md`, skills and planted bugs change what they deliver.

![The payments page](docs/payments.png)

## What I found

| Experiment                                                         | Without  | With             | What really changed                                    |
| ------------------------------------------------------------------ | -------- | ---------------- | ------------------------------------------------------ |
| [`CLAUDE.md`](experiments/README.md#1-does-a-claudemd-help)        | 8 of 10  | 9, then 10 of 10 | Wrong input is refused, in the format the app uses     |
| [A skill for endpoints](experiments/README.md#2-does-a-skill-help) | 10 of 11 | 10 of 11         | Same score, but tests came first and bugs were planted |
| [Two agents at once](experiments/README.md#3-two-agents-at-once)   |          |                  | A very short task was enough for a good page           |

The scores come from hidden tests that the agents never saw. Each run was done
**once**, so read them as examples, not as proof.

**[Read the experiments →](experiments/README.md)**

What I took from them:

- **A `CLAUDE.md` doesn't make the agent smarter.** It makes it do things your way.
- **A skill is for the steps an agent skips by itself**, like seeing the test fail first.
- **Green tests are not enough.** One test looked for "paid" and found it in a
  dropdown, not in the table. Only a planted bug showed it.
- **Use the page yourself.** No test noticed that the layout moved between tabs.
- **A hook needs testing too.** My first one didn't let an agent stop while the
  checks were red. But the agent was right to stop: it was waiting for my answer.
  Now the hook blocks it once, so it knows about the problem, and CI catches the rest.

## How the agents are kept honest

| Piece                              | What it does                                                                              |
| ---------------------------------- | ----------------------------------------------------------------------------------------- |
| [`CLAUDE.md`](CLAUDE.md)           | The rules an agent can't see in the code                                                  |
| [`.claude/skills`](.claude/skills) | The steps for a new endpoint, a new page, and planting bugs                               |
| `npm run check`                    | Types, lint, 58 API tests and 47 page tests                                               |
| `npm run bugs`                     | Breaks a copy of the code in 69 ways, one at a time, and shows which bugs no test notices |
| [A hook](.claude/settings.json)    | Runs the check when an agent says it's done, and sends it back once if something fails    |
| [CI](.github/workflows/check.yml)  | Runs the same check on GitHub, on every push to `main` and every pull request             |

`npm run bugs` is mutation testing with bugs picked by hand, in
[`harness/bugs.ts`](harness/bugs.ts):

```text
caught   Try again does nothing on the payments page (page test)
caught   the payments table shows no status (page test)

0 of 69 bugs escaped
```

## The app

Contractors with search, contracts you can add and edit, and payments with
filters. There is also an endpoint for the totals per month and currency.

Running payroll for a month creates one payment for each active contract. The
month is unique in the database, so two people clicking at the same moment can't
pay everyone twice. The run and its payments are saved in one transaction, so a
failure halfway saves nothing and it's safe to try again.

React 19, TanStack Query, Tailwind, Express 5, Zod and PostgreSQL, in TypeScript.
The SQL is written by hand, without an ORM.

### Who wrote what

| Part                                                                                                                     | Written by                    |
| ------------------------------------------------------------------------------------------------------------------------ | ----------------------------- |
| Contractors list, adding and editing contracts, totals query, running payroll (tables and endpoint)                      | Me                            |
| Payments endpoint and page, contractor endpoint and page, payroll page                                                   | Agents, reviewed by me        |
| `CLAUDE.md` and the skills                                                                                               | Me, with feedback from Claude |
| Setup, styling, test data, the contracts table, the bug runner, the payroll API tests, the hidden tests, the hook and CI | Claude                        |

### Run it

You need Node 24 and Docker.

```bash
docker run -d --name iv-postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:16
npm install
cp .env.example .env
npm run db:reset
npm run dev
```

The app is on http://localhost:5180.

| Command            |                                                          |
| ------------------ | -------------------------------------------------------- |
| `npm run check`    | everything that must pass before work is done            |
| `npm run bugs`     | plant the bugs, takes about three minutes                |
| `npm run exam`     | the hidden tests of the experiments, on the current code |
| `npm run db:reset` | create the database again, **deletes your changes**      |

## Next

- [x] Contractors list with search
- [x] Add and edit a contract
- [x] Payments, with agents
- [x] Run payroll, and never pay twice. A hook and CI run the checks
- [ ] Login and roles. An AI reviewer, scored on planted bugs
- [ ] Ask about payments in plain English, scored on questions with known answers
