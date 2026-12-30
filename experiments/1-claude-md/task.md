Add GET /api/payments to the API.

It lists the payments, newest first. Each payment has: id, contractorName,
amount, currency, paidOn, status.

It can be filtered with ?status=paid and ?month=2026-10, alone or together.
