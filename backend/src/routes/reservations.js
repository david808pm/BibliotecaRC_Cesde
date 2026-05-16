import { Router } from 'express'
import pool from '../config/db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.use(authMiddleware)

// GET /api/reservations
router.get('/', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM reservas ORDER BY created_at DESC')
    res.json(rows.map(r => ({
      id: r.id,
      bookId: r.libro_id,
      userId: r.usuario_id,
      employeeId: r.empleado_id,
      reservationDate: r.fecha_reserva,
      returnDate: r.fecha_devolucion,
      userStatus: r.estado_usuario,
      createdAt: r.created_at,
    })))
  } catch (err) {
    console.error('List reservations error:', err)
    res.status(500).json({ error: 'Error al obtener reservas' })
  }
})

// POST /api/reservations
router.post('/', async (req, res) => {
  try {
    const { id, bookId, userId, employeeId, reservationDate, returnDate, userStatus } = req.body

    if (!id || !bookId || !userId || !employeeId || !reservationDate || !returnDate) {
      return res.status(400).json({ error: 'Campos requeridos faltantes' })
    }

    if (returnDate <= reservationDate) {
      return res.status(400).json({ error: 'La fecha de devolución debe ser posterior a la fecha de reserva' })
    }

    await pool.query(
      `INSERT INTO reservas (id, libro_id, usuario_id, empleado_id, fecha_reserva, fecha_devolucion, estado_usuario, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id, bookId, userId, employeeId, reservationDate, returnDate, userStatus || 'active']
    )

    res.status(201).json({ success: true, id })
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ya existe una reserva con ese ID' })
    }
    console.error('Create reservation error:', err)
    res.status(500).json({ error: 'Error al registrar reserva' })
  }
})

// DELETE /api/reservations/:id
router.delete('/:id', (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' })
  next()
}, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM reservas WHERE id = ?', [req.params.id])
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Reserva no encontrada' })
    res.json({ success: true })
  } catch (err) {
    console.error('Delete reservation error:', err)
    res.status(500).json({ error: 'Error al eliminar reserva' })
  }
})

export default router
