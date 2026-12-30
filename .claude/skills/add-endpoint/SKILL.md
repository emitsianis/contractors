---
name: add-endpoint
description: Add an API endpoint together with its checks. Use when asked to add, create or build an endpoint, a route, or a new GET, POST, PUT or DELETE in server/.
---

## Steps

1. Read the rules of the new endpoint, and ask if one isn't clear. Look at how existing endpoints are implemented, and if there is anything you can reuse.
2. First write the checks, run them with "npm run check" and see them fail, then the working query.
3. List every rule of the endpoint, also the ones that come from CLAUDE.md. Next to each one, write the check that proves it. If a rule has no check, write one. Show me this list at the end.
4. Plant bugs for the new rules, with the plant-bugs skill.
5. Run "npm run build", "npm run check" and then "npm run bugs".
