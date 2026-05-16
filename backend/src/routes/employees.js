import { Router } from 'express'
import pool from '../config/db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.use(authMiddleware)

// GET /api/employees
router.get('/', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM empleados ORDER BY created_at DESC')
    res.json(rows.map(r => ({
      id: r.id,
      firstName: r.nombre,
      lastName: r.apellido,
      phone: r.telefono,
      email: r.correo,
      createdAt: r.created_at,
    })))
  } catch (err) {
    console.error('List employees error:', err)
    res.status(500).json({ error: 'Error al obtener empleados' })
  }
})

// POST /api/employees
router.post('/', (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' })
  next()
}, async (req, res) => {
  try {
    const { id, firstName, lastName, phone, email } = req.body

    if (!id || !firstName || !lastName || !phone || !email) {
      return res.status(400).json({ error: 'Campos requeridos faltantes' })
    }

    await pool.query(
      `INSERT INTO empleados (id, nombre, apellido, telefono, correo, created_at)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [id, firstName, lastName, phone, email]
    )

    res.status(201).json({ success: true, id })
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ya existe un empleado con ese ID' })
    }
    console.error('Create employee error:', err)
    res.status(500).json({ error: 'Error al crear empleado' })
  }
})

// PUT /api/employees/:id
router.put('/:id', (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' })
  next()
}, async (req, res) => {
  try {
    const { firstName, lastName, phone, email } = req.body

    const [result] = await pool.query(
      `UPDATE empleados SET nombre = ?, apellido = ?, telefono = ?, correo = ?
       WHERE id = ?`,
      [firstName, lastName, phone, email, req.params.id]
    )

    if (result.affectedRows === 0) return res.status(404).json({ error: 'Empleado no encontrado' })
    res.json({ success: true })
  } catch (err) {
    console.error('Update employee error:', err)
    res.status(500).json({ error: 'Error al actualizar empleado' })
  }
})

// DELETE /api/employees/:id
router.delete('/:id', (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' })
  next()
}, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM empleados WHERE id = ?', [req.params.id])
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Empleado no encontrado' })
    res.json({ success: true })
  } catch (err) {
    console.error('Delete employee error:', err)
    res.status(500).json({ error: 'Error al eliminar empleado' })
  }
})

export default router
