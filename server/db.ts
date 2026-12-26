import pg from 'pg'

// Give dates back as plain "2026-06-30" text. By default pg makes a JS Date,
// which can jump to the day before when it is turned into JSON.
pg.types.setTypeParser(pg.types.builtins.DATE, (value) => value)

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })

// Without this, npm run db:reset would crash a running server.
pool.on('error', (error) => console.error('database connection lost:', error.message))
