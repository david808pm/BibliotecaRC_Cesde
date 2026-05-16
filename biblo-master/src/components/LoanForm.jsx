import { useForm } from 'react-hook-form'
import {
  Button,
  Input,
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
  toast
} from '../ui'
import { AlertCircle } from 'lucide-react'
import { loansAPI } from '../api/client'

const userTypeLabel = {
  student: 'Estudiante',
  teacher: 'Docente',
  external: 'Externo'
}

function generateLoanId() {
  return `PREST-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
}

export default function LoanForm({
  books,
  users,
  onSuccess,
  onCancel
}) {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      userId: '',
      bookId: '',
      loanDate: new Date().toISOString().split('T')[0],
      returnDate: '',
      status: 'active'
    }
  })

  const userId = watch('userId')
  const bookId = watch('bookId')
  const loanDate = watch('loanDate')
  const returnDate = watch('returnDate')
  const status = watch('status')

  const selectedUser = users.find((u) => u.id === userId)

  const availableBooks = books.filter(
    (b) => Number(b.available) > 0
  )

  const onSubmit = async (values) => {
    if (values.returnDate <= values.loanDate) {
      toast.error(
        'La fecha de devolución debe ser posterior a la fecha de préstamo'
      )
      return
    }

    try {
      const user = users.find((u) => u.id === values.userId)

      await loansAPI.create({
        id: generateLoanId(),
        userId: values.userId,
        bookId: values.bookId,
        loanDate: values.loanDate,
        returnDate: values.returnDate,
        userType: user?.userType ?? 'student',
        status: values.status,
      })

      toast.success('Préstamo registrado correctamente')
      onSuccess()
    } catch (err) {
      const msg = err.response?.data?.error || 'Error al registrar el préstamo'
      toast.error(msg)
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4"
    >
      <div className="space-y-1">
        <label className="text-sm font-medium">
          Usuario *
        </label>

        <Select
          value={userId}
          onValueChange={(v) =>
            setValue('userId', v)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleccionar usuario..." />
          </SelectTrigger>

          <SelectContent>
            {users.map((u) => (
              <SelectItem
                key={u.id}
                value={u.id}
              >
                {u.firstName} {u.lastName} —{' '}
                {userTypeLabel[u.userType] ??
                  u.userType}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedUser && (
          <p className="text-xs text-muted-foreground">
            ID:{' '}
            <span className="font-mono">
              {selectedUser.id}
            </span>{' '}
            · Tipo:{' '}
            <span className="font-semibold">
              {
                userTypeLabel[
                  selectedUser.userType
                ]
              }
            </span>
          </p>
        )}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">
          Libro (disponibles) *
        </label>

        {availableBooks.length === 0 ? (
          <div className="flex items-center gap-2 rounded-md border border-border bg-muted px-3 py-3">
            <AlertCircle className="h-4 w-4 text-destructive shrink-0" />

            <span className="text-sm font-medium text-destructive">
              NO HAY LIBROS DISPONIBLES
            </span>
          </div>
        ) : (
          <Select
            value={bookId}
            onValueChange={(v) =>
              setValue('bookId', v)
            }
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar libro..." />
            </SelectTrigger>

            <SelectContent>
              {availableBooks.map((b) => (
                <SelectItem
                  key={b.id}
                  value={b.id}
                >
                  {b.title} —{' '}
                  {b.shelfLocation}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium">
            Fecha de préstamo *
          </label>

          <Input
            {...register('loanDate', {
              required: true
            })}
            type="date"
          />

          {errors.loanDate && (
            <p className="text-xs text-destructive">
              Requerido
            </p>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">
            Fecha de retorno *
          </label>

          <Input
            {...register('returnDate', {
              required: true
            })}
            type="date"
          />

          {errors.returnDate && (
            <p className="text-xs text-destructive">
              Requerido
            </p>
          )}

          {loanDate &&
            returnDate &&
            returnDate <= loanDate && (
              <p className="text-xs text-destructive">
                Debe ser posterior a la fecha
                de préstamo
              </p>
            )}
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">
          Estado
        </label>

        <Select
          value={status}
          onValueChange={(v) =>
            setValue('status', v)
          }
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="active">
              Activo
            </SelectItem>

            <SelectItem value="returned">
              Devuelto
            </SelectItem>

            <SelectItem value="overdue">
              Vencido
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
        >
          Cancelar
        </Button>

        <Button
          type="submit"
          disabled={Boolean(
            isSubmitting ||
              availableBooks.length === 0 ||
              !userId ||
              !bookId ||
              (loanDate &&
                returnDate &&
                returnDate <= loanDate)
          )}
        >
          {isSubmitting
            ? 'Guardando...'
            : 'Registrar Préstamo'}
        </Button>
      </div>
    </form>
  )
}
