import { useEffect } from 'react'
import {
  createRouter,
  createRoute,
  createRootRoute,
  RouterProvider,
  Outlet,
  Link,
  useLocation,
  useNavigate,
  redirect,
} from '@tanstack/react-router'

import {
  AppShell,
  AppShellSidebar,
  AppShellMain,
  MobileSidebarTrigger,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarItem,
  SidebarFooter,
} from './ui'

import {
  LayoutDashboard,
  Users,
  Briefcase,
  BookOpen,
  BookMarked,
  CalendarCheck,
  LogOut,
  BarChart3,
} from 'lucide-react'

import { useAuth } from './context/AuthContext'

import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import UsersPage from './pages/UsersPage'
import EmployeesPage from './pages/EmployeesPage'
import BooksPage from './pages/BooksPage'
import LoansPage from './pages/LoansPage'
import ReservationsPage from './pages/ReservationsPage'
import ChartsPage from './pages/ChartsPage'

// ── Routes ─────────────────────────────────────────────
const rootRoute = createRootRoute({ component: RootLayout })

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
})

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: RegisterPage,
})

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: DashboardPage,
})

const usersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/users',
  component: UsersPage,
  beforeLoad: () => {
    const auth = JSON.parse(localStorage.getItem('biblio_auth_user') || 'null')
    if (!auth || auth.role !== 'admin') throw redirect({ to: '/' })
  },
})

const employeesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/employees',
  component: EmployeesPage,
  beforeLoad: () => {
    const auth = JSON.parse(localStorage.getItem('biblio_auth_user') || 'null')
    if (!auth || auth.role !== 'admin') throw redirect({ to: '/' })
  },
})

const booksRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/books',
  component: BooksPage,
  beforeLoad: () => {
    const auth = JSON.parse(localStorage.getItem('biblio_auth_user') || 'null')
    if (!auth || auth.role !== 'admin') throw redirect({ to: '/' })
  },
})

const loansRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/loans',
  component: LoansPage,
})

const reservationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/reservations',
  component: ReservationsPage,
})

const chartsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/charts',
  component: ChartsPage,
})

const routeTree = rootRoute.addChildren([
  loginRoute,
  registerRoute,
  dashboardRoute,
  usersRoute,
  employeesRoute,
  booksRoute,
  loansRoute,
  reservationsRoute,
  chartsRoute,
])

const router = createRouter({ routeTree })

// ── Auth Guard ─────────────────────────────────────────
function AuthGuard({ children, requireAuth, requireAdmin }) {
  const { user, isAdmin, isLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const publicPaths = ['/login', '/register']
  const isPublic = publicPaths.includes(location.pathname)

  useEffect(() => {
    if (isLoading) return

    if (requireAuth && !user && !isPublic) {
      navigate({ to: '/login', replace: true })
    }

    if (user && isPublic) {
      navigate({ to: '/', replace: true })
    }

    if (requireAdmin && !isAdmin && !isPublic) {
      navigate({ to: '/', replace: true })
    }
  }, [user, isAdmin, isLoading, isPublic, navigate, requireAuth, requireAdmin])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="h-8 w-8 rounded-lg bg-primary mx-auto flex items-center justify-center animate-pulse">
            <BookOpen className="h-4 w-4 text-primary-foreground" />
          </div>
          <p className="text-sm text-muted-foreground mt-3">Cargando...</p>
        </div>
      </div>
    )
  }

  if (!user && !isPublic) return null
  if (user && isPublic) return null
  if (requireAdmin && !isAdmin) return null

  return <>{children}</>
}

// ── Layout ─────────────────────────────────────────────
function RootLayout() {
  const location = useLocation()
  const { user, logout, isAdmin } = useAuth()

  const allNavItems = [
    { href: '/', label: 'Panel Principal', icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: '/users', label: 'Usuarios', icon: <Users className="h-4 w-4" />, adminOnly: true },
    { href: '/employees', label: 'Empleados', icon: <Briefcase className="h-4 w-4" />, adminOnly: true },
    { href: '/books', label: 'Libros', icon: <BookOpen className="h-4 w-4" />, adminOnly: true },
    { href: '/loans', label: 'Préstamos', icon: <BookMarked className="h-4 w-4" /> },
    { href: '/reservations', label: 'Reservas', icon: <CalendarCheck className="h-4 w-4" /> },
    { href: '/charts', label: 'Estadísticas', icon: <BarChart3 className="h-4 w-4" /> },
  ]

  const navItems = allNavItems.filter(item => !item.adminOnly || isAdmin)

  const isAuthPage =
    location.pathname === '/login' || location.pathname === '/register'

  if (isAuthPage) {
    return <Outlet />
  }

  return (
    <AuthGuard requireAuth>
      <AppShell>
        <AppShellSidebar>
          <Sidebar>
            <SidebarHeader>
              <div className="flex items-center gap-2 px-2 py-1">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                  <BookOpen className="h-4 w-4 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-bold text-sm leading-tight text-sidebar-foreground">
                    BiblioSystem
                  </p>
                  <p className="text-xs text-muted-foreground leading-tight">
                    Gestión Bibliotecaria
                  </p>
                </div>
              </div>
            </SidebarHeader>

            <SidebarContent>
              <SidebarGroup>
                <SidebarGroupLabel>Navegación</SidebarGroupLabel>

                {navItems.map(item => (
                  <Link key={item.href} to={item.href}>
                    <SidebarItem
                      icon={item.icon}
                      label={item.label}
                      active={location.pathname === item.href}
                    />
                  </Link>
                ))}
              </SidebarGroup>
            </SidebarContent>

            <SidebarFooter>
              <div className="px-2 py-2 space-y-2">
                <div className="flex items-center gap-2 px-2">
                  <div className="h-2 w-2 rounded-full bg-primary" />
                  <span className="text-xs text-sidebar-foreground truncate">
                    {user?.fullName}
                  </span>
                  <span className="text-[10px] text-muted-foreground ml-auto">
                    {isAdmin ? 'Admin' : 'Usuario'}
                  </span>
                </div>

                <button
                  onClick={logout}
                  className="flex items-center gap-2 w-full px-2 py-1.5 text-xs text-muted-foreground hover:text-destructive rounded-md hover:bg-destructive/10 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Cerrar Sesión
                </button>
              </div>
            </SidebarFooter>
          </Sidebar>
        </AppShellSidebar>

        <AppShellMain>
          <div className="md:hidden flex items-center gap-3 px-4 h-14 border-b border-border bg-background sticky top-0 z-10">
            <MobileSidebarTrigger />
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              <span className="font-bold text-sm">BiblioSystem</span>
            </div>
          </div>

          <div className="animate-fade-in">
            <Outlet />
          </div>
        </AppShellMain>
      </AppShell>
    </AuthGuard>
  )
}

export default function App() {
  return <RouterProvider router={router} />
}
