import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Page,
  PageHeader,
  PageTitle,
  PageDescription,
  PageBody,
  StatGroup,
  Stat,
  Card,
  CardContent,
  CardHeader
} from '../ui'
import {
  Users,
  BookOpen,
  BookMarked,
  CalendarCheck,
  Briefcase,
  TrendingUp
} from 'lucide-react'
import { dashboardAPI } from '../api/client'
import { useAuth } from '../context/AuthContext'

export default function DashboardPage() {
  const { isAdmin } = useAuth()

  const { data: dashboard = { counts: {}, books: [] } } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardAPI.get(),
  })

  const { counts = {}, books = [] } = dashboard

  const availableBooks = books.filter(
    (b) => Number(b.available) > 0
  ).length

  const activeLoansCount = counts.loans || 0

  const shelfGroups = books.reduce(
    (acc, book) => {
      const key = book.shelfLocation
      if (!acc[key]) acc[key] = []
      acc[key].push(book)
      return acc
    },
    {}
  )

  return (
    <Page>
      <PageHeader>
        <PageTitle>Panel Principal</PageTitle>

        <PageDescription>
          {isAdmin
            ? 'Resumen del estado actual de la biblioteca'
            : 'Consulta los libros disponibles en la biblioteca'}
        </PageDescription>
      </PageHeader>

      <PageBody>
        {isAdmin && (
          <StatGroup>
            <Stat
              label="Usuarios registrados"
              value={String(counts.users || 0)}
              icon={<Users />}
            />

            <Stat
              label="Libros en inventario"
              value={String(counts.books || 0)}
              icon={<BookOpen />}
            />

            <Stat
              label="Libros disponibles"
              value={String(availableBooks)}
              icon={<TrendingUp />}
            />

            <Stat
              label="Préstamos activos"
              value={String(activeLoansCount)}
              icon={<BookMarked />}
            />

            <Stat
              label="Reservas"
              value={String(counts.reservations || 0)}
              icon={<CalendarCheck />}
            />

            <Stat
              label="Empleados"
              value={String(counts.employees || 0)}
              icon={<Briefcase />}
            />
          </StatGroup>
        )}

        {Object.keys(shelfGroups).length > 0 && (
          <div
            className={
              isAdmin ? 'mt-8' : ''
            }
          >
            <h2 className="text-lg font-semibold mb-4">
              Distribución por Estantería
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Object.entries(shelfGroups)
                .sort(([a], [b]) =>
                  a.localeCompare(b)
                )
                .map(
                  ([shelf, shelfBooks]) => (
                    <Card
                      key={shelf}
                      className="transition-all hover:shadow-md"
                    >
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-primary text-lg">
                            {shelf}
                          </span>

                          <span className="text-xs bg-secondary text-secondary-foreground px-2 py-1 rounded-full font-medium">
                            {shelfBooks.length}{' '}
                            libro(s)
                          </span>
                        </div>

                        <p className="text-xs text-muted-foreground">
                          Género:{' '}
                          {[
                            ...new Set(
                              shelfBooks.map(
                                (b) => b.genre
                              )
                            )
                          ].join(', ')}
                        </p>
                      </CardHeader>

                      <CardContent>
                        <ul className="space-y-1">
                          {shelfBooks
                            .slice(0, 4)
                            .map((b) => (
                              <li
                                key={b.id}
                                className="text-sm flex items-center justify-between"
                              >
                                <span className="truncate">
                                  {b.title}
                                </span>

                                <span
                                  className={`text-xs ml-2 shrink-0 ${
                                    Number(
                                      b.available
                                    ) > 0
                                      ? 'text-primary'
                                      : 'text-muted-foreground'
                                  }`}
                                >
                                  {Number(
                                    b.available
                                  ) > 0
                                    ? 'Disp.'
                                    : 'Prest.'}
                                </span>
                              </li>
                            ))}

                          {shelfBooks.length >
                            4 && (
                            <li className="text-xs text-muted-foreground">
                              +
                              {shelfBooks.length -
                                4}{' '}
                              más...
                            </li>
                          )}
                        </ul>
                      </CardContent>
                    </Card>
                  )
                )}
            </div>
          </div>
        )}

        {!isAdmin &&
          Object.keys(shelfGroups).length ===
            0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <BookOpen className="h-16 w-16 text-muted-foreground/30 mb-4" />

              <h3 className="text-lg font-semibold text-foreground">
                No hay libros disponibles
              </h3>

              <p className="text-sm text-muted-foreground mt-1">
                Los libros aparecerán aquí
                cuando sean agregados al
                inventario.
              </p>
            </div>
          )}
      </PageBody>
    </Page>
  )
}
