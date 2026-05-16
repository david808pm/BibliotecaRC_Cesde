import { Router } from 'express'
import pool from '../config/db.js'
import { authMiddleware } from '../middleware/auth.js'

const router = Router()

router.use(authMiddleware)

// GET /api/dashboard
// Only admin gets counts; regular users get books
router.get('/', async (req, res) => {
  try {
    const counts = {}

    if (req.user.role === 'admin') {
      const [[{ usersCount }]] = await pool.query('SELECT COUNT(*) as usersCount FROM usuarios')
      const [[{ booksCount }]] = await pool.query('SELECT COUNT(*) as booksCount FROM libros')
      const [[{ loansCount }]] = await pool.query('SELECT COUNT(*) as loansCount FROM prestamos')
      const [[{ reservationsCount }]] = await pool.query('SELECT COUNT(*) as reservationsCount FROM reservas')
      const [[{ employeesCount }]] = await pool.query('SELECT COUNT(*) as employeesCount FROM empleados')

      counts.users = usersCount
      counts.books = booksCount
      counts.loans = loansCount
      counts.reservations = reservationsCount
      counts.employees = employeesCount
    }

    const [books] = await pool.query('SELECT * FROM libros ORDER BY estanteria ASC')

    res.json({
      counts,
      books: books.map(b => ({
        id: b.id,
        title: b.titulo,
        author: b.autor,
        editor: b.editorial,
        pages: b.paginas,
        shelfLocation: b.estanteria,
        genre: b.genero,
        available: b.disponible,
        createdAt: b.created_at,
      })),
    })
  } catch (err) {
    console.error('Dashboard error:', err)
    res.status(500).json({ error: 'Error al obtener datos del dashboard' })
  }
})

export default router
