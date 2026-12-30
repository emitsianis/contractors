# Experiments

I ran each task with an agent, scored or reviewed the result, and then read what
it really did.

**How it worked**

- Every agent got its own copy of the repo (a git worktree) and a task file.
- It ran alone with `claude -p`, so it couldn't ask me anything.
- For 1 and 2, a hidden exam scored the result. The agents never saw it.
- The model was Claude Sonnet 4.6, on 28 to 30 December 2026.

**What this can't tell you:** each run was done once, on a small app. A difference
of one or two points can be luck.

## 1. Does a `CLAUDE.md` help?

**Task:** [add `GET /api/payments`](1-claude-md/task.md) ·
**Exam:** [10 tests](1-claude-md/exam.test.ts)

| | No `CLAUDE.md` | First version | After one more rule |
|---|---|---|---|
| Exam | 8 of 10 | 9 of 10 | **10 of 10** |
| Refuses an unknown status | no | yes | yes |
| Refuses month 13 | no | no | yes |
| Planted bugs for its tests | 0 | 3 | 5 |
| Reuses the existing error helper | – | copied it | moved it to a shared file |

- Without the file, an unknown status gave an empty list and a wrong month was
  ignored. The agent even wrote tests that said this was right.
- I added a rule about input that looks right but can't exist, and changed the one
  about reusing code. The next run followed both. I wrote that first rule
  **because of the failed test**, so the 10 of 10 was partly expected.
- I guessed that the agent without the file would forget to sort by id. It
  didn't: it copied that from the code that was already there.

**Takeaway:** the file is for what the code can't show. The rest, the agent copies.

## 2. Does a skill help?

**Task:** [add `GET /api/contractors/:id`](2-skill/task.md) ·
**Exam:** [11 tests](2-skill/exam.test.ts) ·
**Skill:** [`add-endpoint`](../.claude/skills/add-endpoint/SKILL.md)

Both agents had the `CLAUDE.md`. The task didn't mention the skill.

| | No skill | First version | Second version |
|---|---|---|---|
| Exam | 10 of 11 | 10 of 11 | 10 of 11 |
| Opened the skill by itself | – | yes | yes |
| Wrote the tests first, saw them fail | no | yes | yes |
| Planted bugs | 0 | 3 | 5 |

- **The score didn't move.** All three failed the same test: an id too big for the
  database gave a 500 instead of a 404. The way of working is what changed.
- The first version planted bugs for 3 of its 5 rules. The second one asks for a
  list of every rule with the test that proves it, and got 5.
- It still skipped one case, two currencies for the same person, but this time it
  said so. The `CLAUDE.md` now tells it to close such gaps instead of only
  reporting them.

**Takeaway:** "make sure you test everything" is a wish. A list can be checked.

## 3. Two agents at once

Two pages at the same time, with two very different tasks:

- [Payments page](3-two-agents/payments-page.md): every detail written down
- [Contractor page](3-two-agents/contractor-page.md): three short sentences, "follow what
  is already there"

**Before starting,** each copy needed its own test database. With a shared one, the
tests of one agent would break the tests of the other.

**What the review found**

| Page | Found by using or reading it, not by a failing test |
|---|---|
| Payments | The layout moved when switching tabs, because of the scrollbar |
| Payments | The table flashed "Loading..." on every filter change |
| Payments | The filters had no visible label |
| Payments | No planted bugs |
| Contractor | Going back forgets the search (still open) |
| Contractor | The test for "Try again" never clicks it (still open) |
| Contractor | No planted bugs, and no test for opening the page (still open) |

- **The short task was enough for a good page.** The details I left out are also
  the ones that needed a decision, like keeping the search.
- When I asked for bugs on the payments page, one escaped: a test looked for the
  word "paid" and found it in the filter, not in the table.
- One agent reported that its page was "visually working". It had never opened a
  browser. It only saw that something was running on that port, which was
  another copy of the app.
- The merge had one conflict, in `App.tsx`, where both had changed the same lines.

These corrections became the [`add-page`](../.claude/skills/add-page/SKILL.md)
skill. It hasn't been tested on a real task yet.

**Takeaway:** the more a wrong guess costs, the more you write down.

## What others measured

Collected with Claude along the way, mostly from the abstracts:

- [Evaluating AGENTS.md](https://arxiv.org/abs/2602.11988): agents follow these
  files, but don't solve more tasks in general.
- [Impact of AGENTS.md](https://arxiv.org/abs/2601.20404): about 29% less time, with
  similar results.
- [SWE-Skills-Bench](https://arxiv.org/abs/2603.15401): 92 of 98 public coding skills
  made no measurable difference. The few that helped added steps the agent
  would otherwise skip.
- [SkillsBench](https://arxiv.org/abs/2602.12670): small, focused skills beat big ones.

## Run the exams

```bash
npm run exam
```

This runs both on the current code, which passes all 21 tests.
