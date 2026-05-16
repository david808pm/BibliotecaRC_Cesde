import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Page,
  PageHeader,
  PageTitle,
  PageActions,
  PageBody,
  DataTable,
  EmptyState,
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Badge,
  toast,
} from '../ui'
import { Users, Plus, Trash2, UserPlus, Edit2 } from 'lucide-react'
import { usersAPI } from '../api/client'
import { useAuth, getAllAccounts, deleteAccount } from '../context/AuthContext'
import UserForm from '../components/UserForm'
import AccountForm from '../components/AccountForm'

export default function UsersPage() {
  const queryClient = useQueryClient()
  const { isAdmin } = useAuth()

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [createOpen, setCreateOpen] = useState(false)

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['library_users'],
    queryFn: () => usersAPI.list(),
  })

  const { data: appUsers = [], isLoading: appUsersLoading } = useQuery({
    queryKey: ['app_users'],
    queryFn: getAllAccounts,
    enabled: isAdmin,
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => usersAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['library_users'] })
      toast.success('Usuario eliminado correctamente')
    },
    onError: () => toast.error('Error al eliminar el usuario'),
  })

  const deleteAppUserMutation = useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['app_users'] })
      toast.success('Cuenta eliminada correctamente')
    },
    onError: () => toast.error('Error al eliminar la cuenta'),
  })

  const columns = [
    {
      accessorKey: 'id',
      header: 'ID',
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.original.id.slice(0, 8)}...
        </span>
      ),
    },
    {
      accessorKey: 'firstName',
      header: 'Nombre',
      cell: ({ row }) =>
        `${row.original.firstName} ${row.original.lastName}`,
    },
    { accessorKey: 'email', header: 'Correo' },
    { accessorKey: 'phone', header: 'Teléfono' },
    {
      accessorKey: 'userType',
      header: 'Tipo',
      cell: ({ row }) => (
        <Badge
          variant={
            row.original.userType === 'student'
              ? 'default'
              : row.original.userType === 'teacher'
              ? 'secondary'
              : 'outline'
          }
        >
          {row.original.userType}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button
            size="icon"
            variant="ghost"
            onClick={() => {
              setEditing(row.original)
              setOpen(true)
            }}
          >
            <Edit2 className="h-4 w-4" />
          </Button>

          <Button
            size="icon"
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={() => deleteMutation.mutate(row.original.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  const closeEditDialog = () => {
    setOpen(false)
    setEditing(null)
  }

  return (
    <Page>
      <PageHeader>
        <PageTitle>Usuarios</PageTitle>

        <PageActions>
          <Button
            variant="outline"
            onClick={() => setCreateOpen(true)}
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Crear Cuenta
          </Button>

          <Button
            onClick={() => {
              setEditing(null)
              setOpen(true)
            }}
          >
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Usuario
          </Button>
        </PageActions>
      </PageHeader>

      <PageBody>
        {users.length === 0 && !isLoading ? (
          <EmptyState
            icon={<Users />}
            title="Sin usuarios"
            description="Agrega el primer usuario"
            action={{
              label: 'Nuevo Usuario',
              onClick: () => setOpen(true),
            }}
          />
        ) : (
          <DataTable
            columns={columns}
            data={users}
            loading={isLoading}
            searchable
            searchColumn="email"
          />
        )}

        {appUsers.length > 0 && (
          <div className="mt-8">
            <h2 className="text-lg font-semibold mb-4">
              Cuentas del sistema
            </h2>

            <DataTable
              columns={[
                { accessorKey: 'username', header: 'Usuario' },
                { accessorKey: 'fullName', header: 'Nombre' },
                {
                  accessorKey: 'role',
                  header: 'Rol',
                  cell: ({ row }) => (
                    <Badge
                      variant={
                        row.original.role === 'admin'
                          ? 'destructive'
                          : 'default'
                      }
                    >
                      {row.original.role}
                    </Badge>
                  ),
                },
                {
                  id: 'actions',
                  header: '',
                  cell: ({ row }) => (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-destructive"
                      disabled={row.original.username === 'admin'}
                      onClick={() =>
                        deleteAppUserMutation.mutate(row.original.id)
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  ),
                },
              ]}
              data={appUsers}
              loading={appUsersLoading}
            />
          </div>
        )}
      </PageBody>

      <Dialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v)
          if (!v) setEditing(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing ? 'Editar Usuario' : 'Nuevo Usuario'}
            </DialogTitle>
          </DialogHeader>

          <UserForm
            initialData={editing}
            onSuccess={() => {
              closeEditDialog()
              queryClient.invalidateQueries({
                queryKey: ['library_users'],
              })
            }}
            onCancel={closeEditDialog}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Crear Cuenta</DialogTitle>
          </DialogHeader>

          <AccountForm
            onSuccess={() => {
              setCreateOpen(false)
              queryClient.invalidateQueries({
                queryKey: ['app_users'],
              })
            }}
            onCancel={() => setCreateOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </Page>
  )
}
