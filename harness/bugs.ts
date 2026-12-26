/*
 * FEATURE 2, step 4 of 4: who checks the checks?   (do steps 1 to 3 first)
 *
 * Green checks only mean something if they turn red when the code is wrong.
 * So we break the code on purpose, one bug at a time, and see if a check
 * notices. This is called mutation testing.
 *
 * Run:  npm run bugs
 *   caught    a check failed, good
 *   ESCAPED   every check passed with the bug in: there is a check missing
 *
 * It works on a copy of the project, your files are never changed.
 *
 * Your turn:
 *   1. Some bugs of feature 1 below escape. Write a check for each, in
 *      checks/contractors.test.ts or src/contractors/ContractorsPage.test.tsx,
 *      until all of them are caught.
 *   2. Add 5 bugs for feature 2, ones that you or an AI could really make.
 *      Guess first which will escape, then run it.
 *   3. Write the missing checks for those. For the form, make a
 *      ContractForm.test.tsx like the page test that is already there.
 *
 * find must be in the file exactly once. If you change the code, change it
 * here too.
 */
export type Bug = { name: string; file: string; find: string; replace: string };

export const bugs: Bug[] = [
  {
    name: "count comes back as text",
    file: "server/contractors.ts",
    find: "count(cn.id)::int",
    replace: "count(cn.id)",
  },
  {
    name: "people with no contract disappear",
    file: "server/contractors.ts",
    find: "LEFT JOIN contracts",
    replace: "JOIN contracts",
  },
  {
    name: "same names come in random order",
    file: "server/contractors.ts",
    find: "ct.full_name,\n        ct.id\n    `",
    replace: "ct.full_name\n    `",
  },
  {
    name: "Loading... is missing on the first load",
    file: "src/contractors/ContractorsPage.tsx",
    find: "{(isLoading || (isPlaceholderData && !data?.length)) && (",
    replace: "{isPlaceholderData && !data?.length && (",
  },
  {
    name: "wrong 'No contractors match' while loading",
    file: "src/contractors/ContractorsPage.tsx",
    find: "!data.length && !isPlaceholderData && (",
    replace: "!data.length && (",
  },
  {
    name: "every key press sends a request",
    file: "src/contractors/ContractorsPage.tsx",
    find: "useDebouncedValue(text.trim())",
    replace: "useDebouncedValue(text.trim(), 0)",
  },
];
