import { Router } from 'express'
import bcrypt from 'bcrypt'
import pool from '../config/db.js'
import { generateToken, authMiddleware } from '../middleware/auth.js'

const router = Router()

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { username, password, fullName, role } = req.body

    if (!username || !password || !fullName) {
      return res.status(400).json({ error: 'Todos los campos son requeridos' })
    }

    if (password.length < 4) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 4 caracteres' })
    }

    const [existing] = await pool.query(
      'SELECT id FROM cuentas WHERE username = ?',
      [username.toLowerCase().trim()]
    )

    if (existing.length > 0) {
      return res.status(409).json({ error: 'El nombre de usuario ya está en uso' })
    }

    const hash = await bcrypt.hash(password, 10)
    const userRole = role === 'admin' ? 'admin' : 'user'

    const [result] = await pool.query(
      'INSERT INTO cuentas (username, password, full_name, role) VALUES (?, ?, ?, ?)',
      [username.toLowerCase().trim(), hash, fullName.trim(), userRole]
    )

    const user = {
      id: result.insertId,
      username: username.toLowerCase().trim(),
      fullName: fullName.trim(),
      role: userRole,
    }

    const token = generateToken(user)

    res.status(201).json({ user, token })
  } catch (err) {
    console.error('Register error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ error: 'Usuario y contraseña requeridos' })
    }

    const [rows] = await pool.query(
      'SELECT * FROM cuentas WHERE username = ?',
      [username.toLowerCase().trim()]
    )

    const account = rows[0]
    if (!account) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' })
    }

    const valid = await bcrypt.compare(password, account.password)
    if (!valid) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' })
    }

    const user = {
      id: account.id,
      username: account.username,
      fullName: account.full_name,
      role: account.role,
    }

    const token = generateToken(user)

    res.json({ user, token })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

// GET /api/auth/me — verificar sesión
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, username, full_name, role FROM cuentas WHERE id = ?',
      [req.user.id]
    )

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    const account = rows[0]
    res.json({
      id: account.id,
      username: account.username,
      fullName: account.full_name,
      role: account.role,
    })
  } catch (err) {
    console.error('Me error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

// GET /api/auth/accounts — listar cuentas (admin only)
router.get('/accounts', authMiddleware, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' })
  next()
}, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, username, full_name, role, created_at FROM cuentas ORDER BY created_at DESC'
    )
    res.json(rows.map(r => ({
      id: r.id,
      username: r.username,
      fullName: r.full_name,
      role: r.role,
      createdAt: r.created_at,
    })))
  } catch (err) {
    console.error('Accounts error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

// DELETE /api/auth/accounts/:id
router.delete('/accounts/:id', authMiddleware, (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' })
  next()
}, async (req, res) => {
  try {
    const [existing] = await pool.query('SELECT username FROM cuentas WHERE id = ?', [req.params.id])
    if (existing.length === 0) return res.status(404).json({ error: 'Cuenta no encontrada' })
    if (existing[0].username === 'admin') return res.status(400).json({ error: 'No se puede eliminar al admin principal' })

    await pool.query('DELETE FROM cuentas WHERE id = ?', [req.params.id])
    res.json({ success: true })
  } catch (err) {
    console.error('Delete account error:', err)
    res.status(500).json({ error: 'Error interno del servidor' })
  }
})

export default router
