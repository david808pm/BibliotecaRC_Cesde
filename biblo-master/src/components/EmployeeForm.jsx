import { useForm } from 'react-hook-form'
import { Button, Input, toast } from '../ui'
import { employeesAPI } from '../api/client'

function generateEmployeeId() {
  return `EMP-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
}

export default function EmployeeForm({
  initialData,
  onSuccess,
  onCancel
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      firstName: initialData?.firstName ?? '',
      lastName: initialData?.lastName ?? '',
      phone: initialData?.phone ?? '',
      email: initialData?.email ?? ''
    }
  })

  const onSubmit = async (values) => {
    try {
      if (initialData) {
        await employeesAPI.update(initialData.id, values)
        toast.success('Empleado actualizado')
      } else {
        await employeesAPI.create({
          ...values,
          id: generateEmployeeId()
        })
        toast.success('Empleado creado correctamente')
      }

      onSuccess()
    } catch (err) {
      const msg = err.response?.data?.error || 'Error al guardar el empleado'
      toast.error(msg)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium">Nombre *</label>
          <Input {...register('firstName', { required: true })} placeholder="Ej: María" />
          {errors.firstName && (
            <p className="text-xs text-destructive">Requerido</p>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Apellido *</label>
          <Input {...register('lastName', { required: true })} placeholder="Ej: López" />
          {errors.lastName && (
            <p className="text-xs text-destructive">Requerido</p>
          )}
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Teléfono *</label>
        <Input {...register('phone', { required: true })} placeholder="Ej: +57 300 0000000" />
        {errors.phone && (
          <p className="text-xs text-destructive">Requerido</p>
        )}
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium">Correo electrónico *</label>
        <Input {...register('email', { required: true })} type="email" placeholder="empleado@biblioteca.com" />
        {errors.email && (
          <p className="text-xs text-destructive">Requerido</p>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Guardando...' : 'Guardar'}
        </Button>
      </div>
    </form>
  )
}
