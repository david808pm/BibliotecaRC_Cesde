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
  CardHeader,
  CardTitle,
  CardDescription,
} from '../ui'
import { BarChart3, BookOpen, Users, CalendarCheck } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { dashboardAPI } from '../api/client'

export default function ChartsPage() {
  const { data: dashboard = { counts: {} } } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => dashboardAPI.get(),
  })

  const { counts = {} } = dashboard

  return (
    <Page>
      <PageHeader>
        <PageTitle>Estadísticas</PageTitle>
        <PageDescription>
          Visualiza las estadísticas y métricas de la biblioteca
        </PageDescription>
      </PageHeader>

      <PageBody>
        <StatGroup>
          <Stat
            icon={<Users />}
            label="Usuarios registrados"
            value={counts.users || 0}
          />
          <Stat
            icon={<BookOpen />}
            label="Libros en inventario"
            value={counts.books || 0}
          />
          <Stat
            icon={<CalendarCheck />}
            label="Préstamos activos"
            value={counts.loans || 0}
          />
        </StatGroup>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="overflow-hidden">
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                <CardTitle>Libros por género</CardTitle>
              </div>
              <CardDescription>
                Distribución del inventario por categoría literaria
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg overflow-hidden border border-border">
                <img
                  src="/charts/libros_por_genero.png"
                  alt="Gráfica de libros por género"
                  className="w-full h-auto object-contain"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader>
              <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                <CardTitle>Préstamos por libro</CardTitle>
              </div>
              <CardDescription>
                Cantidad de préstamos realizados por cada libro
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg overflow-hidden border border-border">
                <img
                  src="/charts/prestamos_por_libro.png"
                  alt="Gráfica de préstamos por libro"
                  className="w-full h-auto object-contain"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                <CardTitle>Usuarios por tipo</CardTitle>
              </div>
              <CardDescription>
                Cantidad de usuarios registrados según su categoría
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-lg overflow-hidden border border-border flex justify-center">
                <img
                  src="/charts/usuarios_por_tipo.png"
                  alt="Gráfica de usuarios por tipo"
                  className="w-1/2 h-auto object-contain"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </PageBody>
    </Page>
  )
}
