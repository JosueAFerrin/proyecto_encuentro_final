import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.tsx';
import { Event, Location, PurchaseCreate } from '../../types.ts';
import apiService from '../../services/api.ts';
import toast from 'react-hot-toast';
import { CreditCard, Lock, CheckCircle, AlertCircle, DollarSign, Users } from 'lucide-react';

interface PurchaseFormData {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cvv: string;
  email: string;
  phone: string;
}

const PurchaseForm: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [event, setEvent] = useState<Event | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<{ [key: number]: number }>({});
  const [step, setStep] = useState<'seats' | 'payment' | 'confirmation'>('seats');

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<PurchaseFormData>();

  useEffect(() => {
    if (eventId) {
      loadEventData(parseInt(eventId));
    }
  }, [eventId]);

  const loadEventData = async (eventId: number) => {
    try {
      setLoading(true);
      const [eventData, locationsData] = await Promise.all([
        apiService.getEvent(eventId),
        apiService.getLocations(eventId),
      ]);
      setEvent(eventData);
      setLocations(locationsData);
    } catch (error) {
      toast.error('Error al cargar la información del evento');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const handleSeatSelect = (locationId: number, quantity: number) => {
    setSelectedSeats(prev => ({
      ...prev,
      [locationId]: quantity,
    }));
  };

  const getTotalPrice = () => {
    return Object.entries(selectedSeats).reduce((total, [locationId, quantity]) => {
      const location = locations.find(loc => loc.id === parseInt(locationId));
      return total + (location?.precio || 0) * quantity;
    }, 0);
  };

  const getTotalSeats = () => {
    return Object.values(selectedSeats).reduce((total, quantity) => total + quantity, 0);
  };

  const handleSeatsSubmit = () => {
    if (getTotalSeats() === 0) {
      toast.error('Debes seleccionar al menos un asiento');
      return;
    }
    setStep('payment');
  };

  const handlePaymentSubmit = async (data: PurchaseFormData) => {
    try {
      setLoading(true);
      
      // Simular procesamiento de pago
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Crear las compras para cada ubicación seleccionada
      const purchasePromises = Object.entries(selectedSeats).map(([locationId, quantity]) => {
        if (quantity === 0) return null;
        
        const purchaseData: PurchaseCreate = {
          usuario_id: user?.id || 0,
          evento_id: parseInt(eventId!),
          ubicacion_id: parseInt(locationId),
          cantidad: quantity,
        };
        
        return apiService.createPurchase(purchaseData);
      });

      await Promise.all(purchasePromises.filter(Boolean));
      
      setStep('confirmation');
      toast.success('¡Compra realizada exitosamente!');
    } catch (error) {
      toast.error('Error al procesar la compra');
    } finally {
      setLoading(false);
    }
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  if (loading && !event) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!event) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Comprar Entradas</h1>
        <div className="card bg-primary-50 border-primary-200">
          <h2 className="text-xl font-semibold text-primary-900 mb-2">{event.nombre}</h2>
          <p className="text-primary-700">{event.descripcion}</p>
        </div>
      </div>

      {/* Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-center">
          <div className={`flex items-center ${step === 'seats' ? 'text-primary-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 'seats' ? 'bg-primary-600 text-white' : 'bg-gray-200'}`}>
              1
            </div>
            <span className="ml-2 font-medium">Seleccionar Asientos</span>
          </div>
          
          <div className={`w-16 h-0.5 mx-4 ${step !== 'seats' ? 'bg-primary-600' : 'bg-gray-200'}`}></div>
          
          <div className={`flex items-center ${step === 'payment' ? 'text-primary-600' : step === 'confirmation' ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 'payment' ? 'bg-primary-600 text-white' : step === 'confirmation' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>
              2
            </div>
            <span className="ml-2 font-medium">Pago</span>
          </div>
          
          <div className={`w-16 h-0.5 mx-4 ${step === 'confirmation' ? 'bg-green-600' : 'bg-gray-200'}`}></div>
          
          <div className={`flex items-center ${step === 'confirmation' ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step === 'confirmation' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>
              3
            </div>
            <span className="ml-2 font-medium">Confirmación</span>
          </div>
        </div>
      </div>

      {/* Step 1: Selección de asientos */}
      {step === 'seats' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Selecciona tus Asientos
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {locations.map((location) => {
                const selectedQuantity = selectedSeats[location.id] || 0;
                const isAvailable = location.entradas_disponibles > 0;
                
                return (
                  <div
                    key={location.id}
                    className={`border rounded-lg p-4 cursor-pointer transition-all duration-200 ${
                      selectedQuantity > 0
                        ? 'bg-primary-600 text-white border-primary-600'
                        : isAvailable
                        ? 'bg-green-100 text-green-800 border-green-300 hover:bg-green-200'
                        : 'bg-gray-300 text-gray-500 border-gray-300 cursor-not-allowed'
                    }`}
                    onClick={() => {
                      if (isAvailable) {
                        handleSeatSelect(location.id, selectedQuantity === 0 ? 1 : 0);
                      }
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{location.nombre}</h4>
                      {selectedQuantity > 0 && <CheckCircle className="h-5 w-5" />}
                    </div>
                    
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>{location.entradas_disponibles} disponibles</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4" />
                        <span className="font-medium">${location.precio.toLocaleString()}</span>
                      </div>
                      
                      {selectedQuantity > 0 && (
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{selectedQuantity} seleccionado{selectedQuantity !== 1 ? 's' : ''}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {getTotalSeats() > 0 && (
            <div className="card bg-primary-50 border-primary-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-primary-900 font-medium">
                    {getTotalSeats()} asiento{getTotalSeats() !== 1 ? 's' : ''} seleccionado{getTotalSeats() !== 1 ? 's' : ''}
                  </p>
                  <p className="text-primary-700 text-lg font-bold">
                    Total: ${getTotalPrice().toLocaleString()}
                  </p>
                </div>
                
                <button
                  onClick={handleSeatsSubmit}
                  className="btn-primary"
                >
                  Continuar al Pago
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Step 2: Formulario de pago */}
      {step === 'payment' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Información de Pago
            </h3>
            
            <form onSubmit={handleSubmit(handlePaymentSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="cardNumber" className="form-label">
                    Número de Tarjeta *
                  </label>
                  <input
                    id="cardNumber"
                    type="text"
                    maxLength={19}
                    {...register('cardNumber', {
                      required: 'El número de tarjeta es requerido',
                      pattern: {
                        value: /^\d{4}\s\d{4}\s\d{4}\s\d{4}$/,
                        message: 'Ingresa un número de tarjeta válido',
                      },
                    })}
                    className="input-field"
                    placeholder="1234 5678 9012 3456"
                    onChange={(e) => {
                      e.target.value = formatCardNumber(e.target.value);
                    }}
                  />
                  {errors.cardNumber && (
                    <p className="mt-1 text-sm text-red-600">{errors.cardNumber.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="cardHolder" className="form-label">
                    Titular de la Tarjeta *
                  </label>
                  <input
                    id="cardHolder"
                    type="text"
                    {...register('cardHolder', {
                      required: 'El titular de la tarjeta es requerido',
                    })}
                    className="input-field"
                    placeholder="NOMBRE APELLIDO"
                  />
                  {errors.cardHolder && (
                    <p className="mt-1 text-sm text-red-600">{errors.cardHolder.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="expiryDate" className="form-label">
                    Fecha de Vencimiento *
                  </label>
                  <input
                    id="expiryDate"
                    type="text"
                    maxLength={5}
                    {...register('expiryDate', {
                      required: 'La fecha de vencimiento es requerida',
                      pattern: {
                        value: /^(0[1-9]|1[0-2])\/([0-9]{2})$/,
                        message: 'Formato: MM/YY',
                      },
                    })}
                    className="input-field"
                    placeholder="MM/YY"
                  />
                  {errors.expiryDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.expiryDate.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="cvv" className="form-label">
                    CVV *
                  </label>
                  <input
                    id="cvv"
                    type="text"
                    maxLength={4}
                    {...register('cvv', {
                      required: 'El CVV es requerido',
                      pattern: {
                        value: /^[0-9]{3,4}$/,
                        message: 'Ingresa un CVV válido',
                      },
                    })}
                    className="input-field"
                    placeholder="123"
                  />
                  {errors.cvv && (
                    <p className="mt-1 text-sm text-red-600">{errors.cvv.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="email" className="form-label">
                    Email de Confirmación *
                  </label>
                  <input
                    id="email"
                    type="email"
                    {...register('email', {
                      required: 'El email es requerido',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Ingresa un email válido',
                      },
                    })}
                    className="input-field"
                    placeholder="tu@email.com"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="form-label">
                    Teléfono (opcional)
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    {...register('phone')}
                    className="input-field"
                    placeholder="+1 234 567 8900"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <Lock className="h-5 w-5 text-blue-600" />
                <p className="text-blue-800 text-sm">
                  Tu información de pago está protegida con encriptación SSL de 256 bits
                </p>
              </div>

              <div className="flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setStep('seats')}
                  className="btn-secondary"
                >
                  Volver
                </button>
                
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Procesando...
                    </>
                  ) : (
                    <>
                      <DollarSign className="h-4 w-4" />
                      Completar Compra - ${getTotalPrice().toLocaleString()}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Step 3: Confirmación */}
      {step === 'confirmation' && (
        <div className="text-center space-y-6">
          <div className="card bg-green-50 border-green-200">
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-600" />
            </div>
            
            <h2 className="text-2xl font-bold text-green-900 mb-2">
              ¡Compra Exitosa!
            </h2>
            
            <p className="text-green-700 mb-4">
              Tu compra ha sido procesada correctamente. Recibirás un email de confirmación con los detalles de tus entradas.
            </p>
            
            <div className="bg-white rounded-lg p-4 border border-green-200">
              <h3 className="font-semibold text-gray-900 mb-2">Resumen de la Compra</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Evento:</span>
                  <span className="font-medium">{event.nombre}</span>
                </div>
                <div className="flex justify-between">
                  <span>Asientos:</span>
                  <span className="font-medium">{getTotalSeats()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total:</span>
                  <span className="font-bold text-lg">${getTotalPrice().toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center gap-4">
            <button
              onClick={() => navigate('/events')}
              className="btn-primary"
            >
              Ver Más Eventos
            </button>
            
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-secondary"
            >
              Ir al Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseForm;
