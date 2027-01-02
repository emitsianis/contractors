import express, { type NextFunction, type Request, type Response } from 'express'
import { contractorsRouter } from './contractors.ts'
import { contractsRouter } from './contracts.ts'
import { paymentsRouter } from './payments.ts'
import { payrollRouter } from './payroll.ts'

export const app = express()

app.use(express.json())
app.use('/api/contractors', contractorsRouter)
app.use('/api/contracts', contractsRouter)
app.use('/api/payments', paymentsRouter)
app.use('/api/payroll', payrollRouter)

// Express 5 sends errors thrown in async handlers here by itself.
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error)
  res.status(500).json({ error: 'Something went wrong' })
})
