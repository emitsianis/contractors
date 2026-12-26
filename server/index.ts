import { app } from './app.ts'

const port = Number(process.env.API_PORT)
app.listen(port, () => console.log(`API ready on http://localhost:${port}`))
