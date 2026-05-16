import { Router } from 'express'
import pool from '../config/db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.use(authMiddleware)

// GET /api/loans
router.get('/', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM prestamos ORDER BY created_at DESC')
    res.json(rows.map(r => ({
      id: r.id,
      userId: r.usuario_id,
      userType: r.tipo_usuario,
      bookId: r.libro_id,
      loanDate: r.fecha_prestamo,
      returnDate: r.fecha_devolucion,
      status: r.estado,
      createdAt: r.created_at,
    })))
  } catch (err) {
    console.error('List loans error:', err)
    res.status(500).json({ error: 'Error al obtener préstamos' })
  }
})

// POST /api/loans
router.post('/', async (req, res) => {
  try {
    const { id, userId, userType, bookId, loanDate, returnDate, status } = req.body

    if (!id || !userId || !bookId || !loanDate || !returnDate) {
      return res.status(400).json({ error: 'Campos requeridos faltantes' })
    }

    if (returnDate <= loanDate) {
      return res.status(400).json({ error: 'La fecha de devolución debe ser posterior a la fecha de préstamo' })
    }

    const conn = await pool.getConnection()
    try {
      await conn.beginTransaction()

      await conn.query(
        `INSERT INTO prestamos (id, usuario_id, tipo_usuario, libro_id, fecha_prestamo, fecha_devolucion, estado, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NOW())`,
        [id, userId, userType || 'student', bookId, loanDate, returnDate, status || 'active']
      )

      await conn.query('UPDATE libros SET disponible = 0 WHERE id = ?', [bookId])

      await conn.commit()
      res.status(201).json({ success: true, id })
    } catch (err) {
      await conn.rollback()
      throw err
    } finally {
      conn.release()
    }
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ya existe un préstamo con ese ID' })
    }
    console.error('Create loan error:', err)
    res.status(500).json({ error: 'Error al registrar préstamo' })
  }
})

// DELETE /api/loans/:id
router.delete('/:id', (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' })
  next()
}, async (req, res) => {
  try {
    const [loans] = await pool.query('SELECT libro_id FROM prestamos WHERE id = ?', [req.params.id])
    if (loans.length === 0) return res.status(404).json({ error: 'Préstamo no encontrado' })

    const conn = await pool.getConnection()
    try {
      await conn.beginTransaction()

      await conn.query('DELETE FROM prestamos WHERE id = ?', [req.params.id])
      await conn.query('UPDATE libros SET disponible = 1 WHERE id = ?', [loans[0].libro_id])

      await conn.commit()
      res.json({ success: true })
    } catch (err) {
      await conn.rollback()
      throw err
    } finally {
      conn.release()
    }
  } catch (err) {
    console.error('Delete loan error:', err)
    res.status(500).json({ error: 'Error al eliminar préstamo' })
  }
})

export default router
