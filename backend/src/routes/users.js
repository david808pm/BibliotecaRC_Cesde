import { Router } from 'express'
import pool from '../config/db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.use(authMiddleware)

// GET /api/users
router.get('/', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM usuarios ORDER BY created_at DESC')
    res.json(rows.map(r => ({
      id: r.id,
      firstName: r.nombre,
      lastName: r.apellido,
      phone: r.telefono,
      email: r.correo,
      userType: r.tipo_usuario,
      createdAt: r.created_at,
    })))
  } catch (err) {
    console.error('List users error:', err)
    res.status(500).json({ error: 'Error al obtener usuarios' })
  }
})

// POST /api/users
router.post('/', (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' })
  next()
}, async (req, res) => {
  try {
    const { id, firstName, lastName, phone, email, userType } = req.body

    if (!id || !firstName || !lastName || !phone || !email) {
      return res.status(400).json({ error: 'Campos requeridos faltantes' })
    }

    const [existing] = await pool.query('SELECT id FROM usuarios WHERE id = ?', [id])
    if (existing.length > 0) {
      return res.status(409).json({ error: `El ID "${id}" ya está registrado` })
    }

    await pool.query(
      `INSERT INTO usuarios (id, nombre, apellido, telefono, correo, tipo_usuario, created_at)
       VALUES (?, ?, ?, ?, ?, ?, NOW())`,
      [id, firstName, lastName, phone, email, userType || 'student']
    )

    res.status(201).json({ success: true, id })
  } catch (err) {
    console.error('Create user error:', err)
    res.status(500).json({ error: 'Error al crear usuario' })
  }
})

// PUT /api/users/:id
router.put('/:id', (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' })
  next()
}, async (req, res) => {
  try {
    const { firstName, lastName, phone, email, userType } = req.body

    const [result] = await pool.query(
      `UPDATE usuarios SET nombre = ?, apellido = ?, telefono = ?, correo = ?, tipo_usuario = ?
       WHERE id = ?`,
      [firstName, lastName, phone, email, userType, req.params.id]
    )

    if (result.affectedRows === 0) return res.status(404).json({ error: 'Usuario no encontrado' })
    res.json({ success: true })
  } catch (err) {
    console.error('Update user error:', err)
    res.status(500).json({ error: 'Error al actualizar usuario' })
  }
})

// DELETE /api/users/:id
router.delete('/:id', (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' })
  next()
}, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM usuarios WHERE id = ?', [req.params.id])
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Usuario no encontrado' })
    res.json({ success: true })
  } catch (err) {
    console.error('Delete user error:', err)
    res.status(500).json({ error: 'Error al eliminar usuario' })
  }
})

export default router
