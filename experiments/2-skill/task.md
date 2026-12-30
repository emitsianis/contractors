Add GET /api/contractors/:id to the API.

It returns one contractor, with the same fields as in the list, plus "paid":
how much they were paid in total, in each currency.

  "paid": [{ "currency": "EUR", "total": "12600.00" }]

"paid" is an empty list when they were never paid.
