import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { EventCreate, EventUpdate, Event } from '../../types.ts';
import apiService from '../../services/api.ts';
import toast from 'react-hot-toast';
import { Calendar, MapPin, FileText, DollarSign, Users, Save, X } from 'lucide-react';

interface EventFormData extends EventCreate {
  precio?: number;
  capacidad?: number;
}

const EventForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [event, setEvent] = useState<Event | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<EventFormData>();

  const isEditing = !!id;

  useEffect(() => {
    if (isEditing && id) {
      loadEvent(parseInt(id));
    }
  }, [id, isEditing]);

  const loadEvent = async (eventId: number) => {
    try {
      setLoading(true);
      const eventData = await apiService.getEvent(eventId);
      setEvent(eventData);
      
      // Llenar el formulario con los datos del evento
      setValue('nombre', eventData.nombre);
      setValue('descripcion', eventData.descripcion);
      setValue('fecha_inicio', eventData.fecha_inicio.slice(0, 16));
      setValue('fecha_fin', eventData.fecha_fin.slice(0, 16));
      setValue('lugar', eventData.lugar);
      setValue('precio', eventData.precio);
      setValue('capacidad', eventData.capacidad);
    } catch (error) {
      toast.error('Error al cargar el evento');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: EventFormData) => {
    try {
      setLoading(true);
      
      const eventData = {
        ...data,
        organizador_id: user?.id || 0,
      };

      if (isEditing && id) {
        await apiService.updateEvent(parseInt(id), eventData);
        toast.success('Evento actualizado exitosamente');
      } else {
        await apiService.createEvent(eventData);
        toast.success('Evento creado exitosamente');
      }
      
      navigate('/events');
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Error al guardar el evento';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const validateDates = (startDate: string, endDate: string) => {
    if (startDate && endDate) {
      return new Date(startDate) < new Date(endDate) || 'La fecha de fin debe ser posterior a la fecha de inicio';
    }
    return true;
  };

  if (loading && isEditing) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {isEditing ? 'Editar Evento' : 'Crear Nuevo Evento'}
        </h1>
        <p className="text-gray-600">
          {isEditing ? 'Modifica los detalles de tu evento' : 'Completa la información para crear tu evento'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Información Básica
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="nombre" className="form-label">
                Nombre del Evento *
              </label>
              <input
                id="nombre"
                type="text"
                {...register('nombre', {
                  required: 'El nombre del evento es requerido',
                  minLength: {
                    value: 3,
                    message: 'El nombre debe tener al menos 3 caracteres',
                  },
                })}
                className="input-field"
                placeholder="Ej: Concierto de Rock"
              />
              {errors.nombre && (
                <p className="mt-1 text-sm text-red-600">{errors.nombre.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="lugar" className="form-label">
                Lugar *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="lugar"
                  type="text"
                  {...register('lugar', {
                    required: 'El lugar es requerido',
                  })}
                  className="input-field pl-10"
                  placeholder="Ej: Estadio Nacional"
                />
              </div>
              {errors.lugar && (
                <p className="mt-1 text-sm text-red-600">{errors.lugar.message}</p>
              )}
            </div>
          </div>

          <div className="mt-6">
            <label htmlFor="descripcion" className="form-label">
              Descripción *
            </label>
            <textarea
              id="descripcion"
              rows={4}
              {...register('descripcion', {
                required: 'La descripción es requerida',
                minLength: {
                  value: 10,
                  message: 'La descripción debe tener al menos 10 caracteres',
                },
              })}
              className="input-field"
              placeholder="Describe tu evento, incluye detalles importantes..."
            />
            {errors.descripcion && (
              <p className="mt-1 text-sm text-red-600">{errors.descripcion.message}</p>
            )}
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Fechas y Horarios
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="fecha_inicio" className="form-label">
                Fecha y Hora de Inicio *
              </label>
              <input
                id="fecha_inicio"
                type="datetime-local"
                {...register('fecha_inicio', {
                  required: 'La fecha de inicio es requerida',
                  validate: (value) => {
                    if (value) {
                      const startDate = new Date(value);
                      const now = new Date();
                      return startDate > now || 'La fecha de inicio debe ser futura';
                    }
                    return true;
                  },
                })}
                className="input-field"
              />
              {errors.fecha_inicio && (
                <p className="mt-1 text-sm text-red-600">{errors.fecha_inicio.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="fecha_fin" className="form-label">
                Fecha y Hora de Fin *
              </label>
              <input
                id="fecha_fin"
                type="datetime-local"
                {...register('fecha_fin', {
                  required: 'La fecha de fin es requerida',
                  validate: (value) => {
                    const startDate = watch('fecha_inicio');
                    return validateDates(startDate, value);
                  },
                })}
                className="input-field"
              />
              {errors.fecha_fin && (
                <p className="mt-1 text-sm text-red-600">{errors.fecha_fin.message}</p>
              )}
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Capacidad y Precios
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="capacidad" className="form-label">
                Capacidad Total
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Users className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="capacidad"
                  type="number"
                  min="1"
                  {...register('capacidad', {
                    min: {
                      value: 1,
                      message: 'La capacidad debe ser al menos 1',
                    },
                  })}
                  className="input-field pl-10"
                  placeholder="Ej: 1000"
                />
              </div>
              {errors.capacidad && (
                <p className="mt-1 text-sm text-red-600">{errors.capacidad.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="precio" className="form-label">
                Precio Base (opcional)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <DollarSign className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="precio"
                  type="number"
                  min="0"
                  step="0.01"
                  {...register('precio', {
                    min: {
                      value: 0,
                      message: 'El precio no puede ser negativo',
                    },
                  })}
                  className="input-field pl-10"
                  placeholder="Ej: 25.00"
                />
              </div>
              {errors.precio && (
                <p className="mt-1 text-sm text-red-600">{errors.precio.message}</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate('/events')}
            className="btn-secondary flex items-center gap-2"
          >
            <X className="h-4 w-4" />
            Cancelar
          </button>
          
          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Guardando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {isEditing ? 'Actualizar Evento' : 'Crear Evento'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EventForm;
