import { useState } from 'react'
import { Button, Input, Select, SelectTrigger, SelectContent, SelectItem, SelectValue, toast } from '../ui'
import { createUserAccount } from '../context/AuthContext'

export default function AccountForm({ onSuccess, onCancel }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [role, setRole] = useState('user')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!username.trim() || !password.trim() || !fullName.trim()) {
      toast.error('Completa todos los campos')
      return
    }

    if (password.length < 4) {
      toast.error('La contraseña debe tener al menos 4 caracteres')
      return
    }

    setLoading(true)

    const result = await createUserAccount(username.trim(), password, fullName.trim(), role)

    if (result === true) {
      toast.success('Cuenta creada correctamente')
      onSuccess()
    } else {
      toast.error(result?.error || 'Error al crear la cuenta')
    }

    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1">
        <label className="text-sm font-medium">Nombre de usuario *</label>
        <Input
          value={username}
          onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s/g, ''))}
          placeholder="Ej: juanperez"
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Nombre completo *</label>
        <Input
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Ej: Juan Pérez"
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Contraseña *</label>
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Mínimo 4 caracteres"
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Rol</label>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="user">Usuario</SelectItem>
            <SelectItem value="admin">Administrador</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Creando...' : 'Crear Cuenta'}
        </Button>
      </div>
    </form>
  )
}
