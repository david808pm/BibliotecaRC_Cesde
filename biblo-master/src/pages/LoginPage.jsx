import { useState } from 'react'
import { useNavigate, Link } from '@tanstack/react-router'
import { useAuth } from '../context/AuthContext'
import { Button, Input, Card, CardContent, CardHeader, toast } from '../ui'
import { BookOpen, Lock, User } from 'lucide-react'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!username.trim() || !password.trim()) {
      toast.error('Completa todos los campos')
      return
    }

    setLoading(true)

    const result = await login(username.trim(), password)

    if (result === true) {
      toast.success('Bienvenido')
      navigate({ to: '/' })
    } else {
      toast.error(result?.error || 'Usuario o contraseña incorrectos')
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center space-y-4 pb-8">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-primary flex items-center justify-center">
            <BookOpen className="h-8 w-8 text-primary-foreground" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-foreground">
              BiblioSystem
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Gestión Bibliotecaria
            </p>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
              <label className="text-sm font-medium">
                Usuario
              </label>

              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                <Input
                  value={username}
                  onChange={(e) =>
                    setUsername(e.target.value)
                  }
                  placeholder="Ingresa tu usuario"
                  className="pl-10"
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium">
                Contraseña
              </label>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />

                <Input
                  type="password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder="Ingresa tu contraseña"
                  className="pl-10"
                  autoComplete="current-password"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loading}
            >
              {loading
                ? 'Ingresando...'
                : 'Iniciar Sesión'}
            </Button>
          </form>

          <div className="mt-6 text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              ¿No tienes cuenta?{' '}
              <Link
                to="/register"
                className="text-primary hover:underline font-medium"
              >
                Regístrate aquí
              </Link>
            </p>

            <p className="text-xs text-muted-foreground">
              Admin:{' '}
              <span className="font-mono">
                admin
              </span>{' '}
              /{' '}
              <span className="font-mono">
                admin123
              </span>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
