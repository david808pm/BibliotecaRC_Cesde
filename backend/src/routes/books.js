import { Router } from 'express'
import pool from '../config/db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.use(authMiddleware)

// GET /api/books
router.get('/', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM libros ORDER BY created_at DESC')
    res.json(rows.map(r => ({
      id: r.id,
      title: r.titulo,
      author: r.autor,
      editor: r.editorial,
      pages: r.paginas,
      shelfLocation: r.estanteria,
      genre: r.genero,
      available: r.disponible,
      createdAt: r.created_at,
    })))
  } catch (err) {
    console.error('List books error:', err)
    res.status(500).json({ error: 'Error al obtener libros' })
  }
})

// POST /api/books
router.post('/', (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' })
  next()
}, async (req, res) => {
  try {
    const { id, title, author, editor, pages, shelfLocation, genre, available } = req.body

    if (!id || !title || !author || !editor || !shelfLocation || !genre) {
      return res.status(400).json({ error: 'Campos requeridos faltantes' })
    }

    await pool.query(
      `INSERT INTO libros (id, titulo, autor, editorial, paginas, estanteria, genero, disponible, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [id, title, author, editor, pages || 0, shelfLocation, genre, available ?? 1]
    )

    res.status(201).json({ success: true, id })
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Ya existe un libro con ese ID' })
    }
    console.error('Create book error:', err)
    res.status(500).json({ error: 'Error al crear libro' })
  }
})

// PUT /api/books/:id
router.put('/:id', (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' })
  next()
}, async (req, res) => {
  try {
    const { available } = req.body

    if (available !== undefined) {
      await pool.query('UPDATE libros SET disponible = ? WHERE id = ?', [available, req.params.id])
      res.json({ success: true })
    } else {
      res.status(400).json({ error: 'Campos requeridos faltantes' })
    }
  } catch (err) {
    console.error('Update book error:', err)
    res.status(500).json({ error: 'Error al actualizar libro' })
  }
})

// DELETE /api/books/:id
router.delete('/:id', (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acceso denegado' })
  next()
}, async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM libros WHERE id = ?', [req.params.id])
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Libro no encontrado' })
    res.json({ success: true })
  } catch (err) {
    console.error('Delete book error:', err)
    res.status(500).json({ error: 'Error al eliminar libro' })
  }
})

export default router
