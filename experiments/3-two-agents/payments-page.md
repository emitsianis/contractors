Implement a payments page. Show a table with the contractor, amount, currency, paid on and status in that order.
Have a status filter and a month filter. Both should include an 'All' option in addition to the obvious ones and should have 'All' selected by default.
Show Loading... while loading, error message and try again button on error, "No results match your filters" when nothing matches. Look at the previously implemented pages and follow their example.
The endpoint you will use is /api/payments, it accepts ?status and ?month. Use components from src/ui.tsx.
Add a link to the navbar.
Add tests first and see them fail.
