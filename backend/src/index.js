import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import bcrypt from 'bcrypt'
import pool from './config/db.js'
import authRoutes from './routes/auth.js'
import booksRoutes from './routes/books.js'
import usersRoutes from './routes/users.js'
import employeesRoutes from './routes/employees.js'
import loansRoutes from './routes/loans.js'
import reservationsRoutes from './routes/reservations.js'
import dashboardRoutes from './routes/dashboard.js'

dotenv.config({ path: new URL('../.env', import.meta.url) })

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

// ── Seed admin account on startup ─────────────────────────
async function seedAdmin() {
  try {
    const [rows] = await pool.query('SELECT id FROM cuentas WHERE username = ?', ['admin'])
    if (rows.length === 0) {
      const hash = await bcrypt.hash('admin123', 10)
      await pool.query(
        'INSERT INTO cuentas (username, password, full_name, role) VALUES (?, ?, ?, ?)',
        ['admin', hash, 'Administrador', 'admin']
      )
      console.log('✓ Cuenta admin creada (admin / admin123)')
    }
  } catch (err) {
    console.error('Error al crear seed admin:', err.message)
  }
}

// ── Routes ────────────────────────────────────────────────
app.use('/api/auth', authRoutes)
app.use('/api/books', booksRoutes)
app.use('/api/users', usersRoutes)
app.use('/api/employees', employeesRoutes)
app.use('/api/loans', loansRoutes)
app.use('/api/reservations', reservationsRoutes)
app.use('/api/dashboard', dashboardRoutes)

// ── Health check ──────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ── Start ─────────────────────────────────────────────────
app.listen(PORT, async () => {
  await seedAdmin()
  console.log(`✓ BiblioSystem API corriendo en http://localhost:${PORT}`)
})
