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
import { usersAPI } from '../api/client'

export default function UserForm({
  initialData,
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
      id: initialData?.id ?? '',
      firstName: initialData?.firstName ?? '',
      lastName: initialData?.lastName ?? '',
      phone: initialData?.phone ?? '',
      email: initialData?.email ?? '',
      userType: initialData?.userType ?? 'student'
    }
  })

  const userType = watch('userType')
  const isEditing = !!initialData

  const onSubmit = async (values) => {
    try {
      if (isEditing) {
        await usersAPI.update(initialData.id, {
          firstName: values.firstName,
          lastName: values.lastName,
          phone: values.phone,
          email: values.email,
          userType: values.userType
        })
        toast.success('Usuario actualizado')
      } else {
        await usersAPI.create({
          id: values.id.trim(),
          firstName: values.firstName,
          lastName: values.lastName,
          phone: values.phone,
          email: values.email,
          userType: values.userType
        })
        toast.success('Usuario creado correctamente')
      }

      onSuccess()
    } catch (err) {
      const msg = err.response?.data?.error || 'Error al guardar el usuario'
      toast.error(msg)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1">
        <label className="text-sm font-medium">
          ID de Usuario *
        </label>

        <Input
          {...register('id', { required: !isEditing })}
          placeholder="Ej: USR-001"
          disabled={isEditing}
          className={isEditing ? 'opacity-60 cursor-not-allowed' : ''}
        />

        {errors.id && (
          <p className="text-xs text-destructive">El ID es requerido</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Nombre *</label>
          <Input {...register('firstName', { required: true })} />
        </div>
        <div>
          <label className="text-sm font-medium">Apellido *</label>
          <Input {...register('lastName', { required: true })} />
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Teléfono *</label>
        <Input {...register('phone', { required: true })} />
      </div>

      <div>
        <label className="text-sm font-medium">Correo *</label>
        <Input type="email" {...register('email', { required: true })} />
      </div>

      <div>
        <label className="text-sm font-medium">Tipo</label>

        <Select
          value={userType}
          onValueChange={(v) => setValue('userType', v)}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="student">Estudiante</SelectItem>
            <SelectItem value="teacher">Docente</SelectItem>
            <SelectItem value="external">Externo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-end gap-2">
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
